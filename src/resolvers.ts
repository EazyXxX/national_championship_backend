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

        if (event.userId !== user.id) {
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
  },
};
