import { GraphQLError } from "graphql";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import type { Context } from "./context";
import type { QueryResolvers, MutationResolvers, Event, ResolversTypes, Maybe } from "./generated/graphql";

export const resolvers: {
  Query: QueryResolvers;
  Mutation: MutationResolvers;
} = {
  Query: {
    me: (_parent, _args, context: Context): Maybe<ResolversTypes['User']> => {
      if (!context.user) {
        throw new GraphQLError("Not authenticated");
      }
      const { password, ...userWithoutPassword } = context.user;
      return userWithoutPassword;
    },
    events: async (_parent, _args, { prisma }: Context): Promise<Event[]> => {
      return prisma.event.findMany({
        include: {
          createdBy: true,
        },
      });
    },
    event: async (_parent, { id }, { prisma }: Context): Promise<Maybe<ResolversTypes['Event']>> => {
      return prisma.event.findUnique({
        where: { id },
        include: {
          createdBy: true,
        },
      });
    },
    myRegistrations: async (_parent, _args, { prisma, user }: Context): Promise<ResolversTypes['EventRegistration'][]> => {
      if (!user) {
        throw new GraphQLError("Not authenticated");
      }
      return prisma.eventRegistration.findMany({
        where: { userId: user.id },
        include: {
          event: true,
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
      { title, description, date, location, imageUrl },
      { prisma, user }: Context
    ): Promise<ResolversTypes['Event']> => {
      if (!user) {
        throw new GraphQLError("Not authenticated");
      }

      try {
        const parsedDate = new Date(date);
        if (isNaN(parsedDate.getTime())) {
          throw new GraphQLError("Invalid date format. Please use ISO 8601 format (YYYY-MM-DDTHH:mm:ss.sssZ)");
        }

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
          },
        });

        if (!event) {
          throw new GraphQLError("Failed to create event");
        }

        return event;
      } catch (error) {
        if (error instanceof GraphQLError) {
          throw error;
        }
        throw new GraphQLError("Failed to create event: " + (error as Error).message);
      }
    },
    deleteEvent: async (
      _parent,
      { id },
      { prisma, user }: Context
    ): Promise<ResolversTypes['Event']> => {
      if (!user) {
        throw new GraphQLError("Not authenticated");
      }

      try {
        const event = await prisma.event.findUnique({
          where: { id },
          include: { createdBy: true },
        });

        if (!event) {
          throw new GraphQLError("Event not found");
        }

        if (event.userId !== user.id && !user.isAdmin) {
          throw new GraphQLError("You can only delete your own events");
        }

        const deletedEvent = await prisma.event.delete({
          where: { id },
          include: { createdBy: true },
        });

        return deletedEvent;
      } catch (error) {
        if (error instanceof GraphQLError) {
          throw error;
        }
        throw new GraphQLError("Failed to delete event: " + (error as Error).message);
      }
    },
    updateEvent: async (
      _parent,
      { id, title, description, date, location, imageUrl },
      { prisma, user }: Context
    ): Promise<ResolversTypes['Event']> => {
      if (!user) {
        throw new GraphQLError("Not authenticated");
      }

      try {
        const event = await prisma.event.findUnique({
          where: { id },
          include: { createdBy: true },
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
          include: { createdBy: true },
        });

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
    registerForEvent: async (
      _parent,
      { eventId },
      { prisma, user }: Context
    ): Promise<ResolversTypes['EventRegistration']> => {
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
            event: true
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
    ): Promise<ResolversTypes['EventRegistration']> => {
      if (!user) {
        throw new GraphQLError("Not authenticated");
      }

      try {
        const registration = await prisma.eventRegistration.findUnique({
          where: {
            userId_eventId: {
              userId: user.id,
              eventId: eventId
            }
          },
          include: {
            user: true,
            event: true
          }
        });

        if (!registration) {
          throw new GraphQLError("You are not registered for this event");
        }

        await prisma.eventRegistration.delete({
          where: {
            userId_eventId: {
              userId: user.id,
              eventId: eventId
            }
          }
        });

        return registration;
      } catch (error) {
        if (error instanceof GraphQLError) {
          throw error;
        }
        throw new GraphQLError("Failed to unregister from event: " + (error as Error).message);
      }
    },
  },
};
