// @ts-nocheck
import { GraphQLError } from "graphql";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import type { Context } from "./context";
import type { Event, ResolversTypes, Maybe } from "./generated/graphql";
import { deleteAvatarFile, deleteIdDocFile } from "./utils/upload";
import { BracketService } from "./services/bracketService";
import { FightService } from "./services/fightService";
import { BracketValidators } from "./utils/validators/bracketValidators";
import { requireAuth, requireAdmin, requireSuperAdmin, requireJudge, requireAdminOrJudge, requireOwnerOrAdmin, requireJudgeOnMat } from "./utils/roles/roleGuard";

export const resolvers = {
  Query: {
    me: (_parent, _args, context: Context): Maybe<ResolversTypes['User']> => {
      if (!context.user) {
        throw new GraphQLError("Not authenticated");
      }
      const { password, ...userWithoutPassword } = context.user;
      return userWithoutPassword;
    },
    events: async (_parent, _args, { prisma }: Context): Promise<any[]> => {
      return prisma.event.findMany({
        include: {
          createdBy: true,
          registrations: true,
          images: true,
        },
      });
    },
    event: async (_parent, { id }, { prisma }: Context): Promise<Maybe<any>> => {
      return prisma.event.findUnique({
        where: { id },
        include: {
          createdBy: true,
          registrations: true,
          images: true,
        },
      });
    },
    myRegistrations: async (_parent, _args, { prisma, user }: Context): Promise<any[]> => {
      if (!user) {
        throw new GraphQLError("Not authenticated");
      }
      return prisma.eventRegistration.findMany({
        where: { userId: user.id },
        include: {
          event: {
            include: {
              createdBy: true,
              registrations: true,
            }
          },
          user: true
        }
      });
    },
    eventParticipants: async (_parent, { eventId }, { prisma }: Context): Promise<ResolversTypes['User'][]> => {
      try {
        const event = await prisma.event.findUnique({
          where: { id: eventId }
        });

        if (!event) {
          throw new GraphQLError("Event not found");
        }

        const registrations = await prisma.eventRegistration.findMany({
          where: { eventId },
          include: {
            user: true
          }
        });

        return registrations.map(registration => registration.user);
      } catch (error) {
        if (error instanceof GraphQLError) {
          throw error;
        }
        throw new GraphQLError("Failed to fetch event participants: " + (error as Error).message);
      }
    },
    eventRegistrationsByEvent: async (_parent, { eventId }, { prisma }: Context): Promise<any[]> => {
      try {
        const event = await prisma.event.findUnique({
          where: { id: eventId }
        });

        if (!event) {
          throw new GraphQLError("Event not found");
        }

        return prisma.eventRegistration.findMany({
          where: { eventId },
          include: {
            user: true,
            event: true
          },
          orderBy: { createdAt: 'desc' }
        });
      } catch (error) {
        if (error instanceof GraphQLError) {
          throw error;
        }
        throw new GraphQLError("Failed to fetch event registrations: " + (error as Error).message);
      }
    },
    user: async (_parent, { id }, { prisma }: Context): Promise<Maybe<ResolversTypes['User']>> => {
      try {
        const user = await prisma.user.findUnique({
          where: { id }
        });

        if (!user) {
          return null;
        }

        return user;
      } catch (error) {
        throw new GraphQLError("Failed to fetch user: " + (error as Error).message);
      }
    },
    // New queries
    ageGroups: async (_parent, _args, { prisma }: Context) => {
      return prisma.ageGroup.findMany({
        include: { weightCategories: true },
        orderBy: { minAge: 'asc' }
      });
    },
    disciplines: async (_parent, _args, { prisma }: Context) => {
      return prisma.discipline.findMany({ include: { weightCategories: true } });
    },
    weightCategories: async (_parent, _args, { prisma }: Context) => {
      return prisma.weightCategory.findMany({
        include: { ageGroup: true, discipline: true },
        orderBy: [{ ageGroupId: 'asc' }, { disciplineId: 'asc' }, { gender: 'asc' }, { weight: 'asc' }]
      });
    },
    weightCategoriesByAgeGroup: async (_parent, { ageGroupId }, { prisma }: Context) => {
      return prisma.weightCategory.findMany({
        where: { ageGroupId },
        include: { ageGroup: true, discipline: true },
        orderBy: [{ disciplineId: 'asc' }, { gender: 'asc' }, { weight: 'asc' }]
      });
    },
    weightCategoriesByDiscipline: async (_parent, { disciplineId }, { prisma }: Context) => {
      return prisma.weightCategory.findMany({
        where: { disciplineId },
        include: { ageGroup: true, discipline: true },
        orderBy: [{ ageGroupId: 'asc' }, { gender: 'asc' }, { weight: 'asc' }]
      });
    },
    findWeightCategory: async (_parent, { age, weight, gender, disciplineName }, { prisma }: Context) => {
      console.log("findWeightCategory вызван с параметрами:", { age, weight, gender, disciplineName });
      
      // Находим дисциплину по имени
      const discipline = await prisma.discipline.findFirst({
        where: {
          OR: [
            { name: disciplineName.toLowerCase() },
            { displayName: { contains: disciplineName, mode: 'insensitive' } }
          ]
        }
      });

      if (!discipline) {
        console.log("Дисциплина не найдена для названия:", disciplineName);
        return null;
      }

      // Сначала ищем более специфичные группы (с меньшим maxAge), затем общие (с maxAge = 999)
      // Сортируем по maxAge по возрастанию, чтобы сначала найти более специфичные группы
      const ageGroups = await prisma.ageGroup.findMany({
        where: {
          minAge: { lte: age },
          OR: [
            { maxAge: { gte: age } },
            { maxAge: 999 } // Для группы "Adults (18+)" где max_age = null в JSON
          ]
        },
        orderBy: [
          { maxAge: 'asc' } // Сначала более специфичные группы (с меньшим maxAge)
        ]
      });
      
      // Берем первую подходящую группу (самую специфичную)
      const ageGroup = ageGroups[0];
      
      console.log("Найденные возрастные группы:", ageGroups.map(ag => ({ name: ag.name, minAge: ag.minAge, maxAge: ag.maxAge })));
      console.log("Выбранная возрастная группа:", ageGroup);
      
      if (!ageGroup) {
        console.log("Возрастная группа не найдена для возраста:", age);
        return null;
      }

      const categories = await prisma.weightCategory.findMany({
        where: { ageGroupId: ageGroup.id, disciplineId: discipline.id, gender },
        include: { ageGroup: true, discipline: true },
        orderBy: { weight: 'asc' }
      });
      
      console.log(`Найдено категорий: ${categories.length}`, categories.map(c => ({ id: c.id, weight: c.weight, isOpen: c.isOpen, label: c.label })));
      
      if (categories.length === 0) {
        console.log("Категории не найдены для:", { ageGroupId: ageGroup.id, disciplineId: discipline.id, gender });
        return null;
      }

      // 1) exact non-open match
      let suitable = categories.find(c => c.weight === Math.trunc(weight) && !c.isOpen);
      console.log("Шаг 1 (точное совпадение, не открытая):", suitable);
      
      // 2) exact open match
      if (!suitable) {
        suitable = categories.find(c => c.weight === Math.trunc(weight) && c.isOpen);
        console.log("Шаг 2 (точное совпадение, открытая):", suitable);
      }
      
      // 3) first regular where weight <= limit
      if (!suitable) {
        suitable = categories.filter(c => !c.isOpen).find(c => weight <= c.weight) || null;
        console.log("Шаг 3 (первая обычная, где вес <= лимит):", suitable);
      }
      
      // 4) heaviest open
      if (!suitable) {
        const opens = categories.filter(c => c.isOpen);
        suitable = opens.length ? opens[opens.length - 1] : null;
        console.log("Шаг 4 (самая тяжелая открытая):", suitable);
      }
      
      console.log("Итоговая подходящая категория:", suitable);
      return suitable;
    },
    participants: async (_parent, _args, { prisma }: Context) => {
      return prisma.participant.findMany({ include: { registrations: true } });
    },
    participant: async (_parent, { id }, { prisma }: Context) => {
      return prisma.participant.findUnique({ where: { id }, include: { registrations: true } });
    },
    competitionRegistrations: async (_parent, _args, { prisma }: Context) => {
      return prisma.competitionRegistration.findMany({
        include: { 
          participant: true, 
          event: true, 
          weightCategory: {
            include: {
              ageGroup: true,
              discipline: true
            }
          }
        }
      });
    },
    competitionRegistrationsByEvent: async (_parent, { eventId }, { prisma }: Context) => {
      return prisma.competitionRegistration.findMany({
        where: { eventId },
        include: { 
          participant: true, 
          event: true, 
          weightCategory: {
            include: {
              ageGroup: true,
              discipline: true
            }
          }
        }
      });
    },
    // Judges queries
    judges: async (_parent, _args, { prisma }: Context): Promise<any[]> => {
      // Сначала находим всех пользователей с isJudge === true
      const usersWithJudgeFlag = await prisma.user.findMany({
        where: {
          isJudge: true,
        },
      });

      // Для каждого пользователя с isJudge === true проверяем наличие записи Judge
      const judges = [];
      for (const user of usersWithJudgeFlag) {
        let judge = await prisma.judge.findUnique({
          where: { userId: user.id },
          include: { user: true },
        });

        // Если записи Judge нет, создаем её на основе данных пользователя
        if (!judge) {
          // Извлекаем имя из поля name пользователя (формат может быть разный)
          const nameParts = user.name?.split(' ') || [];
          const firstName = nameParts[0] || '';
          const lastName = nameParts[1] || nameParts[0] || '';
          const middleName = nameParts.length > 2 ? nameParts.slice(2).join(' ') : null;

          judge = await prisma.judge.create({
            data: {
              userId: user.id,
              firstName: firstName || 'Судья',
              lastName: lastName || user.email.split('@')[0],
              middleName: middleName,
              email: user.email,
              isActive: true,
            },
            include: { user: true },
          });
        } else if (!judge.isActive) {
          // Если судья неактивен, пропускаем
          continue;
        }

        judges.push(judge);
      }

      // Сортируем по фамилии
      return judges.sort((a, b) => a.lastName.localeCompare(b.lastName));
    },
    judge: async (_parent, { id }, { prisma }: Context): Promise<any> => {
      return prisma.judge.findUnique({
        where: { id },
        include: {
          events: {
            include: { event: true },
          },
          mats: {
            include: { mat: true },
          },
        },
      });
    },
    judgesByEvent: async (_parent, { eventId }, { prisma }: Context): Promise<any[]> => {
      const eventJudges = await prisma.eventJudge.findMany({
        where: { eventId },
        include: { judge: true },
      });
      return eventJudges.map((ej) => ej.judge);
    },
    myJudgeEvents: async (_parent, _args, { prisma, user }: Context): Promise<any[]> => {
      if (!user) {
        throw new GraphQLError("Not authenticated");
      }
      requireJudge(user);

      // Находим Judge по userId
      const judge = await prisma.judge.findFirst({
        where: {
          userId: user.id,
          isActive: true,
        },
      });

      if (!judge) {
        return []; // Если судья не найден, возвращаем пустой массив
      }

      // Получаем все EventJudge записи для этого судьи
      const eventJudges = await prisma.eventJudge.findMany({
        where: { judgeId: judge.id },
        include: {
          event: {
            include: {
              createdBy: true,
              registrations: true,
              images: true,
            },
          },
        },
      });

      // Возвращаем только события
      return eventJudges.map((ej) => ({
        ...ej.event,
        imageUrls: ej.event.images?.map((img: any) => img.imageUrl) || [],
      }));
    },
    // Mats queries
    matsByEvent: async (_parent, { eventId }, { prisma }: Context): Promise<any[]> => {
      return prisma.mat.findMany({
        where: { eventId },
        orderBy: { number: 'asc' },
        include: {
          judges: {
            include: { judge: true },
          },
        },
      });
    },
    myMatsByEvent: async (_parent, { eventId }, { prisma, user }: Context): Promise<any[]> => {
      if (!user) {
        throw new GraphQLError("Not authenticated");
      }
      requireJudge(user);

      // Находим Judge по userId
      const judge = await prisma.judge.findFirst({
        where: {
          userId: user.id,
          isActive: true,
        },
      });

      if (!judge) {
        return []; // Если судья не найден, возвращаем пустой массив
      }

      // Получаем все MatJudge записи для этого судьи на данном событии
      const matJudges = await prisma.matJudge.findMany({
        where: {
          judgeId: judge.id,
          mat: {
            eventId: eventId,
          },
        },
        include: {
          mat: {
            include: {
              judges: {
                include: { judge: true },
              },
              fights: {
                include: {
                  participant1: true,
                  participant2: true,
                  winner: true,
                  bracket: {
                    include: {
                      weightCategory: {
                        include: {
                          ageGroup: true,
                          discipline: true,
                        },
                      },
                    },
                  },
                },
                orderBy: [
                  { scheduledTime: 'asc' },
                  { round: 'asc' },
                  { position: 'asc' },
                ],
              },
            },
          },
        },
      });

      // Возвращаем только ковры
      return matJudges.map((mj) => mj.mat);
    },
    mat: async (_parent, { id }, { prisma }: Context): Promise<any> => {
      return prisma.mat.findUnique({
        where: { id },
        include: {
          event: true,
          judges: {
            include: { judge: true },
          },
          fights: {
            include: {
              participant1: true,
              participant2: true,
              winner: true,
            },
          },
        },
      });
    },
    // Brackets queries
    bracketsByEvent: async (_parent, { eventId }, { prisma }: Context): Promise<any[]> => {
      return prisma.bracket.findMany({
        where: { eventId },
        include: {
          weightCategory: {
            include: {
              ageGroup: true,
              discipline: true,
            },
          },
          fights: {
            include: {
              participant1: true,
              participant2: true,
              winner: true,
              mat: true,
            },
            orderBy: [
              { round: 'asc' },
              { position: 'asc' },
            ],
          },
        },
      });
    },
    bracket: async (_parent, { id }, { prisma }: Context): Promise<any> => {
      return prisma.bracket.findUnique({
        where: { id },
        include: {
          event: true,
          weightCategory: {
            include: {
              ageGroup: true,
              discipline: true,
            },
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
    },
    bracketByCategory: async (_parent, { eventId, weightCategoryId }, { prisma }: Context): Promise<any> => {
      return prisma.bracket.findUnique({
        where: {
          eventId_weightCategoryId: {
            eventId,
            weightCategoryId,
          },
        },
        include: {
          event: true,
          weightCategory: {
            include: {
              ageGroup: true,
              discipline: true,
            },
          },
          fights: {
            include: {
              participant1: true,
              participant2: true,
              winner: true,
              mat: true,
            },
            orderBy: [
              { round: 'asc' },
              { position: 'asc' },
            ],
          },
        },
      });
    },
    // Fights queries
    fightsByBracket: async (_parent, { bracketId }, { prisma }: Context): Promise<any[]> => {
      return prisma.fight.findMany({
        where: { bracketId },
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
      });
    },
    fight: async (_parent, { id }, { prisma }: Context): Promise<any> => {
      return prisma.fight.findUnique({
        where: { id },
        include: {
          bracket: {
            include: {
              event: true,
              weightCategory: {
                include: {
                  ageGroup: true,
                  discipline: true,
                },
              },
            },
          },
          participant1: true,
          participant2: true,
          winner: true,
          mat: {
            include: {
              judges: {
                include: { judge: true },
              },
            },
          },
          judge: true,
        },
      });
    },
    fightsByMat: async (_parent, { matId }, { prisma }: Context): Promise<any[]> => {
      return prisma.fight.findMany({
        where: { matId },
        include: {
          participant1: true,
          participant2: true,
          winner: true,
          bracket: {
            include: {
              weightCategory: {
                include: {
                  ageGroup: true,
                  discipline: true,
                },
              },
            },
          },
        },
        orderBy: [
          { scheduledTime: 'asc' },
          { round: 'asc' },
          { position: 'asc' },
        ],
      });
    },
    nextFightByMat: async (_parent, { matId }, { prisma }: Context): Promise<any> => {
      return prisma.fight.findFirst({
        where: {
          matId,
          status: { in: ['SCHEDULED', 'IN_PROGRESS'] },
        },
        include: {
          participant1: true,
          participant2: true,
          bracket: {
            include: {
              weightCategory: {
                include: {
                  ageGroup: true,
                  discipline: true,
                },
              },
            },
          },
          judge: true,
        },
        orderBy: [
          { scheduledTime: 'asc' },
          { round: 'asc' },
          { position: 'asc' },
        ],
      });
    },
  },
  Mutation: {
    signup: async (
      _parent,
      { email, password, name },
      { prisma }: Context
    ) => {
      const existingUser = await prisma.user.findUnique({ where: { email } });
      if (existingUser) {
        throw new GraphQLError("User already exists");
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const user = await prisma.user.create({
        data: {
          email,
          password: hashedPassword,
          name,
          isAdmin: false,
          isSuperAdmin: false,
        },
      });

      const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET!);
      return { token, user };
    },
    signin: async (
      _parent,
      { email, password },
      { prisma }: Context
    ) => {
      const user = await prisma.user.findUnique({ where: { email } });
      if (!user) {
        throw new GraphQLError("Invalid credentials");
      }

      const valid = await bcrypt.compare(password, user.password);
      if (!valid) {
        throw new GraphQLError("Invalid credentials");
      }

      const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET!);
      return { token, user };
    },
    createEvent: async (
      _parent,
      { title, description, date, location, imageUrl, imageUrls },
      { prisma, user }: Context
    ): Promise<any> => {
      if (!user) {
        throw new GraphQLError("Not authenticated");
      }

      try {
        const parsedDate = new Date(date);
        if (isNaN(parsedDate.getTime())) {
          throw new GraphQLError("Invalid date format. Please use ISO 8601 format (YYYY-MM-DDTHH:mm:ss.sssZ)");
        }

        // Создаем событие с основным изображением
        const event = await prisma.event.create({
          data: {
            title,
            description,
            date: parsedDate,
            location,
            imageUrl,
            userId: user.id,
          },
          include: {
            createdBy: true,
            registrations: true,
            images: true,
          },
        });

        if (!event) {
          throw new GraphQLError("Failed to create event");
        }

        // Если переданы дополнительные изображения, создаем записи EventImage
        if (imageUrls && imageUrls.length > 0) {
          await Promise.all(
            imageUrls.map(imageUrl =>
              prisma.eventImage.create({
                data: {
                  imageUrl,
                  eventId: event.id,
                },
              })
            )
          );
        }

        // Получаем обновленное событие с изображениями
        const updatedEvent = await prisma.event.findUnique({
          where: { id: event.id },
          include: {
            createdBy: true,
            registrations: true,
            images: true,
          },
        });

        return updatedEvent;
      } catch (error) {
        if (error instanceof GraphQLError) {
          throw error;
        }
        throw new GraphQLError("Failed to create event: " + (error as Error).message);
      }
    },
    updateEvent: async (
      _parent,
      { id, title, description, date, location, imageUrl, imageUrls },
      { prisma, user }: Context
    ): Promise<any> => {
      if (!user) {
        throw new GraphQLError("Not authenticated");
      }

      try {
        const event = await prisma.event.findUnique({
          where: { id },
          include: {
            createdBy: true,
            registrations: true,
            images: true,
          },
        });

        if (!event) {
          throw new GraphQLError("Event not found");
        }

        if (event.userId !== user.id && !user.isAdmin) {
          throw new GraphQLError("You can only update your own events");
        }

        const updateData: any = {};
        if (title !== undefined) updateData.title = title;
        if (description !== undefined) updateData.description = description;
        if (date !== undefined) {
          const parsedDate = new Date(date);
          if (isNaN(parsedDate.getTime())) {
            throw new GraphQLError("Invalid date format. Please use ISO 8601 format (YYYY-MM-DDTHH:mm:ss.sssZ)");
          }
          updateData.date = parsedDate;
        }
        if (location !== undefined) updateData.location = location;
        if (imageUrl !== undefined) updateData.imageUrl = imageUrl;

        const updatedEvent = await prisma.event.update({
          where: { id },
          data: updateData,
          include: {
            createdBy: true,
            registrations: true,
            images: true,
          },
        });

        // Если переданы новые изображения, обновляем их
        if (imageUrls !== undefined) {
          // Удаляем старые изображения
          await prisma.eventImage.deleteMany({
            where: { eventId: id }
          });

          // Создаем новые изображения
          if (imageUrls && imageUrls.length > 0) {
            await Promise.all(
              imageUrls.map(imageUrl =>
                prisma.eventImage.create({
                  data: {
                    imageUrl,
                    eventId: id,
                  },
                })
              )
            );
          }

          // Получаем обновленное событие с новыми изображениями
          return prisma.event.findUnique({
            where: { id },
            include: {
              createdBy: true,
              registrations: true,
              images: true,
            },
          });
        }

        return updatedEvent;
      } catch (error) {
        if (error instanceof GraphQLError) {
          throw error;
        }
        throw new GraphQLError("Failed to update event: " + (error as Error).message);
      }
    },
    endEvent: async (
      _parent,
      { id },
      { prisma, user }: Context
    ): Promise<any> => {
      if (!user) {
        throw new GraphQLError("Not authenticated");
      }

      try {
        const event = await prisma.event.findUnique({
          where: { id },
          include: {
            createdBy: true,
            registrations: true,
            images: true,
          },
        });

        if (!event) {
          throw new GraphQLError("Event not found");
        }

        // Проверяем права: только владелец или админ может завершить соревнование
        if (event.userId !== user.id && !user.isAdmin && !user.isSuperAdmin) {
          throw new GraphQLError("You can only end your own events or must be an admin");
        }

        const updatedEvent = await prisma.event.update({
          where: { id },
          data: { isOver: true },
          include: {
            createdBy: true,
            registrations: true,
            images: true,
          },
        });

        return updatedEvent;
      } catch (error) {
        if (error instanceof GraphQLError) {
          throw error;
        }
        throw new GraphQLError("Failed to end event: " + (error as Error).message);
      }
    },
    updateAvatar: async (
      _parent,
      { avatar },
      { prisma, user }: Context
    ): Promise<ResolversTypes['User']> => {
      if (!user) {
        throw new GraphQLError("Not authenticated");
      }

      try {
        const updatedUser = await prisma.user.update({
          where: { id: user.id },
          data: { avatar },
        });

        return updatedUser;
      } catch (error) {
        throw new GraphQLError("Failed to update avatar: " + (error as Error).message);
      }
    },
    updateIdDoc: async (
      _parent,
      { idDoc },
      { prisma, user }: Context
    ): Promise<ResolversTypes['User']> => {
      if (!user) {
        throw new GraphQLError("Not authenticated");
      }

      try {
        const updatedUser = await prisma.user.update({
          where: { id: user.id },
          data: { idDoc },
        });

        return updatedUser;
      } catch (error) {
        throw new GraphQLError("Failed to update idDoc: " + (error as Error).message);
      }
    },
    deleteUserAvatar: async (
      _parent,
      _args,
      { prisma, user }: Context
    ): Promise<ResolversTypes['User']> => {
      if (!user) {
        throw new GraphQLError("Not authenticated");
      }

      try {
        // Получаем текущего пользователя с аватаром
        const currentUser = await prisma.user.findUnique({
          where: { id: user.id },
        });

        if (!currentUser) {
          throw new GraphQLError("User not found");
        }

        // Если у пользователя есть аватар, удаляем файл с диска
        if (currentUser.avatar) {
          deleteAvatarFile(currentUser.avatar);
        }

        // Обновляем пользователя, устанавливая аватар в null
        const updatedUser = await prisma.user.update({
          where: { id: user.id },
          data: { avatar: null },
        });

        return updatedUser;
      } catch (error) {
        if (error instanceof GraphQLError) {
          throw error;
        }
        throw new GraphQLError("Failed to delete avatar: " + (error as Error).message);
      }
    },
    deleteUserIdDoc: async (
      _parent,
      _args,
      { prisma, user }: Context
    ): Promise<ResolversTypes['User']> => {
      if (!user) {
        throw new GraphQLError("Not authenticated");
      }

      try {
        const currentUser = await prisma.user.findUnique({
          where: { id: user.id },
        });

        if (!currentUser) {
          throw new GraphQLError("User not found");
        }

        if (currentUser.idDoc) {
          deleteIdDocFile(currentUser.idDoc);
        }

        const updatedUser = await prisma.user.update({
          where: { id: user.id },
          data: { idDoc: null },
        });

        return updatedUser;
      } catch (error) {
        if (error instanceof GraphQLError) {
          throw error;
        }
        throw new GraphQLError("Failed to delete idDoc: " + (error as Error).message);
      }
    },
    updateUserProfile: async (
      _parent,
      { organization, gender, dateOfBirth },
      { prisma, user }: Context
    ): Promise<ResolversTypes['User']> => {
      if (!user) {
        throw new GraphQLError("Not authenticated");
      }

      try {
        const data: any = {};
        if (organization !== undefined) data.organization = organization;
        if (gender !== undefined) data.gender = gender;
        if (dateOfBirth !== undefined) {
          const parsedDob = new Date(dateOfBirth);
          if (isNaN(parsedDob.getTime())) throw new GraphQLError("Invalid dateOfBirth");
          data.dateOfBirth = parsedDob;
        }

        const updatedUser = await prisma.user.update({
          where: { id: user.id },
          data,
        });

        return updatedUser;
      } catch (error) {
        if (error instanceof GraphQLError) {
          throw error;
        }
        throw new GraphQLError("Failed to update user profile: " + (error as Error).message);
      }
    },
    deleteEvent: async (
      _parent,
      { id },
      { prisma, user }: Context
    ): Promise<any> => {
      if (!user) {
        throw new GraphQLError("Not authenticated");
      }

      try {
        const event = await prisma.event.findUnique({
          where: { id },
          include: {
            createdBy: true,
            registrations: true,
            images: true,
          },
        });

        if (!event) {
          throw new GraphQLError("Event not found");
        }

        if (event.userId !== user.id && !user.isAdmin) {
          throw new GraphQLError("You can only delete your own events");
        }

        const deletedEvent = await prisma.event.delete({
          where: { id },
          include: {
            createdBy: true,
            registrations: true,
            images: true,
          },
        });

        return deletedEvent;
      } catch (error) {
        if (error instanceof GraphQLError) {
          throw error;
        }
        throw new GraphQLError("Failed to delete event: " + (error as Error).message);
      }
    },
    registerForEvent: async (
      _parent,
      { eventId },
      { prisma, user }: Context
    ): Promise<any> => {
      if (!user) {
        throw new GraphQLError("Not authenticated");
      }

      try {
        const event = await prisma.event.findUnique({
          where: { id: eventId },
          include: {
            createdBy: true,
            registrations: true,
            images: true,
          }
        });

        if (!event) {
          throw new GraphQLError("Event not found");
        }

        // Проверяем, не зарегистрирован ли уже пользователь
        const existingRegistration = await prisma.eventRegistration.findUnique({
          where: {
            userId_eventId: {
              userId: user.id,
              eventId: event.id
            }
          }
        });

        if (existingRegistration) {
          throw new GraphQLError("You are already registered for this event");
        }

        const registration = await prisma.eventRegistration.create({
          data: {
            userId: user.id,
            eventId: event.id
          },
          include: {
            user: true,
            event: {
              include: {
                createdBy: true,
                registrations: true,
                images: true,
              }
            }
          }
        });

        return registration;
      } catch (error) {
        if (error instanceof GraphQLError) {
          throw error;
        }
        throw new GraphQLError("Failed to register for event: " + (error as Error).message);
      }
    },
    unregisterFromEvent: async (
      _parent,
      { eventId },
      { prisma, user }: Context
    ): Promise<any> => {
      if (!user) {
        throw new GraphQLError("Not authenticated");
      }

      try {
        const event = await prisma.event.findUnique({
          where: { id: eventId }
        });

        if (!event) {
          throw new GraphQLError("Event not found");
        }

        const registration = await prisma.eventRegistration.findUnique({
          where: {
            userId_eventId: {
              userId: user.id,
              eventId: eventId
            }
          },
          include: {
            user: true,
            event: {
              include: {
                createdBy: true,
                registrations: true,
                images: true,
              }
            }
          }
        });

        if (!registration) {
          throw new GraphQLError("You are not registered for this event");
        }

        const deletedRegistration = await prisma.eventRegistration.delete({
          where: {
            userId_eventId: {
              userId: user.id,
              eventId: eventId
            }
          },
          include: {
            user: true,
            event: {
              include: {
                createdBy: true,
                registrations: true,
                images: true,
              }
            }
          }
        });

        return deletedRegistration;
      } catch (error) {
        if (error instanceof GraphQLError) {
          throw error;
        }
        throw new GraphQLError("Failed to unregister from event: " + (error as Error).message);
      }
    },
    updateEventRegistration: async (
      _parent,
      { id, isPaid },
      { prisma, user }: Context
    ): Promise<any> => {
      if (!user) {
        throw new GraphQLError("Not authenticated");
      }

      try {
        const registration = await prisma.eventRegistration.findUnique({
          where: { id },
          include: {
            user: true,
            event: {
              include: {
                createdBy: true,
                registrations: true,
                images: true,
              }
            }
          }
        });

        if (!registration) {
          throw new GraphQLError("Event registration not found");
        }

        // Проверяем, что пользователь может обновлять эту регистрацию (владелец или админ)
        if (registration.userId !== user.id && !user.isAdmin && !user.isSuperAdmin) {
          throw new GraphQLError("Forbidden");
        }

        const data: any = {};
        if (isPaid !== undefined) {
          data.isPaid = isPaid;
        }

        const updatedRegistration = await prisma.eventRegistration.update({
          where: { id },
          data,
          include: {
            user: true,
            event: {
              include: {
                createdBy: true,
                registrations: true,
                images: true,
              }
            }
          }
        });

        return updatedRegistration;
      } catch (error) {
        if (error instanceof GraphQLError) {
          throw error;
        }
        throw new GraphQLError("Failed to update event registration");
      }
    },
    deleteEventRegistration: async (
      _parent,
      { id },
      { prisma, user }: Context
    ): Promise<any> => {
      if (!user || !(user.isAdmin || user.isSuperAdmin)) {
        throw new GraphQLError("Forbidden");
      }

      try {
        const deletedRegistration = await prisma.eventRegistration.delete({
          where: { id },
          include: {
            user: true,
            event: true,
          }
        });

        return deletedRegistration;
      } catch (error) {
        if (error instanceof GraphQLError) {
          throw error;
        }
        throw new GraphQLError("Failed to delete event registration: " + (error as Error).message);
      }
    },
    // New mutations
    createParticipant: async (_parent, args, { prisma, user }: Context) => {
      if (!user) throw new GraphQLError("Not authenticated");
      const { firstName, lastName, middleName, dateOfBirth, gender, weight, organization, phone, email, emergencyContact, medicalInfo } = args as any;
      const parsedDob = new Date(dateOfBirth);
      if (isNaN(parsedDob.getTime())) throw new GraphQLError("Invalid dateOfBirth");
      return prisma.participant.create({
        data: { firstName, lastName, middleName, dateOfBirth: parsedDob, gender, weight, organization, phone, email, emergencyContact, medicalInfo }
      });
    },
    updateParticipant: async (_parent, args, { prisma, user }: Context) => {
      if (!user) throw new GraphQLError("Not authenticated");
      const { id, dateOfBirth, ...rest } = args as any;
      const data: any = { ...rest };
      if (dateOfBirth !== undefined) {
        const parsedDob = new Date(dateOfBirth);
        if (isNaN(parsedDob.getTime())) throw new GraphQLError("Invalid dateOfBirth");
        data.dateOfBirth = parsedDob;
      }
      return prisma.participant.update({ where: { id }, data });
    },
    deleteParticipant: async (_parent, { id }, { prisma, user }: Context) => {
      if (!user) throw new GraphQLError("Not authenticated");
      return prisma.participant.delete({ where: { id } });
    },
    registerForCompetition: async (_parent, { participantId, eventId, weightCategoryId }, { prisma, user }: Context) => {
      if (!user) throw new GraphQLError("Not authenticated");
      // ensure unique by constraint
      return prisma.competitionRegistration.create({
        data: { participantId, eventId, weightCategoryId },
        include: { 
          participant: true, 
          event: true, 
          weightCategory: {
            include: {
              ageGroup: true,
              discipline: true
            }
          }
        }
      });
    },
    updateCompetitionRegistrationStatus: async (_parent, { id, status }, { prisma, user }: Context) => {
      if (!user || !(user.isAdmin || user.isSuperAdmin)) throw new GraphQLError("Forbidden");
      return prisma.competitionRegistration.update({ 
        where: { id }, 
        data: { status }, 
        include: { 
          participant: true, 
          event: true, 
          weightCategory: {
            include: {
              ageGroup: true,
              discipline: true
            }
          }
        } 
      });
    },
    updateCompetitionRegistration: async (_parent, { id, weightCategoryId, status, isPaid }, { prisma, user }: Context) => {
      if (!user || !(user.isAdmin || user.isSuperAdmin)) throw new GraphQLError("Forbidden");
      const data: any = {};
      if (weightCategoryId !== undefined) data.weightCategoryId = weightCategoryId;
      if (status !== undefined) data.status = status;
      if (isPaid !== undefined) data.isPaid = isPaid;
      return prisma.competitionRegistration.update({ 
        where: { id }, 
        data, 
        include: { 
          participant: true, 
          event: true, 
          weightCategory: {
            include: {
              ageGroup: true,
              discipline: true
            }
          }
        } 
      });
    },
    unregisterFromCompetition: async (_parent, { id }, { prisma, user }: Context) => {
      if (!user) throw new GraphQLError("Not authenticated");
      return prisma.competitionRegistration.delete({ 
        where: { id }, 
        include: { 
          participant: true, 
          event: true, 
          weightCategory: {
            include: {
              ageGroup: true,
              discipline: true
            }
          }
        } 
      });
    },
    createAgeGroup: async (_parent, { name, minAge, maxAge }, { prisma, user }: Context) => {
      if (!user || !(user.isAdmin || user.isSuperAdmin)) throw new GraphQLError("Forbidden");
      return prisma.ageGroup.create({ data: { name, minAge, maxAge } });
    },
    createDiscipline: async (_parent, { name, displayName }, { prisma, user }: Context) => {
      if (!user || !(user.isAdmin || user.isSuperAdmin)) throw new GraphQLError("Forbidden");
      return prisma.discipline.create({ data: { name, displayName } });
    },
    createWeightCategory: async (_parent, { externalId, weight, isOpen, label, gender, ageGroupId, disciplineId }, { prisma, user }: Context) => {
      if (!user || !(user.isAdmin || user.isSuperAdmin)) throw new GraphQLError("Forbidden");
      return prisma.weightCategory.create({
        data: { externalId, weight, isOpen, label, gender, ageGroupId, disciplineId },
        include: { ageGroup: true, discipline: true }
      });
    },
    // Judges mutations
    createJudge: async (_parent, { firstName, lastName, middleName, phone, email, userId }, { prisma, user }: Context) => {
      const validators = new BracketValidators(prisma);
      validators.requireAdmin(user);
      
      // Если передан userId, проверяем что пользователь существует и имеет isJudge = true
      if (userId) {
        const targetUser = await prisma.user.findUnique({ where: { id: userId } });
        if (!targetUser) {
          throw new GraphQLError('Пользователь не найден.');
        }
        if (!targetUser.isJudge) {
          throw new GraphQLError('Пользователь не имеет прав судьи. Сначала установите isJudge = true для этого пользователя.');
        }
        // Проверяем, что у этого пользователя еще нет записи Judge
        const existingJudge = await prisma.judge.findUnique({ where: { userId } });
        if (existingJudge) {
          throw new GraphQLError('У этого пользователя уже есть запись судьи.');
        }
      }
      
      // Prisma проверит required поля
      // Если userId передан, email не обязателен (берется из User)
      // Если userId не передан, email желателен для обратной совместимости
      return prisma.judge.create({
        data: { 
          firstName, 
          lastName, 
          middleName, 
          phone, 
          email: email || undefined,
          userId: userId || undefined,
        },
      });
    },
    updateJudge: async (_parent, { id, firstName, lastName, middleName, phone, email, isActive }, { prisma, user }: Context) => {
      const validators = new BracketValidators(prisma);
      validators.requireAdmin(user);
      if (firstName !== undefined && firstName.trim().length === 0) {
        throw new GraphQLError("Имя не может быть пустым.");
      }
      if (lastName !== undefined && lastName.trim().length === 0) {
        throw new GraphQLError("Фамилия не может быть пустой.");
      }
      if (isActive !== undefined && !user.isSuperAdmin) {
        throw new GraphQLError("Только супер-администратор может изменять статус активности судьи.");
      }
      return prisma.judge.update({
        where: { id },
        data: { firstName, lastName, middleName, phone, email, isActive },
      });
    },
    deleteJudge: async (_parent, { id }, { prisma, user }: Context) => {
      const validators = new BracketValidators(prisma);
      validators.requireAdmin(user);
      return prisma.judge.delete({
        where: { id },
      });
    },
    assignJudgeToEvent: async (_parent, { eventId, judgeId }, { prisma, user }: Context) => {
      const validators = new BracketValidators(prisma);
      validators.requireAdmin(user);
      await validators.requireJudgeStatus(judgeId);
      // Prisma проверит существование event/judge и unique constraint
      return prisma.eventJudge.create({
        data: { eventId, judgeId },
        include: {
          event: true,
          judge: true,
        },
      });
    },
    removeJudgeFromEvent: async (_parent, { eventId, judgeId }, { prisma, user }: Context) => {
      if (!user || !(user.isAdmin || user.isSuperAdmin)) throw new GraphQLError("Forbidden");
      const eventJudge = await prisma.eventJudge.findUnique({
        where: {
          eventId_judgeId: { eventId, judgeId },
        },
      });
      if (!eventJudge) throw new GraphQLError("Связь не найдена");
      await prisma.eventJudge.delete({
        where: { id: eventJudge.id },
      });
      return eventJudge;
    },
    // Mats mutations
    createMat: async (_parent, { eventId, name, number }, { prisma, user }: Context) => {
      const validators = new BracketValidators(prisma);
      validators.requireAdmin(user);
      // Prisma проверит существование event (foreign key) и required поля
      return prisma.mat.create({
        data: { eventId, name, number },
        include: {
          event: true,
          judges: {
            include: { judge: true },
          },
        },
      });
    },
    updateMat: async (_parent, { id, name, number }, { prisma, user }: Context) => {
      const validators = new BracketValidators(prisma);
      validators.requireAdmin(user);
      if (name !== undefined && name.trim().length === 0) {
        throw new GraphQLError("Название ковра не может быть пустым.");
      }
      if (number !== undefined && number < 1) {
        throw new GraphQLError("Номер ковра должен быть положительным числом.");
      }
      const mat = await prisma.mat.findUnique({ where: { id } });
      if (!mat) {
        throw new GraphQLError("Ковёр не найден.");
      }
      if (number !== undefined && number !== mat.number) {
        const existing = await prisma.mat.findFirst({
          where: { eventId: mat.eventId, number },
        });
        if (existing) {
          throw new GraphQLError(`Ковёр с номером ${number} уже существует для этого события.`);
        }
      }
      return prisma.mat.update({
        where: { id },
        data: { name, number },
        include: {
          event: true,
          judges: {
            include: { judge: true },
          },
        },
      });
    },
    deleteMat: async (_parent, { id }, { prisma, user }: Context) => {
      const validators = new BracketValidators(prisma);
      validators.requireAdmin(user);
      const mat = await prisma.mat.findUnique({
        where: { id },
        include: { fights: true },
      });
      if (!mat) {
        throw new GraphQLError("Ковёр не найден.");
      }
      if (mat.fights.length > 0) {
        throw new GraphQLError("Нельзя удалить ковёр, на котором уже есть бои.");
      }
      return prisma.mat.delete({
        where: { id },
      });
    },
    assignJudgeToMat: async (_parent, { matId, judgeId, role }, { prisma, user }: Context) => {
      const validators = new BracketValidators(prisma);
      validators.requireAdmin(user);
      const mat = await prisma.mat.findUnique({ where: { id: matId } });
      if (!mat) throw new GraphQLError('Ковёр не найден.');
      await validators.requireJudgeStatus(judgeId);
      await validators.requireJudgeOnEvent(mat.eventId, judgeId);
      // Prisma проверит unique constraint
      return prisma.matJudge.create({
        data: { matId, judgeId, role },
        include: {
          mat: true,
          judge: true,
        },
      });
    },
    removeJudgeFromMat: async (_parent, { matId, judgeId }, { prisma, user }: Context) => {
      if (!user || !(user.isAdmin || user.isSuperAdmin)) throw new GraphQLError("Forbidden");
      const matJudge = await prisma.matJudge.findUnique({
        where: {
          matId_judgeId: { matId, judgeId },
        },
      });
      if (!matJudge) throw new GraphQLError("Связь не найдена");
      await prisma.matJudge.delete({
        where: { id: matJudge.id },
      });
      return matJudge;
    },
    // Brackets mutations
    generateBracketsForEvent: async (_parent, { eventId }, { prisma, user }: Context) => {
      const validators = new BracketValidators(prisma);
      validators.requireAdmin(user);
      await validators.validateGenerateBrackets(eventId);
      const bracketService = new BracketService(prisma);
      return bracketService.generateBracketsForEvent(eventId);
    },
    deleteBracket: async (_parent, { id }, { prisma, user }: Context) => {
      const validators = new BracketValidators(prisma);
      validators.requireAdmin(user);
      const bracket = await prisma.bracket.findUnique({
        where: { id },
        include: {
          fights: {
            where: { status: { in: ['IN_PROGRESS', 'COMPLETED'] } },
          },
        },
      });
      if (!bracket) {
        throw new GraphQLError("Сетка не найдена.");
      }
      if (bracket.fights.length > 0) {
        throw new GraphQLError("Нельзя удалить сетку, в которой уже есть завершенные или идущие бои.");
      }
      return prisma.bracket.delete({
        where: { id },
      });
    },
    // Fights mutations
    startFight: async (_parent, { id }, { prisma, user }: Context) => {
      if (!user) throw new GraphQLError("Not authenticated");
      
      const fight = await prisma.fight.findUnique({
        where: { id },
        include: {
          mat: {
            include: {
              judges: {
                include: { judge: true },
              },
            },
          },
        },
      });

      if (!fight) throw new GraphQLError("Бой не найден.");
      if (fight.status !== 'SCHEDULED') throw new GraphQLError("Бой уже начат или завершен.");
      if (fight.isBye) throw new GraphQLError("Нельзя начать автоматический проход.");

      // Проверяем, что на ковер назначены судьи
      if (!fight.mat || fight.mat.judges.length === 0) {
        throw new GraphQLError("На ковер этого боя не назначены судьи.");
      }

      // Начинаем бой (судья не назначается - любой судья с ковра может судить)
      return prisma.fight.update({
        where: { id },
        data: {
          status: 'IN_PROGRESS',
          actualStartTime: new Date(),
        },
        include: {
          participant1: true,
          participant2: true,
          bracket: true,
          mat: {
            include: {
              judges: {
                include: { judge: true },
              },
            },
          },
        },
      });
    },
    updateFightScores: async (_parent, { fightId, participant1Score, participant2Score, participant1Penalty, participant2Penalty, participant1Submission, participant2Submission }, { prisma, user }: Context) => {
      const validators = new BracketValidators(prisma);
      validators.requireAuth(user);
      
      const fight = await prisma.fight.findUnique({ 
        where: { id: fightId },
        include: {
          mat: {
            include: {
              judges: {
                include: { judge: true },
              },
            },
          },
        },
      });
      
      if (!fight) throw new GraphQLError('Бой не найден.');
      if (fight.status !== 'IN_PROGRESS' && fight.status !== 'PAUSED') {
        throw new GraphQLError('Очки можно вводить только пока бой в процессе или на паузе. Бой должен быть начат и не завершен.');
      }
      if (fight.isBye) throw new GraphQLError('Нельзя обновлять очки для автоматического прохода.');
      if (!fight.mat) throw new GraphQLError('На бой не назначен ковер.');
      
      // Проверяем, что текущий пользователь является судьей, назначенным на ковер этого боя
      const { judgeId } = await requireJudgeOnMat(user, fight.mat.judges, prisma);
      
      // Устанавливаем judgeId при первом вводе очков (для истории)
      const updateData: any = {
        participant1Score: participant1Score !== undefined ? participant1Score : undefined,
        participant2Score: participant2Score !== undefined ? participant2Score : undefined,
        participant1Penalty: participant1Penalty !== undefined ? participant1Penalty : undefined,
        participant2Penalty: participant2Penalty !== undefined ? participant2Penalty : undefined,
        participant1Submission: participant1Submission !== undefined ? participant1Submission : undefined,
        participant2Submission: participant2Submission !== undefined ? participant2Submission : undefined,
      };
      
      // Если судья еще не назначен, назначаем того, кто первый ввел очки
      if (!fight.judgeId) {
        updateData.judgeId = judgeId;
      }
      
      // Обновляем очки напрямую в Fight
      return prisma.fight.update({
        where: { id: fightId },
        data: updateData,
        include: {
          bracket: true,
          mat: true,
          judge: true,
          participant1: true,
          participant2: true,
          winner: true,
        },
      });
    },
    addFightTime: async (_parent, { fightId, seconds }, { prisma, user }: Context) => {
      const validators = new BracketValidators(prisma);
      validators.requireAuth(user);

      const fight = await prisma.fight.findUnique({
        where: { id: fightId },
        include: {
          mat: {
            include: {
              judges: {
                include: { judge: true },
              },
            },
          },
        },
      });

      if (!fight) throw new GraphQLError('Бой не найден.');
      if (fight.status !== 'IN_PROGRESS' && fight.status !== 'PAUSED') {
        throw new GraphQLError('Добавлять время можно только пока бой идёт или на паузе.');
      }
      if (!fight.mat) throw new GraphQLError('На бой не назначен ковер.');
      if (seconds <= 0 || seconds > 3600) throw new GraphQLError('Укажите от 1 до 3600 секунд.');

      await requireJudgeOnMat(user, fight.mat.judges, prisma);

      const current = fight.totalPausedDuration ?? 0;
      const newTotalPausedDuration = Math.max(0, current - seconds);

      return prisma.fight.update({
        where: { id: fightId },
        data: { totalPausedDuration: newTotalPausedDuration },
        include: {
          bracket: true,
          mat: true,
          judge: true,
          participant1: true,
          participant2: true,
          winner: true,
        },
      });
    },
    startOvertime: async (_parent, { fightId }, { prisma, user }: Context) => {
      if (!user) throw new GraphQLError("Not authenticated");
      
      const fight = await prisma.fight.findUnique({
        where: { id: fightId },
        include: {
          mat: {
            include: {
              judges: {
                include: { judge: true },
              },
            },
          },
        },
      });
      
      if (!fight) throw new GraphQLError('Бой не найден.');
      if (fight.status !== 'IN_PROGRESS') {
        throw new GraphQLError('Овертайм можно начать только пока бой в процессе.');
      }
      if (!fight.mat) throw new GraphQLError('На бой не назначен ковер.');
      
      // Проверяем, что текущий пользователь является судьей, назначенным на ковер этого боя
      await requireJudgeOnMat(user, fight.mat.judges, prisma);
      
      return prisma.fight.update({
        where: { id: fightId },
        data: {
          overtimePlayed: true,
        },
        include: {
          bracket: true,
          mat: true,
          judge: true,
          participant1: true,
          participant2: true,
          winner: true,
        },
      });
    },
    updateOvertimeScores: async (_parent, { fightId, overtimeParticipant1Score, overtimeParticipant2Score }, { prisma, user }: Context) => {
      if (!user) throw new GraphQLError("Not authenticated");
      
      const fight = await prisma.fight.findUnique({ 
        where: { id: fightId },
        include: {
          mat: {
            include: {
              judges: {
                include: { judge: true },
              },
            },
          },
        },
      });
      
      if (!fight) throw new GraphQLError('Бой не найден.');
      if (fight.status !== 'IN_PROGRESS') {
        throw new GraphQLError('Очки овертайма можно вводить только пока бой в процессе.');
      }
      if (!fight.overtimePlayed) throw new GraphQLError('Овертайм еще не начат.');
      if (!fight.mat) throw new GraphQLError('На бой не назначен ковер.');
      
      // Проверяем, что текущий пользователь является судьей, назначенным на ковер этого боя
      await requireJudgeOnMat(user, fight.mat.judges, prisma);
      
      return prisma.fight.update({
        where: { id: fightId },
        data: {
          overtimeParticipant1Score,
          overtimeParticipant2Score,
        },
        include: {
          bracket: true,
          mat: true,
          judge: true,
          participant1: true,
          participant2: true,
          winner: true,
        },
      });
    },
    submitJudgeDecision: async (_parent, { fightId, winnerId, reason }, { prisma, user }: Context) => {
      if (!user) throw new GraphQLError("Not authenticated");
      
      const fight = await prisma.fight.findUnique({
        where: { id: fightId },
        include: {
          mat: {
            include: {
              judges: {
                include: { judge: true },
              },
            },
          },
        },
      });
      
      if (!fight) throw new GraphQLError('Бой не найден.');
      if (fight.status !== 'IN_PROGRESS') {
        throw new GraphQLError('Судейское решение можно ввести только пока бой в процессе.');
      }
      if (!fight.mat) throw new GraphQLError('На бой не назначен ковер.');
      
      // Проверяем, что текущий пользователь является судьей, назначенным на ковер этого боя
      await requireJudgeOnMat(user, fight.mat.judges, prisma);
      
      return prisma.fight.update({
        where: { id: fightId },
        data: {
          judgeDecision: true,
          judgeDecisionWinnerId: winnerId,
          judgeDecisionReason: reason,
          winnerId,
        },
        include: {
          bracket: true,
          mat: true,
          judge: true,
          participant1: true,
          participant2: true,
          winner: true,
        },
      });
    },
    completeFight: async (_parent, { id }, { prisma, user }: Context) => {
      const validators = new BracketValidators(prisma);
      validators.requireAuth(user);
      
      const fight = await prisma.fight.findUnique({
        where: { id },
        include: {
          mat: {
            include: {
              judges: {
                include: { judge: true },
              },
            },
          },
        },
      });
      
      if (!fight) throw new GraphQLError('Бой не найден.');
      if (fight.status !== 'IN_PROGRESS') {
        throw new GraphQLError('Бой можно завершить только пока он в процессе.');
      }
      if (!fight.mat) throw new GraphQLError('На бой не назначен ковер.');
      
      // Проверяем, что текущий пользователь является судьей, назначенным на ковер этого боя
      await requireJudgeOnMat(user, fight.mat.judges, prisma);
      
      await validators.validateCompleteFight(id);
      const fightService = new FightService(prisma);
      await fightService.completeFight(id);
      return prisma.fight.findUnique({
        where: { id },
        include: {
          participant1: true,
          participant2: true,
          winner: true,
          bracket: true,
          mat: true,
          judge: true,
        },
      });
    },
    pauseFight: async (_parent, { id }, { prisma, user }: Context) => {
      if (!user) throw new GraphQLError("Not authenticated");
      
      const fight = await prisma.fight.findUnique({
        where: { id },
        include: {
          mat: {
            include: {
              judges: {
                include: { judge: true },
              },
            },
          },
        },
      });

      if (!fight) throw new GraphQLError("Бой не найден.");
      if (fight.status !== 'IN_PROGRESS') {
        throw new GraphQLError("Бой можно поставить на паузу только во время боя.");
      }
      if (!fight.mat) throw new GraphQLError("На бой не назначен ковер.");
      if (!fight.mat.judges || fight.mat.judges.length === 0) {
        throw new GraphQLError("На ковер этого боя не назначены судьи.");
      }
      
      await requireJudgeOnMat(user, fight.mat.judges, prisma);

      return prisma.fight.update({
        where: { id },
        data: {
          status: 'PAUSED',
          pausedAt: new Date(),
        },
        include: {
          participant1: true,
          participant2: true,
          winner: true,
          bracket: true,
          mat: true,
          judge: true,
        },
      });
    },
    resumeFight: async (_parent, { id }, { prisma, user }: Context) => {
      if (!user) throw new GraphQLError("Not authenticated");
      
      const fight = await prisma.fight.findUnique({
        where: { id },
        include: {
          mat: {
            include: {
              judges: {
                include: { judge: true },
              },
            },
          },
        },
      });

      if (!fight) throw new GraphQLError("Бой не найден.");
      if (fight.status !== 'PAUSED') {
        throw new GraphQLError("Бой можно возобновить только если он на паузе.");
      }
      if (!fight.mat) throw new GraphQLError("На бой не назначен ковер.");
      if (!fight.mat.judges || fight.mat.judges.length === 0) {
        throw new GraphQLError("На ковер этого боя не назначены судьи.");
      }
      if (!fight.pausedAt) {
        throw new GraphQLError("Не удалось определить время начала паузы.");
      }
      
      await requireJudgeOnMat(user, fight.mat.judges, prisma);

      // Вычисляем длительность паузы и добавляем к общей длительности
      const pauseDuration = Math.floor((Date.now() - new Date(fight.pausedAt).getTime()) / 1000);
      const newTotalPausedDuration = (fight.totalPausedDuration || 0) + pauseDuration;

      return prisma.fight.update({
        where: { id },
        data: {
          status: 'IN_PROGRESS',
          pausedAt: null,
          totalPausedDuration: newTotalPausedDuration,
        },
        include: {
          participant1: true,
          participant2: true,
          winner: true,
          bracket: true,
          mat: true,
          judge: true,
        },
      });
    },
  },
  Event: {
    imageUrls: (parent) => {
      if (!parent.images) return [];
      return parent.images.map((img: any) => img.imageUrl);
    },
    // resolve competitionRegistrations when requested
    competitionRegistrations: async (parent, _args, { prisma }: Context) => {
      return prisma.competitionRegistration.findMany({ where: { eventId: (parent as any).id }, include: { participant: true, weightCategory: true } });
    },
    mats: async (parent, _args, { prisma }: Context) => {
      return prisma.mat.findMany({
        where: { eventId: (parent as any).id },
        orderBy: { number: 'asc' },
        include: {
          judges: {
            include: { judge: true },
          },
        },
      });
    },
    brackets: async (parent, _args, { prisma }: Context) => {
      return prisma.bracket.findMany({
        where: { eventId: (parent as any).id },
        include: {
          weightCategory: {
            include: {
              ageGroup: true,
              discipline: true,
            },
          },
        },
      });
    },
    judges: async (parent, _args, { prisma }: Context) => {
      const eventJudges = await prisma.eventJudge.findMany({
        where: { eventId: (parent as any).id },
        include: { judge: true },
      });
      return eventJudges;
    },
  },
  WeightCategory: {
    competitionRegistrations: async (parent, _args, { prisma }: Context) => {
      return prisma.competitionRegistration.findMany({ where: { weightCategoryId: (parent as any).id }, include: { participant: true, event: true } });
    },
    brackets: async (parent, _args, { prisma }: Context) => {
      return prisma.bracket.findMany({
        where: { weightCategoryId: (parent as any).id },
        include: {
          event: true,
          fights: {
            include: {
              participant1: true,
              participant2: true,
              winner: true,
            },
          },
        },
      });
    },
  },
  User: {
    registrations: async (parent, _args, { prisma }) => {
      const regs = await prisma.eventRegistration.findMany({
        where: { userId: parent.id },
      });

      // Получаем id всех event'ов
      const eventIds = regs.map(reg => reg.eventId);

      // Получаем все события одним запросом
      const events = await prisma.event.findMany({
        where: { id: { in: eventIds } },
        include: {
          createdBy: true,
          registrations: true,
          images: true,
        },
      });
      const eventMap = new Map(events.map(e => [e.id, e]));

      const { password, ...userWithoutPassword } = parent;

      // Собираем только те регистрации, для которых найден event (без null)
      return regs.reduce((acc, reg) => {
        const event = eventMap.get(reg.eventId);
        if (!event) return acc;
        acc.push({
          ...reg,
          user: userWithoutPassword,
          event: {
            ...event,
            imageUrls: event.images?.map(img => img.imageUrl) || [],
          },
        });
        return acc;
      }, [] as any[]); // Типизация: any[] чтобы не было TS ошибки, можно заменить на нужный тип
    },
  },
  Judge: {
    user: async (parent, _args, { prisma }) => {
      if (!parent.userId) return null;
      return prisma.user.findUnique({
        where: { id: parent.userId },
      });
    },
  },
};
