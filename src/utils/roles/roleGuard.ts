import { GraphQLError } from 'graphql';
import { Context } from '../../context';

/**
 * Централизованная система проверки ролей
 * Используется для защиты резолверов от несанкционированного доступа
 */

export interface UserWithRoles {
  id: string;
  email: string;
  isAdmin?: boolean | null;
  isSuperAdmin?: boolean | null;
  isJudge?: boolean | null;
}

/**
 * Проверяет, что пользователь аутентифицирован
 */
export function requireAuth(user: UserWithRoles | null): asserts user is UserWithRoles {
  if (!user) {
    throw new GraphQLError('Требуется аутентификация.');
  }
}

/**
 * Проверяет, что пользователь является администратором (admin или superAdmin)
 */
export function requireAdmin(user: UserWithRoles | null): asserts user is UserWithRoles {
  requireAuth(user);
  if (!user.isAdmin && !user.isSuperAdmin) {
    throw new GraphQLError('Доступ запрещен. Требуются права администратора.');
  }
}

/**
 * Проверяет, что пользователь является супер-администратором
 */
export function requireSuperAdmin(user: UserWithRoles | null): asserts user is UserWithRoles {
  requireAuth(user);
  if (!user.isSuperAdmin) {
    throw new GraphQLError('Доступ запрещен. Требуются права супер-администратора.');
  }
}

/**
 * Проверяет, что пользователь является судьей
 */
export function requireJudge(user: UserWithRoles | null): asserts user is UserWithRoles {
  requireAuth(user);
  if (!user.isJudge) {
    throw new GraphQLError('Доступ запрещен. Требуются права судьи.');
  }
}

/**
 * Проверяет, что пользователь является администратором или судьей
 */
export function requireAdminOrJudge(user: UserWithRoles | null): asserts user is UserWithRoles {
  requireAuth(user);
  const isAdmin = user.isAdmin || user.isSuperAdmin;
  if (!isAdmin && !user.isJudge) {
    throw new GraphQLError('Доступ запрещен. Требуются права администратора или судьи.');
  }
}

/**
 * Проверяет, что пользователь является владельцем ресурса или администратором
 */
export function requireOwnerOrAdmin(
  user: UserWithRoles | null,
  resourceUserId: string
): asserts user is UserWithRoles {
  requireAuth(user);
  const isOwner = user.id === resourceUserId;
  const isAdmin = user.isAdmin || user.isSuperAdmin;
  
  if (!isOwner && !isAdmin) {
    throw new GraphQLError('Доступ запрещен. Вы не являетесь владельцем ресурса или администратором.');
  }
}

/**
 * Проверяет, что пользователь является судьей, назначенным на ковер
 * @param user - текущий пользователь
 * @param matJudges - массив судей, назначенных на ковер (из MatJudge)
 * @param prisma - Prisma клиент для проверки связи User-Judge
 */
export async function requireJudgeOnMat(
  user: UserWithRoles | null,
  matJudges: Array<{ judgeId: string }>,
  prisma: any
): Promise<{ judgeId: string }> {
  requireJudge(user);
  
  if (!matJudges || matJudges.length === 0) {
    throw new GraphQLError('На ковер не назначены судьи.');
  }
  
  // Находим Judge по userId (прямая связь) или по email (для обратной совместимости)
  const judge = await prisma.judge.findFirst({
    where: {
      OR: [
        { userId: user.id },           // приоритет: прямая связь через userId
      ],
      isActive: true,
    },
  });
  
  if (!judge) {
    throw new GraphQLError('Вы не являетесь активным судьей. Обратитесь к администратору для создания записи судьи.');
  }
  
  // Проверяем, что судья назначен на ковер
  // matJudges может быть массивом MatJudge объектов с полем judgeId
  const isJudgeOnMat = matJudges.some((mj: any) => {
    // Поддерживаем оба формата: { judgeId: "..." } и { judge: { id: "..." } }
    return mj.judgeId === judge.id || mj.judge?.id === judge.id;
  });
  
  if (!isJudgeOnMat) {
    throw new GraphQLError(`Вы не назначены на ковер этого боя. Ваш ID судьи: ${judge.id}, назначенные судьи: ${matJudges.map((mj: any) => mj.judgeId || mj.judge?.id).join(', ')}`);
  }
  
  return { judgeId: judge.id };
}

