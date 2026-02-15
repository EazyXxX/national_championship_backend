import { PrismaClient } from '@prisma/client';
import { BracketService } from './bracketService';

/**
 * Сервис для управления боями и определения победителей
 */
export class FightService {
  private bracketService: BracketService;

  constructor(private prisma: PrismaClient) {
    this.bracketService = new BracketService(prisma);
  }

  /**
   * Определяет победителя боя на основе очков от судьи (один судья на бой)
   */
  async determineWinner(fightId: string): Promise<string | null> {
    const fight = await this.prisma.fight.findUnique({
      where: { id: fightId },
      include: {
        participant1: true,
        participant2: true,
      },
    });

    if (!fight || !fight.participant1Id || !fight.participant2Id) {
      return null;
    }

    // 1. Проверяем сабмишен
    if (fight.participant1Submission) {
      return fight.participant2Id; // Участник 2 победил сабмишеном
    }
    if (fight.participant2Submission) {
      return fight.participant1Id; // Участник 1 победил сабмишеном
    }

    // 2. Проверяем очки после основного времени с учётом пенальти (эффективные очки = очки − пенальти)
    const pen1 = fight.participant1Penalty ?? 0;
    const pen2 = fight.participant2Penalty ?? 0;
    const effective1 = fight.participant1Score - pen1;
    const effective2 = fight.participant2Score - pen2;
    if (effective1 > effective2) {
      return fight.participant1Id;
    }
    if (effective2 > effective1) {
      return fight.participant2Id;
    }

    // 3. Ничья - требуется овертайм
    if (!fight.overtimePlayed) {
      return null; // Овертайм еще не сыгран
    }

    // 4. Проверяем очки после овертайма
    const participant1OvertimeScore = fight.overtimeParticipant1Score || 0;
    const participant2OvertimeScore = fight.overtimeParticipant2Score || 0;

    if (participant1OvertimeScore > participant2OvertimeScore) {
      return fight.participant1Id;
    }
    if (participant2OvertimeScore > participant1OvertimeScore) {
      return fight.participant2Id;
    }

    // 5. Ничья после овертайма - требуется судейское решение
    if (fight.judgeDecision && fight.judgeDecisionWinnerId) {
      return fight.judgeDecisionWinnerId;
    }

    return null; // Победитель еще не определен
  }

  /**
   * Завершает бой и обновляет следующий раунд
   */
  async completeFight(fightId: string): Promise<void> {
    const fight = await this.prisma.fight.findUnique({
      where: { id: fightId },
      include: {
        bracket: true,
      },
    });

    if (!fight) {
      throw new Error(`Бой с ID ${fightId} не найден`);
    }

    const winnerId = await this.determineWinner(fightId);

    if (!winnerId) {
      throw new Error('Победитель не может быть определен. Проверьте очки и сабмишены.');
    }

    // Обновляем бой
    await this.prisma.fight.update({
      where: { id: fightId },
      data: {
        winnerId,
        status: 'COMPLETED',
        actualEndTime: new Date(),
      },
    });

    // Обновляем следующий раунд
    await this.updateNextRound(fight.bracketId, fight.round, fight.position, winnerId);

    // Проверяем, все ли бои текущего раунда завершены, и создаем следующий раунд если нужно
    await this.checkAndCreateNextRound(fight.bracketId, fight.round);
  }

  /**
   * Проверяет, все ли бои раунда завершены, и создает следующий раунд если нужно
   */
  private async checkAndCreateNextRound(bracketId: string, completedRound: number): Promise<void> {
    const bracket = await this.prisma.bracket.findUnique({
      where: { id: bracketId },
    });

    if (!bracket) return;

    const totalRounds = Math.log2(bracket.bracketSize);
    if (completedRound >= totalRounds) {
      return; // Это был последний раунд
    }

    // Проверяем, все ли бои текущего раунда завершены
    const fightsInRound = await this.prisma.fight.findMany({
      where: {
        bracketId,
        round: completedRound,
      },
    });

    const allCompleted = fightsInRound.every((f) => f.status === 'COMPLETED' && f.winnerId);

    if (allCompleted) {
      // Создаем следующий раунд
      await this.bracketService.createNextRound(bracketId, completedRound);
    }
  }

  /**
   * Обновляет следующий раунд после завершения боя
   */
  private async updateNextRound(
    bracketId: string,
    completedRound: number,
    completedPosition: number,
    winnerId: string
  ): Promise<void> {
    // Находим следующий раунд
    const nextRound = completedRound + 1;

    // Определяем позицию в следующем раунде
    // Позиция = Math.ceil(completedPosition / 2)
    const nextPosition = Math.ceil(completedPosition / 2);

    // Находим бой в следующем раунде
    const nextFight = await this.prisma.fight.findUnique({
      where: {
        bracketId_round_position: {
          bracketId,
          round: nextRound,
          position: nextPosition,
        },
      },
    });

    if (!nextFight) {
      // Это был финал или следующий раунд не существует
      return;
    }

    // Определяем, какой участник должен быть обновлен
    // Если completedPosition нечетное - это participant1, иначе - participant2
    const isParticipant1 = completedPosition % 2 === 1;

    await this.prisma.fight.update({
      where: { id: nextFight.id },
      data: {
        [isParticipant1 ? 'participant1Id' : 'participant2Id']: winnerId,
      },
    });
  }
}

