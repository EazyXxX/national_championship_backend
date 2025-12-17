import { PrismaClient, FightStatus } from '@prisma/client';

type ParticipantLike = {
  id: string;
  organization?: string | null;
};

/**
 * Сервис формирования турнирных сеток и вспомогательной логики для боёв.
 */
export class BracketService {
  constructor(private prisma: PrismaClient) {}

  /**
   * Формирует сетки для события по всем категориям с одобренными регистрациями.
   */
  async generateBracketsForEvent(eventId: string) {
    const [mats, registrations] = await Promise.all([
      this.prisma.mat.findMany({ where: { eventId }, orderBy: { number: 'asc' } }),
      this.prisma.competitionRegistration.findMany({
        where: { eventId, status: 'APPROVED' },
        include: { participant: true },
      }),
    ]);

    if (mats.length === 0) {
      throw new Error('Необходимо создать хотя бы один ковёр перед формированием сеток.');
    }
    if (registrations.length === 0) {
      throw new Error('Нет одобренных регистраций для формирования сеток.');
    }

    // Группируем регистрации по весовой категории
    const grouped = registrations.reduce<Record<string, ParticipantLike[]>>((acc, reg) => {
      if (!acc[reg.weightCategoryId]) acc[reg.weightCategoryId] = [];
      acc[reg.weightCategoryId].push(reg.participant);
      return acc;
    }, {});

    // Создаём сетки для каждой категории
    for (const [weightCategoryId, participants] of Object.entries(grouped)) {
      const bracketSize = this.getBracketSize(participants.length);

      const bracket = await this.prisma.bracket.create({
        data: {
          eventId,
          weightCategoryId,
          bracketSize,
        },
      });

      await this.createFightsForBracket(bracket.id, bracketSize, participants, mats);
    }

    // Возвращаем свежесозданные сетки с данными для фронтенда
    return this.prisma.bracket.findMany({
      where: { eventId },
      include: {
        weightCategory: {
          include: { ageGroup: true, discipline: true },
        },
        fights: {
          include: {
            participant1: true,
            participant2: true,
            winner: true,
            mat: true,
            judge: true,
          },
          orderBy: [
            { round: 'asc' },
            { position: 'asc' },
          ],
        },
      },
    });
  }

  /**
   * Создает следующий раунд, если он ещё не создан, и проставляет участников-победителей.
   */
  async createNextRound(bracketId: string, completedRound: number) {
    const bracket = await this.prisma.bracket.findUnique({
      where: { id: bracketId },
      include: { event: true },
    });
    if (!bracket) return;

    const totalRounds = Math.log2(bracket.bracketSize);
    const nextRound = completedRound + 1;
    if (nextRound > totalRounds) return;

    const mats = await this.prisma.mat.findMany({
      where: { eventId: bracket.eventId },
      orderBy: { number: 'asc' },
    });

    // Создаём плейсхолдеры боёв следующего раунда, если их нет
    const expectedPositions = bracket.bracketSize / Math.pow(2, nextRound);
    const existing = await this.prisma.fight.findMany({
      where: { bracketId, round: nextRound },
    });
    let matCounter = existing.length;

    for (let position = 1; position <= expectedPositions; position++) {
      const already = existing.find((f) => f.position === position);
      if (!already) {
        await this.prisma.fight.create({
          data: {
            bracketId,
            round: nextRound,
            position,
            isFinal: nextRound === totalRounds,
            matId: mats.length ? mats[matCounter % mats.length].id : null,
          },
        });
        matCounter++;
      }
    }

    // Переносим победителей из завершённого раунда
    const completedFights = await this.prisma.fight.findMany({
      where: { bracketId, round: completedRound, status: FightStatus.COMPLETED },
    });

    for (const fight of completedFights) {
      if (!fight.winnerId) continue;
      const nextPosition = Math.ceil(fight.position / 2);
      const isParticipant1 = fight.position % 2 === 1;
      await this.prisma.fight.update({
        where: {
          bracketId_round_position: {
            bracketId,
            round: nextRound,
            position: nextPosition,
          },
        },
        data: {
          [isParticipant1 ? 'participant1Id' : 'participant2Id']: fight.winnerId,
        },
      });
    }
  }

  /**
   * Создаёт все бои для сетки и автоматически проводит участников с "bye".
   */
  private async createFightsForBracket(
    bracketId: string,
    bracketSize: number,
    participants: ParticipantLike[],
    mats: { id: string }[],
  ) {
    const ordered = this.distributeParticipants(participants);
    while (ordered.length < bracketSize) {
      ordered.push(null);
    }

    const totalRounds = bracketSize > 1 ? Math.log2(bracketSize) : 0;
    let matCounter = 0;

    // Создаем бои по раундам
    for (let round = 1; round <= totalRounds; round++) {
      const fightsInRound = bracketSize / Math.pow(2, round);
      for (let position = 1; position <= fightsInRound; position++) {
        let participant1Id: string | null = null;
        let participant2Id: string | null = null;
        let isBye = false;
        let status: FightStatus = FightStatus.SCHEDULED;
        let winnerId: string | null = null;

        if (round === 1) {
          const idx = (position - 1) * 2;
          participant1Id = ordered[idx]?.id ?? null;
          participant2Id = ordered[idx + 1]?.id ?? null;
          isBye = !participant1Id || !participant2Id;
          if (isBye) {
            // Победителем становится существующий участник (или никто, если обоих нет)
            winnerId = participant1Id || participant2Id;
            status = FightStatus.COMPLETED;
          }
        }

        await this.prisma.fight.create({
          data: {
            bracketId,
            round,
            position,
            isFinal: round === totalRounds,
            participant1Id,
            participant2Id,
            isBye,
            status,
            winnerId,
            matId: mats.length ? mats[matCounter % mats.length].id : null,
            actualEndTime: status === FightStatus.COMPLETED ? new Date() : undefined,
          },
        });

        matCounter++;
      }
    }

    // Автоматически переносим победителей по "bye" в следующие раунды
    const byeFights = await this.prisma.fight.findMany({
      where: { bracketId, round: 1, isBye: true, winnerId: { not: null } },
    });

    for (const fight of byeFights) {
      const nextPosition = Math.ceil(fight.position / 2);
      const isParticipant1 = fight.position % 2 === 1;
      const totalRoundsForBracket = totalRounds;
      if (totalRoundsForBracket < 1) continue;

      await this.prisma.fight.update({
        where: {
          bracketId_round_position: {
            bracketId,
            round: 2,
            position: nextPosition,
          },
        },
        data: {
          [isParticipant1 ? 'participant1Id' : 'participant2Id']: fight.winnerId!,
        },
      });
    }
  }

  /**
   * Вычисляет размер сетки (ближайшая степень двойки).
   */
  private getBracketSize(count: number): number {
    if (count <= 1) return 1;
    return Math.pow(2, Math.ceil(Math.log2(count)));
  }

  /**
   * Распределяет участников с чередованием клубов для уменьшения схождения одноклубников.
   */
  private distributeParticipants(participants: ParticipantLike[]): (ParticipantLike | null)[] {
    // Группируем по организации
    const buckets = participants.reduce<Record<string, ParticipantLike[]>>((acc, p) => {
      const key = p.organization || '___no_org___';
      if (!acc[key]) acc[key] = [];
      acc[key].push(p);
      return acc;
    }, {});

    const keys = Object.keys(buckets);
    // Если все из одного клуба — просто возвращаем исходный порядок
    if (keys.length <= 1) {
      return [...participants];
    }

    const result: (ParticipantLike | null)[] = [];
    let added = true;
    while (added) {
      added = false;
      for (const key of keys) {
        const bucket = buckets[key];
        if (bucket.length > 0) {
          result.push(bucket.shift()!);
          added = true;
        }
      }
    }

    return result;
  }
}



