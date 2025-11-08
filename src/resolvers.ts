// @ts-nocheck
import { GraphQLError } from "graphql";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import type { Context } from "./context";
import type { Event, ResolversTypes, Maybe } from "./generated/graphql";
import { deleteAvatarFile, deleteIdDocFile } from "./utils/upload";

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
    updateCompetitionRegistration: async (_parent, { id, weightCategoryId, status }, { prisma, user }: Context) => {
      if (!user || !(user.isAdmin || user.isSuperAdmin)) throw new GraphQLError("Forbidden");
      const data: any = {};
      if (weightCategoryId !== undefined) data.weightCategoryId = weightCategoryId;
      if (status !== undefined) data.status = status;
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
  },
  WeightCategory: {
    competitionRegistrations: async (parent, _args, { prisma }: Context) => {
      return prisma.competitionRegistration.findMany({ where: { weightCategoryId: (parent as any).id }, include: { participant: true, event: true } });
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
};
