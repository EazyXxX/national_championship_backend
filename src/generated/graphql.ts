import { User as PrismaUser } from '@prisma/client';
import { GraphQLResolveInfo, GraphQLScalarType, GraphQLScalarTypeConfig } from 'graphql';
import { Context } from '../context';
export type Maybe<T> = T | null;
export type InputMaybe<T> = Maybe<T>;
export type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
export type MakeOptional<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]?: Maybe<T[SubKey]> };
export type MakeMaybe<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]: Maybe<T[SubKey]> };
export type MakeEmpty<T extends { [key: string]: unknown }, K extends keyof T> = { [_ in K]?: never };
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
export type Omit<T, K extends keyof T> = Pick<T, Exclude<keyof T, K>>;
export type RequireFields<T, K extends keyof T> = Omit<T, K> & { [P in K]-?: NonNullable<T[P]> };
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: { input: string; output: string; }
  String: { input: string; output: string; }
  Boolean: { input: boolean; output: boolean; }
  Int: { input: number; output: number; }
  Float: { input: number; output: number; }
  DateTime: { input: any; output: any; }
};

export type AgeGroup = {
  __typename?: 'AgeGroup';
  createdAt: Scalars['DateTime']['output'];
  id: Scalars['ID']['output'];
  maxAge: Scalars['Int']['output'];
  minAge: Scalars['Int']['output'];
  name: Scalars['String']['output'];
  updatedAt: Scalars['DateTime']['output'];
  weightCategories: Array<WeightCategory>;
};

export type AuthPayload = {
  __typename?: 'AuthPayload';
  token: Scalars['String']['output'];
  user: User;
};

export type Bracket = {
  __typename?: 'Bracket';
  bracketSize: Scalars['Int']['output'];
  createdAt: Scalars['DateTime']['output'];
  event: Event;
  fights: Array<Fight>;
  id: Scalars['ID']['output'];
  startTime?: Maybe<Scalars['DateTime']['output']>;
  updatedAt: Scalars['DateTime']['output'];
  weightCategory: WeightCategory;
};

export type CompetitionRegistration = {
  __typename?: 'CompetitionRegistration';
  createdAt: Scalars['DateTime']['output'];
  event: Event;
  id: Scalars['ID']['output'];
  isPaid: Scalars['Boolean']['output'];
  participant: Participant;
  registrationDate: Scalars['DateTime']['output'];
  status: RegistrationStatus;
  updatedAt: Scalars['DateTime']['output'];
  weightCategory: WeightCategory;
};

export type Discipline = {
  __typename?: 'Discipline';
  createdAt: Scalars['DateTime']['output'];
  displayName: Scalars['String']['output'];
  id: Scalars['ID']['output'];
  name: Scalars['String']['output'];
  updatedAt: Scalars['DateTime']['output'];
  weightCategories: Array<WeightCategory>;
};

export type Event = {
  __typename?: 'Event';
  brackets: Array<Bracket>;
  competitionRegistrations: Array<CompetitionRegistration>;
  createdAt: Scalars['DateTime']['output'];
  createdBy: User;
  date: Scalars['DateTime']['output'];
  description: Scalars['String']['output'];
  id: Scalars['ID']['output'];
  imageUrl?: Maybe<Scalars['String']['output']>;
  imageUrls: Array<Scalars['String']['output']>;
  images: Array<EventImage>;
  isOver: Scalars['Boolean']['output'];
  judges: Array<EventJudge>;
  location: Scalars['String']['output'];
  mats: Array<Mat>;
  registrations: Array<EventRegistration>;
  title: Scalars['String']['output'];
  updatedAt: Scalars['DateTime']['output'];
};

export type EventImage = {
  __typename?: 'EventImage';
  createdAt: Scalars['DateTime']['output'];
  event: Event;
  id: Scalars['ID']['output'];
  imageUrl: Scalars['String']['output'];
  updatedAt: Scalars['DateTime']['output'];
};

export type EventJudge = {
  __typename?: 'EventJudge';
  createdAt: Scalars['DateTime']['output'];
  event: Event;
  id: Scalars['ID']['output'];
  judge: Judge;
};

export type EventRegistration = {
  __typename?: 'EventRegistration';
  createdAt: Scalars['DateTime']['output'];
  event: Event;
  id: Scalars['ID']['output'];
  isPaid: Scalars['Boolean']['output'];
  updatedAt: Scalars['DateTime']['output'];
  user: User;
};

export type Fight = {
  __typename?: 'Fight';
  actualEndTime?: Maybe<Scalars['DateTime']['output']>;
  actualStartTime?: Maybe<Scalars['DateTime']['output']>;
  bracket: Bracket;
  createdAt: Scalars['DateTime']['output'];
  id: Scalars['ID']['output'];
  isBye: Scalars['Boolean']['output'];
  isFinal: Scalars['Boolean']['output'];
  judge?: Maybe<Judge>;
  judgeDecision: Scalars['Boolean']['output'];
  judgeDecisionReason?: Maybe<Scalars['String']['output']>;
  judgeDecisionWinner?: Maybe<Participant>;
  mat?: Maybe<Mat>;
  overtimeParticipant1Score?: Maybe<Scalars['Int']['output']>;
  overtimeParticipant2Score?: Maybe<Scalars['Int']['output']>;
  overtimePlayed: Scalars['Boolean']['output'];
  participant1?: Maybe<Participant>;
  participant1Score: Scalars['Int']['output'];
  participant1Submission: Scalars['Boolean']['output'];
  participant2?: Maybe<Participant>;
  participant2Score: Scalars['Int']['output'];
  participant2Submission: Scalars['Boolean']['output'];
  pausedAt?: Maybe<Scalars['DateTime']['output']>;
  position: Scalars['Int']['output'];
  round: Scalars['Int']['output'];
  scheduledTime?: Maybe<Scalars['DateTime']['output']>;
  status: FightStatus;
  totalPausedDuration?: Maybe<Scalars['Int']['output']>;
  updatedAt: Scalars['DateTime']['output'];
  winner?: Maybe<Participant>;
};

export enum FightStatus {
  Cancelled = 'CANCELLED',
  Completed = 'COMPLETED',
  InProgress = 'IN_PROGRESS',
  Paused = 'PAUSED',
  Scheduled = 'SCHEDULED'
}

export enum Gender {
  Female = 'FEMALE',
  Male = 'MALE'
}

export type Judge = {
  __typename?: 'Judge';
  createdAt: Scalars['DateTime']['output'];
  email?: Maybe<Scalars['String']['output']>;
  events: Array<EventJudge>;
  fights: Array<Fight>;
  firstName: Scalars['String']['output'];
  id: Scalars['ID']['output'];
  isActive: Scalars['Boolean']['output'];
  lastName: Scalars['String']['output'];
  mats: Array<MatJudge>;
  middleName?: Maybe<Scalars['String']['output']>;
  phone?: Maybe<Scalars['String']['output']>;
  updatedAt: Scalars['DateTime']['output'];
  user?: Maybe<User>;
  userId?: Maybe<Scalars['ID']['output']>;
};

export type Mat = {
  __typename?: 'Mat';
  createdAt: Scalars['DateTime']['output'];
  event: Event;
  fights: Array<Fight>;
  id: Scalars['ID']['output'];
  judges: Array<MatJudge>;
  name: Scalars['String']['output'];
  number: Scalars['Int']['output'];
  updatedAt: Scalars['DateTime']['output'];
};

export type MatJudge = {
  __typename?: 'MatJudge';
  createdAt: Scalars['DateTime']['output'];
  id: Scalars['ID']['output'];
  judge: Judge;
  mat: Mat;
  role?: Maybe<Scalars['String']['output']>;
};

export type Mutation = {
  __typename?: 'Mutation';
  assignJudgeToEvent: EventJudge;
  assignJudgeToMat: MatJudge;
  completeFight: Fight;
  createAgeGroup: AgeGroup;
  createDiscipline: Discipline;
  createEvent: Event;
  createJudge: Judge;
  createMat: Mat;
  createParticipant: Participant;
  createWeightCategory: WeightCategory;
  deleteBracket: Bracket;
  deleteEvent: Event;
  deleteEventRegistration: EventRegistration;
  deleteJudge: Judge;
  deleteMat: Mat;
  deleteParticipant: Participant;
  deleteUserAvatar: User;
  deleteUserIdDoc: User;
  endEvent: Event;
  generateBracketsForEvent: Array<Bracket>;
  pauseFight: Fight;
  registerForCompetition: CompetitionRegistration;
  registerForEvent: EventRegistration;
  removeJudgeFromEvent: EventJudge;
  removeJudgeFromMat: MatJudge;
  resumeFight: Fight;
  signin: AuthPayload;
  signup: AuthPayload;
  startFight: Fight;
  startOvertime: Fight;
  submitJudgeDecision: Fight;
  unregisterFromCompetition: CompetitionRegistration;
  unregisterFromEvent: EventRegistration;
  updateAvatar: User;
  updateCompetitionRegistration: CompetitionRegistration;
  updateCompetitionRegistrationStatus: CompetitionRegistration;
  updateEvent: Event;
  updateEventRegistration: EventRegistration;
  updateFightScores: Fight;
  updateIdDoc: User;
  updateJudge: Judge;
  updateMat: Mat;
  updateOvertimeScores: Fight;
  updateParticipant: Participant;
  updateUserProfile: User;
};


export type MutationAssignJudgeToEventArgs = {
  eventId: Scalars['ID']['input'];
  judgeId: Scalars['ID']['input'];
};


export type MutationAssignJudgeToMatArgs = {
  judgeId: Scalars['ID']['input'];
  matId: Scalars['ID']['input'];
  role?: InputMaybe<Scalars['String']['input']>;
};


export type MutationCompleteFightArgs = {
  id: Scalars['ID']['input'];
};


export type MutationCreateAgeGroupArgs = {
  maxAge: Scalars['Int']['input'];
  minAge: Scalars['Int']['input'];
  name: Scalars['String']['input'];
};


export type MutationCreateDisciplineArgs = {
  displayName: Scalars['String']['input'];
  name: Scalars['String']['input'];
};


export type MutationCreateEventArgs = {
  date: Scalars['DateTime']['input'];
  description: Scalars['String']['input'];
  imageUrl?: InputMaybe<Scalars['String']['input']>;
  imageUrls?: InputMaybe<Array<Scalars['String']['input']>>;
  location: Scalars['String']['input'];
  title: Scalars['String']['input'];
};


export type MutationCreateJudgeArgs = {
  email?: InputMaybe<Scalars['String']['input']>;
  firstName: Scalars['String']['input'];
  lastName: Scalars['String']['input'];
  middleName?: InputMaybe<Scalars['String']['input']>;
  phone?: InputMaybe<Scalars['String']['input']>;
  userId?: InputMaybe<Scalars['ID']['input']>;
};


export type MutationCreateMatArgs = {
  eventId: Scalars['ID']['input'];
  name: Scalars['String']['input'];
  number: Scalars['Int']['input'];
};


export type MutationCreateParticipantArgs = {
  dateOfBirth: Scalars['DateTime']['input'];
  email?: InputMaybe<Scalars['String']['input']>;
  emergencyContact?: InputMaybe<Scalars['String']['input']>;
  firstName: Scalars['String']['input'];
  gender: Gender;
  lastName: Scalars['String']['input'];
  medicalInfo?: InputMaybe<Scalars['String']['input']>;
  middleName: Scalars['String']['input'];
  organization?: InputMaybe<Scalars['String']['input']>;
  phone?: InputMaybe<Scalars['String']['input']>;
  weight: Scalars['Float']['input'];
};


export type MutationCreateWeightCategoryArgs = {
  ageGroupId: Scalars['ID']['input'];
  disciplineId: Scalars['ID']['input'];
  externalId: Scalars['String']['input'];
  gender: Gender;
  isOpen: Scalars['Boolean']['input'];
  label: Scalars['String']['input'];
  weight: Scalars['Int']['input'];
};


export type MutationDeleteBracketArgs = {
  id: Scalars['ID']['input'];
};


export type MutationDeleteEventArgs = {
  id: Scalars['ID']['input'];
};


export type MutationDeleteEventRegistrationArgs = {
  id: Scalars['ID']['input'];
};


export type MutationDeleteJudgeArgs = {
  id: Scalars['ID']['input'];
};


export type MutationDeleteMatArgs = {
  id: Scalars['ID']['input'];
};


export type MutationDeleteParticipantArgs = {
  id: Scalars['ID']['input'];
};


export type MutationEndEventArgs = {
  id: Scalars['ID']['input'];
};


export type MutationGenerateBracketsForEventArgs = {
  eventId: Scalars['ID']['input'];
};


export type MutationPauseFightArgs = {
  id: Scalars['ID']['input'];
};


export type MutationRegisterForCompetitionArgs = {
  eventId: Scalars['ID']['input'];
  participantId: Scalars['ID']['input'];
  weightCategoryId: Scalars['ID']['input'];
};


export type MutationRegisterForEventArgs = {
  eventId: Scalars['ID']['input'];
};


export type MutationRemoveJudgeFromEventArgs = {
  eventId: Scalars['ID']['input'];
  judgeId: Scalars['ID']['input'];
};


export type MutationRemoveJudgeFromMatArgs = {
  judgeId: Scalars['ID']['input'];
  matId: Scalars['ID']['input'];
};


export type MutationResumeFightArgs = {
  id: Scalars['ID']['input'];
};


export type MutationSigninArgs = {
  email: Scalars['String']['input'];
  password: Scalars['String']['input'];
};


export type MutationSignupArgs = {
  email: Scalars['String']['input'];
  name?: InputMaybe<Scalars['String']['input']>;
  password: Scalars['String']['input'];
};


export type MutationStartFightArgs = {
  id: Scalars['ID']['input'];
};


export type MutationStartOvertimeArgs = {
  fightId: Scalars['ID']['input'];
};


export type MutationSubmitJudgeDecisionArgs = {
  fightId: Scalars['ID']['input'];
  reason: Scalars['String']['input'];
  winnerId: Scalars['ID']['input'];
};


export type MutationUnregisterFromCompetitionArgs = {
  id: Scalars['ID']['input'];
};


export type MutationUnregisterFromEventArgs = {
  eventId: Scalars['ID']['input'];
};


export type MutationUpdateAvatarArgs = {
  avatar: Scalars['String']['input'];
};


export type MutationUpdateCompetitionRegistrationArgs = {
  id: Scalars['ID']['input'];
  isPaid?: InputMaybe<Scalars['Boolean']['input']>;
  status?: InputMaybe<RegistrationStatus>;
  weightCategoryId?: InputMaybe<Scalars['ID']['input']>;
};


export type MutationUpdateCompetitionRegistrationStatusArgs = {
  id: Scalars['ID']['input'];
  status: RegistrationStatus;
};


export type MutationUpdateEventArgs = {
  date?: InputMaybe<Scalars['DateTime']['input']>;
  description?: InputMaybe<Scalars['String']['input']>;
  id: Scalars['ID']['input'];
  imageUrl?: InputMaybe<Scalars['String']['input']>;
  imageUrls?: InputMaybe<Array<Scalars['String']['input']>>;
  location?: InputMaybe<Scalars['String']['input']>;
  title?: InputMaybe<Scalars['String']['input']>;
};


export type MutationUpdateEventRegistrationArgs = {
  id: Scalars['ID']['input'];
  isPaid?: InputMaybe<Scalars['Boolean']['input']>;
};


export type MutationUpdateFightScoresArgs = {
  fightId: Scalars['ID']['input'];
  participant1Score?: InputMaybe<Scalars['Int']['input']>;
  participant1Submission?: InputMaybe<Scalars['Boolean']['input']>;
  participant2Score?: InputMaybe<Scalars['Int']['input']>;
  participant2Submission?: InputMaybe<Scalars['Boolean']['input']>;
};


export type MutationUpdateIdDocArgs = {
  idDoc: Scalars['String']['input'];
};


export type MutationUpdateJudgeArgs = {
  email?: InputMaybe<Scalars['String']['input']>;
  firstName?: InputMaybe<Scalars['String']['input']>;
  id: Scalars['ID']['input'];
  isActive?: InputMaybe<Scalars['Boolean']['input']>;
  lastName?: InputMaybe<Scalars['String']['input']>;
  middleName?: InputMaybe<Scalars['String']['input']>;
  phone?: InputMaybe<Scalars['String']['input']>;
};


export type MutationUpdateMatArgs = {
  id: Scalars['ID']['input'];
  name?: InputMaybe<Scalars['String']['input']>;
  number?: InputMaybe<Scalars['Int']['input']>;
};


export type MutationUpdateOvertimeScoresArgs = {
  fightId: Scalars['ID']['input'];
  overtimeParticipant1Score?: InputMaybe<Scalars['Int']['input']>;
  overtimeParticipant2Score?: InputMaybe<Scalars['Int']['input']>;
};


export type MutationUpdateParticipantArgs = {
  dateOfBirth?: InputMaybe<Scalars['DateTime']['input']>;
  email?: InputMaybe<Scalars['String']['input']>;
  emergencyContact?: InputMaybe<Scalars['String']['input']>;
  firstName?: InputMaybe<Scalars['String']['input']>;
  gender?: InputMaybe<Gender>;
  id: Scalars['ID']['input'];
  lastName?: InputMaybe<Scalars['String']['input']>;
  medicalInfo?: InputMaybe<Scalars['String']['input']>;
  middleName?: InputMaybe<Scalars['String']['input']>;
  organization?: InputMaybe<Scalars['String']['input']>;
  phone?: InputMaybe<Scalars['String']['input']>;
  weight?: InputMaybe<Scalars['Float']['input']>;
};


export type MutationUpdateUserProfileArgs = {
  dateOfBirth?: InputMaybe<Scalars['DateTime']['input']>;
  gender?: InputMaybe<Gender>;
  organization?: InputMaybe<Scalars['String']['input']>;
};

export type Participant = {
  __typename?: 'Participant';
  createdAt: Scalars['DateTime']['output'];
  dateOfBirth: Scalars['DateTime']['output'];
  email?: Maybe<Scalars['String']['output']>;
  emergencyContact?: Maybe<Scalars['String']['output']>;
  firstName: Scalars['String']['output'];
  gender: Gender;
  id: Scalars['ID']['output'];
  lastName: Scalars['String']['output'];
  medicalInfo?: Maybe<Scalars['String']['output']>;
  middleName?: Maybe<Scalars['String']['output']>;
  organization?: Maybe<Scalars['String']['output']>;
  phone?: Maybe<Scalars['String']['output']>;
  registrations: Array<CompetitionRegistration>;
  updatedAt: Scalars['DateTime']['output'];
  weight: Scalars['Float']['output'];
};

export type Query = {
  __typename?: 'Query';
  ageGroups: Array<AgeGroup>;
  bracket?: Maybe<Bracket>;
  bracketByCategory?: Maybe<Bracket>;
  bracketsByEvent: Array<Bracket>;
  competitionRegistrations: Array<CompetitionRegistration>;
  competitionRegistrationsByEvent: Array<CompetitionRegistration>;
  disciplines: Array<Discipline>;
  event?: Maybe<Event>;
  eventParticipants: Array<User>;
  eventRegistrationsByEvent: Array<EventRegistration>;
  events: Array<Event>;
  fight?: Maybe<Fight>;
  fightsByBracket: Array<Fight>;
  fightsByMat: Array<Fight>;
  findWeightCategory?: Maybe<WeightCategory>;
  judge?: Maybe<Judge>;
  judges: Array<Judge>;
  judgesByEvent: Array<Judge>;
  mat?: Maybe<Mat>;
  matsByEvent: Array<Mat>;
  me?: Maybe<User>;
  myJudgeEvents: Array<Event>;
  myMatsByEvent: Array<Mat>;
  myRegistrations: Array<EventRegistration>;
  nextFightByMat?: Maybe<Fight>;
  participant?: Maybe<Participant>;
  participants: Array<Participant>;
  user?: Maybe<User>;
  weightCategories: Array<WeightCategory>;
  weightCategoriesByAgeGroup: Array<WeightCategory>;
  weightCategoriesByDiscipline: Array<WeightCategory>;
};


export type QueryBracketArgs = {
  id: Scalars['ID']['input'];
};


export type QueryBracketByCategoryArgs = {
  eventId: Scalars['ID']['input'];
  weightCategoryId: Scalars['ID']['input'];
};


export type QueryBracketsByEventArgs = {
  eventId: Scalars['ID']['input'];
};


export type QueryCompetitionRegistrationsByEventArgs = {
  eventId: Scalars['ID']['input'];
};


export type QueryEventArgs = {
  id: Scalars['ID']['input'];
};


export type QueryEventParticipantsArgs = {
  eventId: Scalars['ID']['input'];
};


export type QueryEventRegistrationsByEventArgs = {
  eventId: Scalars['ID']['input'];
};


export type QueryFightArgs = {
  id: Scalars['ID']['input'];
};


export type QueryFightsByBracketArgs = {
  bracketId: Scalars['ID']['input'];
};


export type QueryFightsByMatArgs = {
  matId: Scalars['ID']['input'];
};


export type QueryFindWeightCategoryArgs = {
  age: Scalars['Int']['input'];
  disciplineName: Scalars['String']['input'];
  gender: Gender;
  weight: Scalars['Float']['input'];
};


export type QueryJudgeArgs = {
  id: Scalars['ID']['input'];
};


export type QueryJudgesByEventArgs = {
  eventId: Scalars['ID']['input'];
};


export type QueryMatArgs = {
  id: Scalars['ID']['input'];
};


export type QueryMatsByEventArgs = {
  eventId: Scalars['ID']['input'];
};


export type QueryMyMatsByEventArgs = {
  eventId: Scalars['ID']['input'];
};


export type QueryNextFightByMatArgs = {
  matId: Scalars['ID']['input'];
};


export type QueryParticipantArgs = {
  id: Scalars['ID']['input'];
};


export type QueryUserArgs = {
  id: Scalars['ID']['input'];
};


export type QueryWeightCategoriesByAgeGroupArgs = {
  ageGroupId: Scalars['ID']['input'];
};


export type QueryWeightCategoriesByDisciplineArgs = {
  disciplineId: Scalars['ID']['input'];
};

export enum RegistrationStatus {
  Approved = 'APPROVED',
  Cancelled = 'CANCELLED',
  Pending = 'PENDING',
  Rejected = 'REJECTED'
}

export type User = {
  __typename?: 'User';
  avatar?: Maybe<Scalars['String']['output']>;
  createdAt: Scalars['DateTime']['output'];
  dateOfBirth?: Maybe<Scalars['DateTime']['output']>;
  email: Scalars['String']['output'];
  events: Array<Event>;
  gender?: Maybe<Gender>;
  id: Scalars['ID']['output'];
  idDoc?: Maybe<Scalars['String']['output']>;
  isAdmin?: Maybe<Scalars['Boolean']['output']>;
  isJudge?: Maybe<Scalars['Boolean']['output']>;
  isSuperAdmin?: Maybe<Scalars['Boolean']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  organization?: Maybe<Scalars['String']['output']>;
  registrations: Array<EventRegistration>;
  updatedAt: Scalars['DateTime']['output'];
};

export type WeightCategory = {
  __typename?: 'WeightCategory';
  ageGroup: AgeGroup;
  brackets: Array<Bracket>;
  competitionRegistrations: Array<CompetitionRegistration>;
  createdAt: Scalars['DateTime']['output'];
  discipline: Discipline;
  externalId: Scalars['String']['output'];
  gender: Gender;
  id: Scalars['ID']['output'];
  isOpen: Scalars['Boolean']['output'];
  label: Scalars['String']['output'];
  updatedAt: Scalars['DateTime']['output'];
  weight: Scalars['Int']['output'];
};

export type WithIndex<TObject> = TObject & Record<string, any>;
export type ResolversObject<TObject> = WithIndex<TObject>;

export type ResolverTypeWrapper<T> = Promise<T> | T;

export type Resolver<TResult, TParent = {}, TContext = {}, TArgs = {}> = ResolverFn<TResult, TParent, TContext, TArgs>;

export type ResolverFn<TResult, TParent, TContext, TArgs> = (
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => Promise<TResult> | TResult;

export type SubscriptionSubscribeFn<TResult, TParent, TContext, TArgs> = (
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => AsyncIterable<TResult> | Promise<AsyncIterable<TResult>>;

export type SubscriptionResolveFn<TResult, TParent, TContext, TArgs> = (
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => TResult | Promise<TResult>;

export interface SubscriptionSubscriberObject<TResult, TKey extends string, TParent, TContext, TArgs> {
  subscribe: SubscriptionSubscribeFn<{ [key in TKey]: TResult }, TParent, TContext, TArgs>;
  resolve?: SubscriptionResolveFn<TResult, { [key in TKey]: TResult }, TContext, TArgs>;
}

export interface SubscriptionResolverObject<TResult, TParent, TContext, TArgs> {
  subscribe: SubscriptionSubscribeFn<any, TParent, TContext, TArgs>;
  resolve: SubscriptionResolveFn<TResult, any, TContext, TArgs>;
}

export type SubscriptionObject<TResult, TKey extends string, TParent, TContext, TArgs> =
  | SubscriptionSubscriberObject<TResult, TKey, TParent, TContext, TArgs>
  | SubscriptionResolverObject<TResult, TParent, TContext, TArgs>;

export type SubscriptionResolver<TResult, TKey extends string, TParent = {}, TContext = {}, TArgs = {}> =
  | ((...args: any[]) => SubscriptionObject<TResult, TKey, TParent, TContext, TArgs>)
  | SubscriptionObject<TResult, TKey, TParent, TContext, TArgs>;

export type TypeResolveFn<TTypes, TParent = {}, TContext = {}> = (
  parent: TParent,
  context: TContext,
  info: GraphQLResolveInfo
) => Maybe<TTypes> | Promise<Maybe<TTypes>>;

export type IsTypeOfResolverFn<T = {}, TContext = {}> = (obj: T, context: TContext, info: GraphQLResolveInfo) => boolean | Promise<boolean>;

export type NextResolverFn<T> = () => Promise<T>;

export type DirectiveResolverFn<TResult = {}, TParent = {}, TContext = {}, TArgs = {}> = (
  next: NextResolverFn<TResult>,
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => TResult | Promise<TResult>;



/** Mapping between all available schema types and the resolvers types */
export type ResolversTypes = ResolversObject<{
  AgeGroup: ResolverTypeWrapper<Omit<AgeGroup, 'weightCategories'> & { weightCategories: Array<ResolversTypes['WeightCategory']> }>;
  AuthPayload: ResolverTypeWrapper<Omit<AuthPayload, 'user'> & { user: ResolversTypes['User'] }>;
  Boolean: ResolverTypeWrapper<Scalars['Boolean']['output']>;
  Bracket: ResolverTypeWrapper<Omit<Bracket, 'event' | 'fights' | 'weightCategory'> & { event: ResolversTypes['Event'], fights: Array<ResolversTypes['Fight']>, weightCategory: ResolversTypes['WeightCategory'] }>;
  CompetitionRegistration: ResolverTypeWrapper<Omit<CompetitionRegistration, 'event' | 'participant' | 'weightCategory'> & { event: ResolversTypes['Event'], participant: ResolversTypes['Participant'], weightCategory: ResolversTypes['WeightCategory'] }>;
  DateTime: ResolverTypeWrapper<Scalars['DateTime']['output']>;
  Discipline: ResolverTypeWrapper<Omit<Discipline, 'weightCategories'> & { weightCategories: Array<ResolversTypes['WeightCategory']> }>;
  Event: ResolverTypeWrapper<Omit<Event, 'brackets' | 'competitionRegistrations' | 'createdBy' | 'images' | 'judges' | 'mats' | 'registrations'> & { brackets: Array<ResolversTypes['Bracket']>, competitionRegistrations: Array<ResolversTypes['CompetitionRegistration']>, createdBy: ResolversTypes['User'], images: Array<ResolversTypes['EventImage']>, judges: Array<ResolversTypes['EventJudge']>, mats: Array<ResolversTypes['Mat']>, registrations: Array<ResolversTypes['EventRegistration']> }>;
  EventImage: ResolverTypeWrapper<Omit<EventImage, 'event'> & { event: ResolversTypes['Event'] }>;
  EventJudge: ResolverTypeWrapper<Omit<EventJudge, 'event' | 'judge'> & { event: ResolversTypes['Event'], judge: ResolversTypes['Judge'] }>;
  EventRegistration: ResolverTypeWrapper<Omit<EventRegistration, 'event' | 'user'> & { event: ResolversTypes['Event'], user: ResolversTypes['User'] }>;
  Fight: ResolverTypeWrapper<Omit<Fight, 'bracket' | 'judge' | 'judgeDecisionWinner' | 'mat' | 'participant1' | 'participant2' | 'winner'> & { bracket: ResolversTypes['Bracket'], judge?: Maybe<ResolversTypes['Judge']>, judgeDecisionWinner?: Maybe<ResolversTypes['Participant']>, mat?: Maybe<ResolversTypes['Mat']>, participant1?: Maybe<ResolversTypes['Participant']>, participant2?: Maybe<ResolversTypes['Participant']>, winner?: Maybe<ResolversTypes['Participant']> }>;
  FightStatus: FightStatus;
  Float: ResolverTypeWrapper<Scalars['Float']['output']>;
  Gender: Gender;
  ID: ResolverTypeWrapper<Scalars['ID']['output']>;
  Int: ResolverTypeWrapper<Scalars['Int']['output']>;
  Judge: ResolverTypeWrapper<Omit<Judge, 'events' | 'fights' | 'mats' | 'user'> & { events: Array<ResolversTypes['EventJudge']>, fights: Array<ResolversTypes['Fight']>, mats: Array<ResolversTypes['MatJudge']>, user?: Maybe<ResolversTypes['User']> }>;
  Mat: ResolverTypeWrapper<Omit<Mat, 'event' | 'fights' | 'judges'> & { event: ResolversTypes['Event'], fights: Array<ResolversTypes['Fight']>, judges: Array<ResolversTypes['MatJudge']> }>;
  MatJudge: ResolverTypeWrapper<Omit<MatJudge, 'judge' | 'mat'> & { judge: ResolversTypes['Judge'], mat: ResolversTypes['Mat'] }>;
  Mutation: ResolverTypeWrapper<{}>;
  Participant: ResolverTypeWrapper<Omit<Participant, 'registrations'> & { registrations: Array<ResolversTypes['CompetitionRegistration']> }>;
  Query: ResolverTypeWrapper<{}>;
  RegistrationStatus: RegistrationStatus;
  String: ResolverTypeWrapper<Scalars['String']['output']>;
  User: ResolverTypeWrapper<Omit<PrismaUser, "events" | "registrations">>;
  WeightCategory: ResolverTypeWrapper<Omit<WeightCategory, 'ageGroup' | 'brackets' | 'competitionRegistrations' | 'discipline'> & { ageGroup: ResolversTypes['AgeGroup'], brackets: Array<ResolversTypes['Bracket']>, competitionRegistrations: Array<ResolversTypes['CompetitionRegistration']>, discipline: ResolversTypes['Discipline'] }>;
}>;

/** Mapping between all available schema types and the resolvers parents */
export type ResolversParentTypes = ResolversObject<{
  AgeGroup: Omit<AgeGroup, 'weightCategories'> & { weightCategories: Array<ResolversParentTypes['WeightCategory']> };
  AuthPayload: Omit<AuthPayload, 'user'> & { user: ResolversParentTypes['User'] };
  Boolean: Scalars['Boolean']['output'];
  Bracket: Omit<Bracket, 'event' | 'fights' | 'weightCategory'> & { event: ResolversParentTypes['Event'], fights: Array<ResolversParentTypes['Fight']>, weightCategory: ResolversParentTypes['WeightCategory'] };
  CompetitionRegistration: Omit<CompetitionRegistration, 'event' | 'participant' | 'weightCategory'> & { event: ResolversParentTypes['Event'], participant: ResolversParentTypes['Participant'], weightCategory: ResolversParentTypes['WeightCategory'] };
  DateTime: Scalars['DateTime']['output'];
  Discipline: Omit<Discipline, 'weightCategories'> & { weightCategories: Array<ResolversParentTypes['WeightCategory']> };
  Event: Omit<Event, 'brackets' | 'competitionRegistrations' | 'createdBy' | 'images' | 'judges' | 'mats' | 'registrations'> & { brackets: Array<ResolversParentTypes['Bracket']>, competitionRegistrations: Array<ResolversParentTypes['CompetitionRegistration']>, createdBy: ResolversParentTypes['User'], images: Array<ResolversParentTypes['EventImage']>, judges: Array<ResolversParentTypes['EventJudge']>, mats: Array<ResolversParentTypes['Mat']>, registrations: Array<ResolversParentTypes['EventRegistration']> };
  EventImage: Omit<EventImage, 'event'> & { event: ResolversParentTypes['Event'] };
  EventJudge: Omit<EventJudge, 'event' | 'judge'> & { event: ResolversParentTypes['Event'], judge: ResolversParentTypes['Judge'] };
  EventRegistration: Omit<EventRegistration, 'event' | 'user'> & { event: ResolversParentTypes['Event'], user: ResolversParentTypes['User'] };
  Fight: Omit<Fight, 'bracket' | 'judge' | 'judgeDecisionWinner' | 'mat' | 'participant1' | 'participant2' | 'winner'> & { bracket: ResolversParentTypes['Bracket'], judge?: Maybe<ResolversParentTypes['Judge']>, judgeDecisionWinner?: Maybe<ResolversParentTypes['Participant']>, mat?: Maybe<ResolversParentTypes['Mat']>, participant1?: Maybe<ResolversParentTypes['Participant']>, participant2?: Maybe<ResolversParentTypes['Participant']>, winner?: Maybe<ResolversParentTypes['Participant']> };
  Float: Scalars['Float']['output'];
  ID: Scalars['ID']['output'];
  Int: Scalars['Int']['output'];
  Judge: Omit<Judge, 'events' | 'fights' | 'mats' | 'user'> & { events: Array<ResolversParentTypes['EventJudge']>, fights: Array<ResolversParentTypes['Fight']>, mats: Array<ResolversParentTypes['MatJudge']>, user?: Maybe<ResolversParentTypes['User']> };
  Mat: Omit<Mat, 'event' | 'fights' | 'judges'> & { event: ResolversParentTypes['Event'], fights: Array<ResolversParentTypes['Fight']>, judges: Array<ResolversParentTypes['MatJudge']> };
  MatJudge: Omit<MatJudge, 'judge' | 'mat'> & { judge: ResolversParentTypes['Judge'], mat: ResolversParentTypes['Mat'] };
  Mutation: {};
  Participant: Omit<Participant, 'registrations'> & { registrations: Array<ResolversParentTypes['CompetitionRegistration']> };
  Query: {};
  String: Scalars['String']['output'];
  User: Omit<PrismaUser, "events" | "registrations">;
  WeightCategory: Omit<WeightCategory, 'ageGroup' | 'brackets' | 'competitionRegistrations' | 'discipline'> & { ageGroup: ResolversParentTypes['AgeGroup'], brackets: Array<ResolversParentTypes['Bracket']>, competitionRegistrations: Array<ResolversParentTypes['CompetitionRegistration']>, discipline: ResolversParentTypes['Discipline'] };
}>;

export type AgeGroupResolvers<ContextType = Context, ParentType extends ResolversParentTypes['AgeGroup'] = ResolversParentTypes['AgeGroup']> = ResolversObject<{
  createdAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  maxAge?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  minAge?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  updatedAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  weightCategories?: Resolver<Array<ResolversTypes['WeightCategory']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
}>;

export type AuthPayloadResolvers<ContextType = Context, ParentType extends ResolversParentTypes['AuthPayload'] = ResolversParentTypes['AuthPayload']> = ResolversObject<{
  token?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  user?: Resolver<ResolversTypes['User'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
}>;

export type BracketResolvers<ContextType = Context, ParentType extends ResolversParentTypes['Bracket'] = ResolversParentTypes['Bracket']> = ResolversObject<{
  bracketSize?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  createdAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  event?: Resolver<ResolversTypes['Event'], ParentType, ContextType>;
  fights?: Resolver<Array<ResolversTypes['Fight']>, ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  startTime?: Resolver<Maybe<ResolversTypes['DateTime']>, ParentType, ContextType>;
  updatedAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  weightCategory?: Resolver<ResolversTypes['WeightCategory'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
}>;

export type CompetitionRegistrationResolvers<ContextType = Context, ParentType extends ResolversParentTypes['CompetitionRegistration'] = ResolversParentTypes['CompetitionRegistration']> = ResolversObject<{
  createdAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  event?: Resolver<ResolversTypes['Event'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  isPaid?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  participant?: Resolver<ResolversTypes['Participant'], ParentType, ContextType>;
  registrationDate?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  status?: Resolver<ResolversTypes['RegistrationStatus'], ParentType, ContextType>;
  updatedAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  weightCategory?: Resolver<ResolversTypes['WeightCategory'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
}>;

export interface DateTimeScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['DateTime'], any> {
  name: 'DateTime';
}

export type DisciplineResolvers<ContextType = Context, ParentType extends ResolversParentTypes['Discipline'] = ResolversParentTypes['Discipline']> = ResolversObject<{
  createdAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  displayName?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  updatedAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  weightCategories?: Resolver<Array<ResolversTypes['WeightCategory']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
}>;

export type EventResolvers<ContextType = Context, ParentType extends ResolversParentTypes['Event'] = ResolversParentTypes['Event']> = ResolversObject<{
  brackets?: Resolver<Array<ResolversTypes['Bracket']>, ParentType, ContextType>;
  competitionRegistrations?: Resolver<Array<ResolversTypes['CompetitionRegistration']>, ParentType, ContextType>;
  createdAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  createdBy?: Resolver<ResolversTypes['User'], ParentType, ContextType>;
  date?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  description?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  imageUrl?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  imageUrls?: Resolver<Array<ResolversTypes['String']>, ParentType, ContextType>;
  images?: Resolver<Array<ResolversTypes['EventImage']>, ParentType, ContextType>;
  isOver?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  judges?: Resolver<Array<ResolversTypes['EventJudge']>, ParentType, ContextType>;
  location?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  mats?: Resolver<Array<ResolversTypes['Mat']>, ParentType, ContextType>;
  registrations?: Resolver<Array<ResolversTypes['EventRegistration']>, ParentType, ContextType>;
  title?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  updatedAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
}>;

export type EventImageResolvers<ContextType = Context, ParentType extends ResolversParentTypes['EventImage'] = ResolversParentTypes['EventImage']> = ResolversObject<{
  createdAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  event?: Resolver<ResolversTypes['Event'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  imageUrl?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  updatedAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
}>;

export type EventJudgeResolvers<ContextType = Context, ParentType extends ResolversParentTypes['EventJudge'] = ResolversParentTypes['EventJudge']> = ResolversObject<{
  createdAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  event?: Resolver<ResolversTypes['Event'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  judge?: Resolver<ResolversTypes['Judge'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
}>;

export type EventRegistrationResolvers<ContextType = Context, ParentType extends ResolversParentTypes['EventRegistration'] = ResolversParentTypes['EventRegistration']> = ResolversObject<{
  createdAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  event?: Resolver<ResolversTypes['Event'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  isPaid?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  updatedAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  user?: Resolver<ResolversTypes['User'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
}>;

export type FightResolvers<ContextType = Context, ParentType extends ResolversParentTypes['Fight'] = ResolversParentTypes['Fight']> = ResolversObject<{
  actualEndTime?: Resolver<Maybe<ResolversTypes['DateTime']>, ParentType, ContextType>;
  actualStartTime?: Resolver<Maybe<ResolversTypes['DateTime']>, ParentType, ContextType>;
  bracket?: Resolver<ResolversTypes['Bracket'], ParentType, ContextType>;
  createdAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  isBye?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  isFinal?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  judge?: Resolver<Maybe<ResolversTypes['Judge']>, ParentType, ContextType>;
  judgeDecision?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  judgeDecisionReason?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  judgeDecisionWinner?: Resolver<Maybe<ResolversTypes['Participant']>, ParentType, ContextType>;
  mat?: Resolver<Maybe<ResolversTypes['Mat']>, ParentType, ContextType>;
  overtimeParticipant1Score?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  overtimeParticipant2Score?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  overtimePlayed?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  participant1?: Resolver<Maybe<ResolversTypes['Participant']>, ParentType, ContextType>;
  participant1Score?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  participant1Submission?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  participant2?: Resolver<Maybe<ResolversTypes['Participant']>, ParentType, ContextType>;
  participant2Score?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  participant2Submission?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  pausedAt?: Resolver<Maybe<ResolversTypes['DateTime']>, ParentType, ContextType>;
  position?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  round?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  scheduledTime?: Resolver<Maybe<ResolversTypes['DateTime']>, ParentType, ContextType>;
  status?: Resolver<ResolversTypes['FightStatus'], ParentType, ContextType>;
  totalPausedDuration?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  updatedAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  winner?: Resolver<Maybe<ResolversTypes['Participant']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
}>;

export type JudgeResolvers<ContextType = Context, ParentType extends ResolversParentTypes['Judge'] = ResolversParentTypes['Judge']> = ResolversObject<{
  createdAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  email?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  events?: Resolver<Array<ResolversTypes['EventJudge']>, ParentType, ContextType>;
  fights?: Resolver<Array<ResolversTypes['Fight']>, ParentType, ContextType>;
  firstName?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  isActive?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  lastName?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  mats?: Resolver<Array<ResolversTypes['MatJudge']>, ParentType, ContextType>;
  middleName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  phone?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  user?: Resolver<Maybe<ResolversTypes['User']>, ParentType, ContextType>;
  userId?: Resolver<Maybe<ResolversTypes['ID']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
}>;

export type MatResolvers<ContextType = Context, ParentType extends ResolversParentTypes['Mat'] = ResolversParentTypes['Mat']> = ResolversObject<{
  createdAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  event?: Resolver<ResolversTypes['Event'], ParentType, ContextType>;
  fights?: Resolver<Array<ResolversTypes['Fight']>, ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  judges?: Resolver<Array<ResolversTypes['MatJudge']>, ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  number?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  updatedAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
}>;

export type MatJudgeResolvers<ContextType = Context, ParentType extends ResolversParentTypes['MatJudge'] = ResolversParentTypes['MatJudge']> = ResolversObject<{
  createdAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  judge?: Resolver<ResolversTypes['Judge'], ParentType, ContextType>;
  mat?: Resolver<ResolversTypes['Mat'], ParentType, ContextType>;
  role?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
}>;

export type MutationResolvers<ContextType = Context, ParentType extends ResolversParentTypes['Mutation'] = ResolversParentTypes['Mutation']> = ResolversObject<{
  assignJudgeToEvent?: Resolver<ResolversTypes['EventJudge'], ParentType, ContextType, RequireFields<MutationAssignJudgeToEventArgs, 'eventId' | 'judgeId'>>;
  assignJudgeToMat?: Resolver<ResolversTypes['MatJudge'], ParentType, ContextType, RequireFields<MutationAssignJudgeToMatArgs, 'judgeId' | 'matId'>>;
  completeFight?: Resolver<ResolversTypes['Fight'], ParentType, ContextType, RequireFields<MutationCompleteFightArgs, 'id'>>;
  createAgeGroup?: Resolver<ResolversTypes['AgeGroup'], ParentType, ContextType, RequireFields<MutationCreateAgeGroupArgs, 'maxAge' | 'minAge' | 'name'>>;
  createDiscipline?: Resolver<ResolversTypes['Discipline'], ParentType, ContextType, RequireFields<MutationCreateDisciplineArgs, 'displayName' | 'name'>>;
  createEvent?: Resolver<ResolversTypes['Event'], ParentType, ContextType, RequireFields<MutationCreateEventArgs, 'date' | 'description' | 'location' | 'title'>>;
  createJudge?: Resolver<ResolversTypes['Judge'], ParentType, ContextType, RequireFields<MutationCreateJudgeArgs, 'firstName' | 'lastName'>>;
  createMat?: Resolver<ResolversTypes['Mat'], ParentType, ContextType, RequireFields<MutationCreateMatArgs, 'eventId' | 'name' | 'number'>>;
  createParticipant?: Resolver<ResolversTypes['Participant'], ParentType, ContextType, RequireFields<MutationCreateParticipantArgs, 'dateOfBirth' | 'firstName' | 'gender' | 'lastName' | 'middleName' | 'weight'>>;
  createWeightCategory?: Resolver<ResolversTypes['WeightCategory'], ParentType, ContextType, RequireFields<MutationCreateWeightCategoryArgs, 'ageGroupId' | 'disciplineId' | 'externalId' | 'gender' | 'isOpen' | 'label' | 'weight'>>;
  deleteBracket?: Resolver<ResolversTypes['Bracket'], ParentType, ContextType, RequireFields<MutationDeleteBracketArgs, 'id'>>;
  deleteEvent?: Resolver<ResolversTypes['Event'], ParentType, ContextType, RequireFields<MutationDeleteEventArgs, 'id'>>;
  deleteEventRegistration?: Resolver<ResolversTypes['EventRegistration'], ParentType, ContextType, RequireFields<MutationDeleteEventRegistrationArgs, 'id'>>;
  deleteJudge?: Resolver<ResolversTypes['Judge'], ParentType, ContextType, RequireFields<MutationDeleteJudgeArgs, 'id'>>;
  deleteMat?: Resolver<ResolversTypes['Mat'], ParentType, ContextType, RequireFields<MutationDeleteMatArgs, 'id'>>;
  deleteParticipant?: Resolver<ResolversTypes['Participant'], ParentType, ContextType, RequireFields<MutationDeleteParticipantArgs, 'id'>>;
  deleteUserAvatar?: Resolver<ResolversTypes['User'], ParentType, ContextType>;
  deleteUserIdDoc?: Resolver<ResolversTypes['User'], ParentType, ContextType>;
  endEvent?: Resolver<ResolversTypes['Event'], ParentType, ContextType, RequireFields<MutationEndEventArgs, 'id'>>;
  generateBracketsForEvent?: Resolver<Array<ResolversTypes['Bracket']>, ParentType, ContextType, RequireFields<MutationGenerateBracketsForEventArgs, 'eventId'>>;
  pauseFight?: Resolver<ResolversTypes['Fight'], ParentType, ContextType, RequireFields<MutationPauseFightArgs, 'id'>>;
  registerForCompetition?: Resolver<ResolversTypes['CompetitionRegistration'], ParentType, ContextType, RequireFields<MutationRegisterForCompetitionArgs, 'eventId' | 'participantId' | 'weightCategoryId'>>;
  registerForEvent?: Resolver<ResolversTypes['EventRegistration'], ParentType, ContextType, RequireFields<MutationRegisterForEventArgs, 'eventId'>>;
  removeJudgeFromEvent?: Resolver<ResolversTypes['EventJudge'], ParentType, ContextType, RequireFields<MutationRemoveJudgeFromEventArgs, 'eventId' | 'judgeId'>>;
  removeJudgeFromMat?: Resolver<ResolversTypes['MatJudge'], ParentType, ContextType, RequireFields<MutationRemoveJudgeFromMatArgs, 'judgeId' | 'matId'>>;
  resumeFight?: Resolver<ResolversTypes['Fight'], ParentType, ContextType, RequireFields<MutationResumeFightArgs, 'id'>>;
  signin?: Resolver<ResolversTypes['AuthPayload'], ParentType, ContextType, RequireFields<MutationSigninArgs, 'email' | 'password'>>;
  signup?: Resolver<ResolversTypes['AuthPayload'], ParentType, ContextType, RequireFields<MutationSignupArgs, 'email' | 'password'>>;
  startFight?: Resolver<ResolversTypes['Fight'], ParentType, ContextType, RequireFields<MutationStartFightArgs, 'id'>>;
  startOvertime?: Resolver<ResolversTypes['Fight'], ParentType, ContextType, RequireFields<MutationStartOvertimeArgs, 'fightId'>>;
  submitJudgeDecision?: Resolver<ResolversTypes['Fight'], ParentType, ContextType, RequireFields<MutationSubmitJudgeDecisionArgs, 'fightId' | 'reason' | 'winnerId'>>;
  unregisterFromCompetition?: Resolver<ResolversTypes['CompetitionRegistration'], ParentType, ContextType, RequireFields<MutationUnregisterFromCompetitionArgs, 'id'>>;
  unregisterFromEvent?: Resolver<ResolversTypes['EventRegistration'], ParentType, ContextType, RequireFields<MutationUnregisterFromEventArgs, 'eventId'>>;
  updateAvatar?: Resolver<ResolversTypes['User'], ParentType, ContextType, RequireFields<MutationUpdateAvatarArgs, 'avatar'>>;
  updateCompetitionRegistration?: Resolver<ResolversTypes['CompetitionRegistration'], ParentType, ContextType, RequireFields<MutationUpdateCompetitionRegistrationArgs, 'id'>>;
  updateCompetitionRegistrationStatus?: Resolver<ResolversTypes['CompetitionRegistration'], ParentType, ContextType, RequireFields<MutationUpdateCompetitionRegistrationStatusArgs, 'id' | 'status'>>;
  updateEvent?: Resolver<ResolversTypes['Event'], ParentType, ContextType, RequireFields<MutationUpdateEventArgs, 'id'>>;
  updateEventRegistration?: Resolver<ResolversTypes['EventRegistration'], ParentType, ContextType, RequireFields<MutationUpdateEventRegistrationArgs, 'id'>>;
  updateFightScores?: Resolver<ResolversTypes['Fight'], ParentType, ContextType, RequireFields<MutationUpdateFightScoresArgs, 'fightId'>>;
  updateIdDoc?: Resolver<ResolversTypes['User'], ParentType, ContextType, RequireFields<MutationUpdateIdDocArgs, 'idDoc'>>;
  updateJudge?: Resolver<ResolversTypes['Judge'], ParentType, ContextType, RequireFields<MutationUpdateJudgeArgs, 'id'>>;
  updateMat?: Resolver<ResolversTypes['Mat'], ParentType, ContextType, RequireFields<MutationUpdateMatArgs, 'id'>>;
  updateOvertimeScores?: Resolver<ResolversTypes['Fight'], ParentType, ContextType, RequireFields<MutationUpdateOvertimeScoresArgs, 'fightId'>>;
  updateParticipant?: Resolver<ResolversTypes['Participant'], ParentType, ContextType, RequireFields<MutationUpdateParticipantArgs, 'id'>>;
  updateUserProfile?: Resolver<ResolversTypes['User'], ParentType, ContextType, Partial<MutationUpdateUserProfileArgs>>;
}>;

export type ParticipantResolvers<ContextType = Context, ParentType extends ResolversParentTypes['Participant'] = ResolversParentTypes['Participant']> = ResolversObject<{
  createdAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  dateOfBirth?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  email?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  emergencyContact?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  firstName?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  gender?: Resolver<ResolversTypes['Gender'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  lastName?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  medicalInfo?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  middleName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  organization?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  phone?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  registrations?: Resolver<Array<ResolversTypes['CompetitionRegistration']>, ParentType, ContextType>;
  updatedAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  weight?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
}>;

export type QueryResolvers<ContextType = Context, ParentType extends ResolversParentTypes['Query'] = ResolversParentTypes['Query']> = ResolversObject<{
  ageGroups?: Resolver<Array<ResolversTypes['AgeGroup']>, ParentType, ContextType>;
  bracket?: Resolver<Maybe<ResolversTypes['Bracket']>, ParentType, ContextType, RequireFields<QueryBracketArgs, 'id'>>;
  bracketByCategory?: Resolver<Maybe<ResolversTypes['Bracket']>, ParentType, ContextType, RequireFields<QueryBracketByCategoryArgs, 'eventId' | 'weightCategoryId'>>;
  bracketsByEvent?: Resolver<Array<ResolversTypes['Bracket']>, ParentType, ContextType, RequireFields<QueryBracketsByEventArgs, 'eventId'>>;
  competitionRegistrations?: Resolver<Array<ResolversTypes['CompetitionRegistration']>, ParentType, ContextType>;
  competitionRegistrationsByEvent?: Resolver<Array<ResolversTypes['CompetitionRegistration']>, ParentType, ContextType, RequireFields<QueryCompetitionRegistrationsByEventArgs, 'eventId'>>;
  disciplines?: Resolver<Array<ResolversTypes['Discipline']>, ParentType, ContextType>;
  event?: Resolver<Maybe<ResolversTypes['Event']>, ParentType, ContextType, RequireFields<QueryEventArgs, 'id'>>;
  eventParticipants?: Resolver<Array<ResolversTypes['User']>, ParentType, ContextType, RequireFields<QueryEventParticipantsArgs, 'eventId'>>;
  eventRegistrationsByEvent?: Resolver<Array<ResolversTypes['EventRegistration']>, ParentType, ContextType, RequireFields<QueryEventRegistrationsByEventArgs, 'eventId'>>;
  events?: Resolver<Array<ResolversTypes['Event']>, ParentType, ContextType>;
  fight?: Resolver<Maybe<ResolversTypes['Fight']>, ParentType, ContextType, RequireFields<QueryFightArgs, 'id'>>;
  fightsByBracket?: Resolver<Array<ResolversTypes['Fight']>, ParentType, ContextType, RequireFields<QueryFightsByBracketArgs, 'bracketId'>>;
  fightsByMat?: Resolver<Array<ResolversTypes['Fight']>, ParentType, ContextType, RequireFields<QueryFightsByMatArgs, 'matId'>>;
  findWeightCategory?: Resolver<Maybe<ResolversTypes['WeightCategory']>, ParentType, ContextType, RequireFields<QueryFindWeightCategoryArgs, 'age' | 'disciplineName' | 'gender' | 'weight'>>;
  judge?: Resolver<Maybe<ResolversTypes['Judge']>, ParentType, ContextType, RequireFields<QueryJudgeArgs, 'id'>>;
  judges?: Resolver<Array<ResolversTypes['Judge']>, ParentType, ContextType>;
  judgesByEvent?: Resolver<Array<ResolversTypes['Judge']>, ParentType, ContextType, RequireFields<QueryJudgesByEventArgs, 'eventId'>>;
  mat?: Resolver<Maybe<ResolversTypes['Mat']>, ParentType, ContextType, RequireFields<QueryMatArgs, 'id'>>;
  matsByEvent?: Resolver<Array<ResolversTypes['Mat']>, ParentType, ContextType, RequireFields<QueryMatsByEventArgs, 'eventId'>>;
  me?: Resolver<Maybe<ResolversTypes['User']>, ParentType, ContextType>;
  myJudgeEvents?: Resolver<Array<ResolversTypes['Event']>, ParentType, ContextType>;
  myMatsByEvent?: Resolver<Array<ResolversTypes['Mat']>, ParentType, ContextType, RequireFields<QueryMyMatsByEventArgs, 'eventId'>>;
  myRegistrations?: Resolver<Array<ResolversTypes['EventRegistration']>, ParentType, ContextType>;
  nextFightByMat?: Resolver<Maybe<ResolversTypes['Fight']>, ParentType, ContextType, RequireFields<QueryNextFightByMatArgs, 'matId'>>;
  participant?: Resolver<Maybe<ResolversTypes['Participant']>, ParentType, ContextType, RequireFields<QueryParticipantArgs, 'id'>>;
  participants?: Resolver<Array<ResolversTypes['Participant']>, ParentType, ContextType>;
  user?: Resolver<Maybe<ResolversTypes['User']>, ParentType, ContextType, RequireFields<QueryUserArgs, 'id'>>;
  weightCategories?: Resolver<Array<ResolversTypes['WeightCategory']>, ParentType, ContextType>;
  weightCategoriesByAgeGroup?: Resolver<Array<ResolversTypes['WeightCategory']>, ParentType, ContextType, RequireFields<QueryWeightCategoriesByAgeGroupArgs, 'ageGroupId'>>;
  weightCategoriesByDiscipline?: Resolver<Array<ResolversTypes['WeightCategory']>, ParentType, ContextType, RequireFields<QueryWeightCategoriesByDisciplineArgs, 'disciplineId'>>;
}>;

export type UserResolvers<ContextType = Context, ParentType extends ResolversParentTypes['User'] = ResolversParentTypes['User']> = ResolversObject<{
  avatar?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  dateOfBirth?: Resolver<Maybe<ResolversTypes['DateTime']>, ParentType, ContextType>;
  email?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  events?: Resolver<Array<ResolversTypes['Event']>, ParentType, ContextType>;
  gender?: Resolver<Maybe<ResolversTypes['Gender']>, ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  idDoc?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  isAdmin?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  isJudge?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  isSuperAdmin?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  organization?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  registrations?: Resolver<Array<ResolversTypes['EventRegistration']>, ParentType, ContextType>;
  updatedAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
}>;

export type WeightCategoryResolvers<ContextType = Context, ParentType extends ResolversParentTypes['WeightCategory'] = ResolversParentTypes['WeightCategory']> = ResolversObject<{
  ageGroup?: Resolver<ResolversTypes['AgeGroup'], ParentType, ContextType>;
  brackets?: Resolver<Array<ResolversTypes['Bracket']>, ParentType, ContextType>;
  competitionRegistrations?: Resolver<Array<ResolversTypes['CompetitionRegistration']>, ParentType, ContextType>;
  createdAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  discipline?: Resolver<ResolversTypes['Discipline'], ParentType, ContextType>;
  externalId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  gender?: Resolver<ResolversTypes['Gender'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  isOpen?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  label?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  updatedAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  weight?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
}>;

export type Resolvers<ContextType = Context> = ResolversObject<{
  AgeGroup?: AgeGroupResolvers<ContextType>;
  AuthPayload?: AuthPayloadResolvers<ContextType>;
  Bracket?: BracketResolvers<ContextType>;
  CompetitionRegistration?: CompetitionRegistrationResolvers<ContextType>;
  DateTime?: GraphQLScalarType;
  Discipline?: DisciplineResolvers<ContextType>;
  Event?: EventResolvers<ContextType>;
  EventImage?: EventImageResolvers<ContextType>;
  EventJudge?: EventJudgeResolvers<ContextType>;
  EventRegistration?: EventRegistrationResolvers<ContextType>;
  Fight?: FightResolvers<ContextType>;
  Judge?: JudgeResolvers<ContextType>;
  Mat?: MatResolvers<ContextType>;
  MatJudge?: MatJudgeResolvers<ContextType>;
  Mutation?: MutationResolvers<ContextType>;
  Participant?: ParticipantResolvers<ContextType>;
  Query?: QueryResolvers<ContextType>;
  User?: UserResolvers<ContextType>;
  WeightCategory?: WeightCategoryResolvers<ContextType>;
}>;

