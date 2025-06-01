import { gql } from "graphql-tag";

export const typeDefs = gql`
  scalar DateTime

  type User {
    id: ID!
    email: String!
    name: String
    avatar: String
    createdAt: DateTime!
    updatedAt: DateTime!
    events: [Event!]!
  }

  type Event {
    id: ID!
    title: String!
    description: String!
    date: DateTime!
    location: String!
    imageUrl: String
    createdAt: DateTime!
    updatedAt: DateTime!
    createdBy: User!
  }

  type AuthPayload {
    token: String!
    user: User!
  }

  type Query {
    me: User
    events: [Event!]!
    event(id: ID!): Event
  }

  type Mutation {
    signup(email: String!, password: String!, name: String): AuthPayload!
    signin(email: String!, password: String!): AuthPayload!
    createEvent(
      title: String!
      description: String!
      date: DateTime!
      location: String!
      imageUrl: String
    ): Event!
    deleteEvent(id: ID!): Event!
  }
`;
