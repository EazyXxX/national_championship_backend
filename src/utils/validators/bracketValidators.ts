import { GraphQLError } from 'graphql';
import { PrismaClient } from '@prisma/client';

export class BracketValidators {
  constructor(private prisma: PrismaClient) {}

  /**
   * Проверяет права доступа администратора
   * КРИТИЧНО для безопасности
   */
  requireAdmin(user: any): void {
    if (!user || (!user.isAdmin && !user.isSuperAdmin)) {
      throw new GraphQLError('Доступ запрещен. Требуются права администратора.');
    }
  }

  /**
   * Проверяет права доступа супер-администратора
   * КРИТИЧНО для безопасности
   */
  requireSuperAdmin(user: any): void {
    if (!user || !user.isSuperAdmin) {
      throw new GraphQLError('Доступ запрещен. Требуются права супер-администратора.');
    }
  }

  /**
   * Проверяет аутентификацию
   * КРИТИЧНО для безопасности
   */
  requireAuth(user: any): void {
    if (!user) {
      throw new GraphQLError('Требуется аутентификация.');
    }
  }

  /**
   * Проверяет активность судьи перед назначением
   * БИЗНЕС-ПРАВИЛО: нельзя назначить неактивного судью
   */
  async requireJudgeStatus(judgeId: string): Promise<void> {
    const judge = await this.prisma.judge.findUnique({ where: { id: judgeId } });
    if (!judge?.isActive) {
      throw new GraphQLError('Судья неактивен и не может быть назначен.');
    }
  }

  /**
   * Проверяет, что судья назначен на событие перед назначением на ковёр
   * БИЗНЕС-ПРАВИЛО: иерархия назначений
   */
  async requireJudgeOnEvent(eventId: string, judgeId: string): Promise<void> {
    const exists = await this.prisma.eventJudge.findUnique({
      where: { eventId_judgeId: { eventId, judgeId } },
    });
    if (!exists) {
      throw new GraphQLError('Судья должен быть сначала назначен на событие.');
    }
  }

  /**
   * Проверяет базовые требования для формирования сеток
   * БИЗНЕС-ПРАВИЛО: нужны ковры и регистрации
   */
  async validateGenerateBrackets(eventId: string): Promise<void> {
    const [mats, registrations, brackets] = await Promise.all([
      this.prisma.mat.findMany({ where: { eventId } }),
      this.prisma.competitionRegistration.findMany({
        where: { eventId, status: 'APPROVED' },
      }),
      this.prisma.bracket.findMany({ where: { eventId } }),
    ]);

    if (mats.length === 0) {
      throw new GraphQLError('Необходимо создать хотя бы один ковёр перед формированием сеток.');
    }
    if (registrations.length === 0) {
      throw new GraphQLError('Нет одобренных регистраций для формирования сеток.');
    }
    if (brackets.length > 0) {
      throw new GraphQLError('Сетки для этого события уже созданы. Удалите существующие сетки перед созданием новых.');
    }
  }

  /**
   * Проверяет возможность завершения боя
   * БИЗНЕС-ПРАВИЛО: бой должен быть в процессе и должны быть введены очки
   */
  async validateCompleteFight(fightId: string): Promise<void> {
    const fight = await this.prisma.fight.findUnique({
      where: { id: fightId },
      include: {
        mat: {
          include: {
            judges: true,
          },
        },
      },
    });

    if (!fight) throw new GraphQLError('Бой не найден.');
    if (fight.status === 'COMPLETED') throw new GraphQLError('Бой уже завершен.');
    if (fight.status !== 'IN_PROGRESS') throw new GraphQLError('Бой должен быть в процессе.');
    if (fight.isBye) return;

    if (!fight.participant1Id || !fight.participant2Id) {
      throw new GraphQLError('Оба участника должны быть определены.');
    }

    if (!fight.mat || fight.mat.judges.length === 0) {
      throw new GraphQLError('На ковер этого боя не назначены судьи.');
    }

    // Проверяем, что очки введены (оба участника должны иметь очки или сабмишен)
    if (fight.participant1Score === 0 && fight.participant2Score === 0 && 
        !fight.participant1Submission && !fight.participant2Submission) {
      throw new GraphQLError('Необходимо ввести очки или зафиксировать сабмишен.');
    }
  }
}

