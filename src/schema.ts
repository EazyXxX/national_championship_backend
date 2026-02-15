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
    isSuperAdmin: Boolean
    isJudge: Boolean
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
    isOver: Boolean!
    createdAt: DateTime!
    updatedAt: DateTime!
    createdBy: User!
    registrations: [EventRegistration!]!
    competitionRegistrations: [CompetitionRegistration!]!
    mats: [Mat!]!
    brackets: [Bracket!]!
    judges: [EventJudge!]!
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
    isPaid: Boolean!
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
    isPaid: Boolean!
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
    brackets: [Bracket!]!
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

  enum FightStatus {
    SCHEDULED
    IN_PROGRESS
    PAUSED
    COMPLETED
    CANCELLED
  }

  type Judge {
    id: ID!
    userId: ID
    firstName: String!
    lastName: String!
    middleName: String
    phone: String
    email: String
    isActive: Boolean!
    createdAt: DateTime!
    updatedAt: DateTime!
    events: [EventJudge!]!
    mats: [MatJudge!]!
    fights: [Fight!]!
    user: User
  }

  type EventJudge {
    id: ID!
    event: Event!
    judge: Judge!
    createdAt: DateTime!
  }

  type Mat {
    id: ID!
    event: Event!
    name: String!
    number: Int!
    createdAt: DateTime!
    updatedAt: DateTime!
    fights: [Fight!]!
    judges: [MatJudge!]!
  }

  type MatJudge {
    id: ID!
    mat: Mat!
    judge: Judge!
    role: String
    createdAt: DateTime!
  }

  type Bracket {
    id: ID!
    event: Event!
    weightCategory: WeightCategory!
    bracketSize: Int!
    startTime: DateTime
    createdAt: DateTime!
    updatedAt: DateTime!
    fights: [Fight!]!
  }

  type Fight {
    id: ID!
    bracket: Bracket!
    mat: Mat
    judge: Judge # один судья на бой
    round: Int!
    position: Int!
    isFinal: Boolean!
    participant1: Participant
    participant2: Participant
    isBye: Boolean!
    scheduledTime: DateTime
    actualStartTime: DateTime
    actualEndTime: DateTime
    pausedAt: DateTime
    totalPausedDuration: Int
    # Очки и результаты (один судья на бой)
    participant1Score: Int!
    participant2Score: Int!
    participant1Penalty: Int
    participant2Penalty: Int
    participant1Submission: Boolean!
    participant2Submission: Boolean!
    overtimePlayed: Boolean!
    overtimeParticipant1Score: Int
    overtimeParticipant2Score: Int
    judgeDecision: Boolean!
    judgeDecisionWinner: Participant
    judgeDecisionReason: String
    winner: Participant
    status: FightStatus!
    createdAt: DateTime!
    updatedAt: DateTime!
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
    
    # Judges queries
    judges: [Judge!]!
    judge(id: ID!): Judge
    judgesByEvent(eventId: ID!): [Judge!]!
    myJudgeEvents: [Event!]! # События, на которых текущий пользователь является активным судьей
    
    # Mats queries
    matsByEvent(eventId: ID!): [Mat!]!
    myMatsByEvent(eventId: ID!): [Mat!]! # Ковры, на которые назначен текущий судья
    mat(id: ID!): Mat
    
    # Brackets queries
    bracketsByEvent(eventId: ID!): [Bracket!]!
    bracket(id: ID!): Bracket
    bracketByCategory(eventId: ID!, weightCategoryId: ID!): Bracket
    
    # Fights queries
    fightsByBracket(bracketId: ID!): [Fight!]!
    fight(id: ID!): Fight
    fightsByMat(matId: ID!): [Fight!]!
    nextFightByMat(matId: ID!): Fight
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
    endEvent(id: ID!): Event!
    updateAvatar(avatar: String!): User!
    updateIdDoc(idDoc: String!): User!
    deleteUserIdDoc: User!
    deleteUserAvatar: User!
    updateUserProfile(organization: String, gender: Gender, dateOfBirth: DateTime): User!
    deleteEvent(id: ID!): Event!
    registerForEvent(eventId: ID!): EventRegistration!
    unregisterFromEvent(eventId: ID!): EventRegistration!
    updateEventRegistration(id: ID!, isPaid: Boolean): EventRegistration!
    deleteEventRegistration(id: ID!): EventRegistration!
    
    # Participant mutations
    createParticipant(
      firstName: String!
      lastName: String!
      middleName: String!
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
      isPaid: Boolean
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
    
    # Judges management
    createJudge(
      firstName: String!
      lastName: String!
      middleName: String
      phone: String
      email: String
      userId: ID
    ): Judge!
    updateJudge(
      id: ID!
      firstName: String
      lastName: String
      middleName: String
      phone: String
      email: String
      isActive: Boolean
    ): Judge!
    deleteJudge(id: ID!): Judge!
    assignJudgeToEvent(eventId: ID!, judgeId: ID!): EventJudge!
    removeJudgeFromEvent(eventId: ID!, judgeId: ID!): EventJudge!
    
    # Mats management
    createMat(eventId: ID!, name: String!, number: Int!): Mat!
    updateMat(id: ID!, name: String, number: Int): Mat!
    deleteMat(id: ID!): Mat!
    assignJudgeToMat(matId: ID!, judgeId: ID!, role: String): MatJudge!
    removeJudgeFromMat(matId: ID!, judgeId: ID!): MatJudge!
    
    # Brackets management
    generateBracketsForEvent(eventId: ID!): [Bracket!]!
    deleteBracket(id: ID!): Bracket!
    
    # Fights management
    startFight(id: ID!): Fight!
    updateFightScores(
      fightId: ID!
      participant1Score: Int
      participant2Score: Int
      participant1Penalty: Int
      participant2Penalty: Int
      participant1Submission: Boolean
      participant2Submission: Boolean
    ): Fight!
    addFightTime(fightId: ID!, seconds: Int!): Fight!
    startOvertime(fightId: ID!): Fight!
    updateOvertimeScores(
      fightId: ID!
      overtimeParticipant1Score: Int
      overtimeParticipant2Score: Int
    ): Fight!
    submitJudgeDecision(
      fightId: ID!
      winnerId: ID!
      reason: String!
    ): Fight!
    completeFight(id: ID!): Fight!
    pauseFight(id: ID!): Fight!
    resumeFight(id: ID!): Fight!
  }
`;
