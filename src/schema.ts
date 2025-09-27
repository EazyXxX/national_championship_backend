import { gql } from "graphql-tag";

export const typeDefs = gql`
  scalar DateTime

  type User {
    id: ID!
    email: String!
    name: String
    avatar: String
    idDoc: String
    createdAt: DateTime!
    updatedAt: DateTime!
    events: [Event!]!
    isAdmin: Boolean
    isSuperAdmin: Boolean
    registrations: [EventRegistration!]!
  }

  type Event {
    id: ID!
    title: String!
    description: String!
    date: DateTime!
    location: String!
    imageUrl: String
    images: [EventImage!]!
    imageUrls: [String!]!
    createdAt: DateTime!
    updatedAt: DateTime!
    createdBy: User!
    registrations: [EventRegistration!]!
  }

  type EventImage {
    id: ID!
    imageUrl: String!
    createdAt: DateTime!
    updatedAt: DateTime!
    event: Event!
  }

  type EventRegistration {
    id: ID!
    createdAt: DateTime!
    updatedAt: DateTime!
    user: User!
    event: Event!
  }

  type AuthPayload {
    token: String!
    user: User!
  }

  type Query {
    me: User
    events: [Event!]!
    event(id: ID!): Event
    myRegistrations: [EventRegistration!]!
    eventParticipants(eventId: ID!): [User!]!
    user(id: ID!): User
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
      imageUrls: [String!]
    ): Event!
    updateEvent(
      id: ID!
      title: String
      description: String
      date: DateTime
      location: String
      imageUrl: String
      imageUrls: [String!]
    ): Event!
    updateAvatar(avatar: String!): User!
    updateIdDoc(idDoc: String!): User!
    deleteUserIdDoc: User!
    deleteUserAvatar: User!
    deleteEvent(id: ID!): Event!
    registerForEvent(eventId: ID!): EventRegistration!
    unregisterFromEvent(eventId: ID!): EventRegistration!
  }
`;
