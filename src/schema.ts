import { gql } from "graphql-tag";

export const typeDefs = gql`
  scalar DateTime

  type User {
    id: ID!
    email: String!
    name: String
    avatar: String
    idDoc: String
    organization: String
    gender: Gender
    dateOfBirth: DateTime
    createdAt: DateTime!
    updatedAt: DateTime!
    events: [Event!]!
    isAdmin: Boolean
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
    competitionRegistrations: [CompetitionRegistration!]!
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

  type Participant {
    id: ID!
    firstName: String!
    lastName: String!
    middleName: String
    dateOfBirth: DateTime!
    gender: Gender!
    weight: Float!
    organization: String
    phone: String
    email: String
    emergencyContact: String
    medicalInfo: String
    createdAt: DateTime!
    updatedAt: DateTime!
    registrations: [CompetitionRegistration!]!
  }

  type CompetitionRegistration {
    id: ID!
    participant: Participant!
    event: Event!
    weightCategory: WeightCategory!
    registrationDate: DateTime!
    status: RegistrationStatus!
    createdAt: DateTime!
    updatedAt: DateTime!
  }

  type AgeGroup {
    id: ID!
    name: String!
    minAge: Int!
    maxAge: Int!
    createdAt: DateTime!
    updatedAt: DateTime!
    weightCategories: [WeightCategory!]!
  }

  type Discipline {
    id: ID!
    name: String!
    displayName: String!
    createdAt: DateTime!
    updatedAt: DateTime!
    weightCategories: [WeightCategory!]!
  }

  type WeightCategory {
    id: ID!
    externalId: String!
    weight: Int!
    isOpen: Boolean!
    label: String!
    gender: Gender!
    ageGroup: AgeGroup!
    discipline: Discipline!
    createdAt: DateTime!
    updatedAt: DateTime!
    competitionRegistrations: [CompetitionRegistration!]!
  }

  enum Gender {
    MALE
    FEMALE
  }

  enum RegistrationStatus {
    PENDING
    APPROVED
    REJECTED
    CANCELLED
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
    eventRegistrationsByEvent(eventId: ID!): [EventRegistration!]!
    user(id: ID!): User
    
    # Weight categories queries
    ageGroups: [AgeGroup!]!
    disciplines: [Discipline!]!
    weightCategories: [WeightCategory!]!
    weightCategoriesByAgeGroup(ageGroupId: ID!): [WeightCategory!]!
    weightCategoriesByDiscipline(disciplineId: ID!): [WeightCategory!]!
    findWeightCategory(age: Int!, weight: Float!, gender: Gender!, disciplineName: String!): WeightCategory
    
    # Participants queries
    participants: [Participant!]!
    participant(id: ID!): Participant
    competitionRegistrations: [CompetitionRegistration!]!
    competitionRegistrationsByEvent(eventId: ID!): [CompetitionRegistration!]!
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
    updateUserProfile(organization: String, gender: Gender, dateOfBirth: DateTime): User!
    deleteEvent(id: ID!): Event!
    registerForEvent(eventId: ID!): EventRegistration!
    unregisterFromEvent(eventId: ID!): EventRegistration!
    deleteEventRegistration(id: ID!): EventRegistration!
    
    # Participant mutations
    createParticipant(
      firstName: String!
      lastName: String!
      middleName: String
      dateOfBirth: DateTime!
      gender: Gender!
      weight: Float!
      organization: String
      phone: String
      email: String
      emergencyContact: String
      medicalInfo: String
    ): Participant!
    updateParticipant(
      id: ID!
      firstName: String
      lastName: String
      middleName: String
      dateOfBirth: DateTime
      gender: Gender
      weight: Float
      organization: String
      phone: String
      email: String
      emergencyContact: String
      medicalInfo: String
    ): Participant!
    deleteParticipant(id: ID!): Participant!
    
    # Competition registration mutations
    registerForCompetition(
      participantId: ID!
      eventId: ID!
      weightCategoryId: ID!
    ): CompetitionRegistration!
    updateCompetitionRegistrationStatus(
      id: ID!
      status: RegistrationStatus!
    ): CompetitionRegistration!
    updateCompetitionRegistration(
      id: ID!
      weightCategoryId: ID
      status: RegistrationStatus
    ): CompetitionRegistration!
    unregisterFromCompetition(id: ID!): CompetitionRegistration!
    
    # Weight categories management (admin only)
    createAgeGroup(name: String!, minAge: Int!, maxAge: Int!): AgeGroup!
    createDiscipline(name: String!, displayName: String!): Discipline!
    createWeightCategory(
      externalId: String!
      weight: Int!
      isOpen: Boolean!
      label: String!
      gender: Gender!
      ageGroupId: ID!
      disciplineId: ID!
    ): WeightCategory!
  }
`;
