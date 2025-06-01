import { GraphQLError } from "graphql";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import type { Context } from "./context";

export const resolvers = {
  Query: {
    me: (_parent: any, _args: any, context: Context) => {
      if (!context.user) {
        throw new GraphQLError("Not authenticated");
      }
      return context.user;
    },
  },
  Mutation: {
    signup: async (
      _parent: any,
      {
        email,
        password,
        name,
      }: { email: string; password: string; name?: string },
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
      _parent: any,
      { email, password }: { email: string; password: string },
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
  },
};
