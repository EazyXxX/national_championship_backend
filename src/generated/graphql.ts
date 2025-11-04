import { GraphQLResolveInfo, GraphQLScalarType, GraphQLScalarTypeConfig } from 'graphql';
import { User as PrismaUser } from '@prisma/client';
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

export type CompetitionRegistration = {
  __typename?: 'CompetitionRegistration';
  createdAt: Scalars['DateTime']['output'];
  event: Event;
  id: Scalars['ID']['output'];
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
  competitionRegistrations: Array<CompetitionRegistration>;
  createdAt: Scalars['DateTime']['output'];
  createdBy: User;
  date: Scalars['DateTime']['output'];
  description: Scalars['String']['output'];
  id: Scalars['ID']['output'];
  imageUrl?: Maybe<Scalars['String']['output']>;
  imageUrls: Array<Scalars['String']['output']>;
  images: Array<EventImage>;
  location: Scalars['String']['output'];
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

export type EventRegistration = {
  __typename?: 'EventRegistration';
  createdAt: Scalars['DateTime']['output'];
  event: Event;
  id: Scalars['ID']['output'];
  updatedAt: Scalars['DateTime']['output'];
  user: User;
};

export enum Gender {
  Female = 'FEMALE',
  Male = 'MALE'
}

export type Mutation = {
  __typename?: 'Mutation';
  createAgeGroup: AgeGroup;
  createDiscipline: Discipline;
  createEvent: Event;
  createParticipant: Participant;
  createWeightCategory: WeightCategory;
  deleteEvent: Event;
  deleteParticipant: Participant;
  deleteUserAvatar: User;
  deleteUserIdDoc: User;
  registerForCompetition: CompetitionRegistration;
  registerForEvent: EventRegistration;
  signin: AuthPayload;
  signup: AuthPayload;
  unregisterFromCompetition: CompetitionRegistration;
  unregisterFromEvent: EventRegistration;
  updateAvatar: User;
  updateCompetitionRegistrationStatus: CompetitionRegistration;
  updateEvent: Event;
  updateIdDoc: User;
  updateParticipant: Participant;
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


export type MutationCreateParticipantArgs = {
  dateOfBirth: Scalars['DateTime']['input'];
  email?: InputMaybe<Scalars['String']['input']>;
  emergencyContact?: InputMaybe<Scalars['String']['input']>;
  firstName: Scalars['String']['input'];
  gender: Gender;
  lastName: Scalars['String']['input'];
  medicalInfo?: InputMaybe<Scalars['String']['input']>;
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


export type MutationDeleteEventArgs = {
  id: Scalars['ID']['input'];
};


export type MutationDeleteParticipantArgs = {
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


export type MutationSigninArgs = {
  email: Scalars['String']['input'];
  password: Scalars['String']['input'];
};


export type MutationSignupArgs = {
  email: Scalars['String']['input'];
  name?: InputMaybe<Scalars['String']['input']>;
  password: Scalars['String']['input'];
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


export type MutationUpdateIdDocArgs = {
  idDoc: Scalars['String']['input'];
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
  phone?: InputMaybe<Scalars['String']['input']>;
  weight?: InputMaybe<Scalars['Float']['input']>;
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
  phone?: Maybe<Scalars['String']['output']>;
  registrations: Array<CompetitionRegistration>;
  updatedAt: Scalars['DateTime']['output'];
  weight: Scalars['Float']['output'];
};

export type Query = {
  __typename?: 'Query';
  ageGroups: Array<AgeGroup>;
  competitionRegistrations: Array<CompetitionRegistration>;
  competitionRegistrationsByEvent: Array<CompetitionRegistration>;
  disciplines: Array<Discipline>;
  event?: Maybe<Event>;
  eventParticipants: Array<User>;
  events: Array<Event>;
  findWeightCategory?: Maybe<WeightCategory>;
  me?: Maybe<User>;
  myRegistrations: Array<EventRegistration>;
  participant?: Maybe<Participant>;
  participants: Array<Participant>;
  user?: Maybe<User>;
  weightCategories: Array<WeightCategory>;
  weightCategoriesByAgeGroup: Array<WeightCategory>;
  weightCategoriesByDiscipline: Array<WeightCategory>;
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


export type QueryFindWeightCategoryArgs = {
  age: Scalars['Int']['input'];
  disciplineId: Scalars['ID']['input'];
  gender: Gender;
  weight: Scalars['Float']['input'];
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
  email: Scalars['String']['output'];
  events: Array<Event>;
  id: Scalars['ID']['output'];
  idDoc?: Maybe<Scalars['String']['output']>;
  isAdmin?: Maybe<Scalars['Boolean']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  registrations: Array<EventRegistration>;
  updatedAt: Scalars['DateTime']['output'];
};

export type WeightCategory = {
  __typename?: 'WeightCategory';
  ageGroup: AgeGroup;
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



export type ResolverTypeWrapper<T> = Promise<T> | T;


export type ResolverWithResolve<TResult, TParent, TContext, TArgs> = {
  resolve: ResolverFn<TResult, TParent, TContext, TArgs>;
};
export type Resolver<TResult, TParent = {}, TContext = {}, TArgs = {}> = ResolverFn<TResult, TParent, TContext, TArgs> | ResolverWithResolve<TResult, TParent, TContext, TArgs>;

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
export type ResolversTypes = {
  AgeGroup: ResolverTypeWrapper<Omit<AgeGroup, 'weightCategories'> & { weightCategories: Array<ResolversTypes['WeightCategory']> }>;
  AuthPayload: ResolverTypeWrapper<Omit<AuthPayload, 'user'> & { user: ResolversTypes['User'] }>;
  Boolean: ResolverTypeWrapper<Scalars['Boolean']['output']>;
  CompetitionRegistration: ResolverTypeWrapper<Omit<CompetitionRegistration, 'event' | 'participant' | 'weightCategory'> & { event: ResolversTypes['Event'], participant: ResolversTypes['Participant'], weightCategory: ResolversTypes['WeightCategory'] }>;
  DateTime: ResolverTypeWrapper<Scalars['DateTime']['output']>;
  Discipline: ResolverTypeWrapper<Omit<Discipline, 'weightCategories'> & { weightCategories: Array<ResolversTypes['WeightCategory']> }>;
  Event: ResolverTypeWrapper<Omit<Event, 'competitionRegistrations' | 'createdBy' | 'images' | 'registrations'> & { competitionRegistrations: Array<ResolversTypes['CompetitionRegistration']>, createdBy: ResolversTypes['User'], images: Array<ResolversTypes['EventImage']>, registrations: Array<ResolversTypes['EventRegistration']> }>;
  EventImage: ResolverTypeWrapper<Omit<EventImage, 'event'> & { event: ResolversTypes['Event'] }>;
  EventRegistration: ResolverTypeWrapper<Omit<EventRegistration, 'event' | 'user'> & { event: ResolversTypes['Event'], user: ResolversTypes['User'] }>;
  Float: ResolverTypeWrapper<Scalars['Float']['output']>;
  Gender: Gender;
  ID: ResolverTypeWrapper<Scalars['ID']['output']>;
  Int: ResolverTypeWrapper<Scalars['Int']['output']>;
  Mutation: ResolverTypeWrapper<{}>;
  Participant: ResolverTypeWrapper<Omit<Participant, 'registrations'> & { registrations: Array<ResolversTypes['CompetitionRegistration']> }>;
  Query: ResolverTypeWrapper<{}>;
  RegistrationStatus: RegistrationStatus;
  String: ResolverTypeWrapper<Scalars['String']['output']>;
  User: ResolverTypeWrapper<PrismaUser>;
  WeightCategory: ResolverTypeWrapper<Omit<WeightCategory, 'ageGroup' | 'competitionRegistrations' | 'discipline'> & { ageGroup: ResolversTypes['AgeGroup'], competitionRegistrations: Array<ResolversTypes['CompetitionRegistration']>, discipline: ResolversTypes['Discipline'] }>;
};

/** Mapping between all available schema types and the resolvers parents */
export type ResolversParentTypes = {
  AgeGroup: Omit<AgeGroup, 'weightCategories'> & { weightCategories: Array<ResolversParentTypes['WeightCategory']> };
  AuthPayload: Omit<AuthPayload, 'user'> & { user: ResolversParentTypes['User'] };
  Boolean: Scalars['Boolean']['output'];
  CompetitionRegistration: Omit<CompetitionRegistration, 'event' | 'participant' | 'weightCategory'> & { event: ResolversParentTypes['Event'], participant: ResolversParentTypes['Participant'], weightCategory: ResolversParentTypes['WeightCategory'] };
  DateTime: Scalars['DateTime']['output'];
  Discipline: Omit<Discipline, 'weightCategories'> & { weightCategories: Array<ResolversParentTypes['WeightCategory']> };
  Event: Omit<Event, 'competitionRegistrations' | 'createdBy' | 'images' | 'registrations'> & { competitionRegistrations: Array<ResolversParentTypes['CompetitionRegistration']>, createdBy: ResolversParentTypes['User'], images: Array<ResolversParentTypes['EventImage']>, registrations: Array<ResolversParentTypes['EventRegistration']> };
  EventImage: Omit<EventImage, 'event'> & { event: ResolversParentTypes['Event'] };
  EventRegistration: Omit<EventRegistration, 'event' | 'user'> & { event: ResolversParentTypes['Event'], user: ResolversParentTypes['User'] };
  Float: Scalars['Float']['output'];
  ID: Scalars['ID']['output'];
  Int: Scalars['Int']['output'];
  Mutation: {};
  Participant: Omit<Participant, 'registrations'> & { registrations: Array<ResolversParentTypes['CompetitionRegistration']> };
  Query: {};
  String: Scalars['String']['output'];
  User: PrismaUser;
  WeightCategory: Omit<WeightCategory, 'ageGroup' | 'competitionRegistrations' | 'discipline'> & { ageGroup: ResolversParentTypes['AgeGroup'], competitionRegistrations: Array<ResolversParentTypes['CompetitionRegistration']>, discipline: ResolversParentTypes['Discipline'] };
};

export type AgeGroupResolvers<ContextType = Context, ParentType extends ResolversParentTypes['AgeGroup'] = ResolversParentTypes['AgeGroup']> = {
  createdAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  maxAge?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  minAge?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  updatedAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  weightCategories?: Resolver<Array<ResolversTypes['WeightCategory']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type AuthPayloadResolvers<ContextType = Context, ParentType extends ResolversParentTypes['AuthPayload'] = ResolversParentTypes['AuthPayload']> = {
  token?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  user?: Resolver<ResolversTypes['User'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type CompetitionRegistrationResolvers<ContextType = Context, ParentType extends ResolversParentTypes['CompetitionRegistration'] = ResolversParentTypes['CompetitionRegistration']> = {
  createdAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  event?: Resolver<ResolversTypes['Event'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  participant?: Resolver<ResolversTypes['Participant'], ParentType, ContextType>;
  registrationDate?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  status?: Resolver<ResolversTypes['RegistrationStatus'], ParentType, ContextType>;
  updatedAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  weightCategory?: Resolver<ResolversTypes['WeightCategory'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export interface DateTimeScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['DateTime'], any> {
  name: 'DateTime';
}

export type DisciplineResolvers<ContextType = Context, ParentType extends ResolversParentTypes['Discipline'] = ResolversParentTypes['Discipline']> = {
  createdAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  displayName?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  updatedAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  weightCategories?: Resolver<Array<ResolversTypes['WeightCategory']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type EventResolvers<ContextType = Context, ParentType extends ResolversParentTypes['Event'] = ResolversParentTypes['Event']> = {
  competitionRegistrations?: Resolver<Array<ResolversTypes['CompetitionRegistration']>, ParentType, ContextType>;
  createdAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  createdBy?: Resolver<ResolversTypes['User'], ParentType, ContextType>;
  date?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  description?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  imageUrl?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  imageUrls?: Resolver<Array<ResolversTypes['String']>, ParentType, ContextType>;
  images?: Resolver<Array<ResolversTypes['EventImage']>, ParentType, ContextType>;
  location?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  registrations?: Resolver<Array<ResolversTypes['EventRegistration']>, ParentType, ContextType>;
  title?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  updatedAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type EventImageResolvers<ContextType = Context, ParentType extends ResolversParentTypes['EventImage'] = ResolversParentTypes['EventImage']> = {
  createdAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  event?: Resolver<ResolversTypes['Event'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  imageUrl?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  updatedAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type EventRegistrationResolvers<ContextType = Context, ParentType extends ResolversParentTypes['EventRegistration'] = ResolversParentTypes['EventRegistration']> = {
  createdAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  event?: Resolver<ResolversTypes['Event'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  updatedAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  user?: Resolver<ResolversTypes['User'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type MutationResolvers<ContextType = Context, ParentType extends ResolversParentTypes['Mutation'] = ResolversParentTypes['Mutation']> = {
  createAgeGroup?: Resolver<ResolversTypes['AgeGroup'], ParentType, ContextType, RequireFields<MutationCreateAgeGroupArgs, 'maxAge' | 'minAge' | 'name'>>;
  createDiscipline?: Resolver<ResolversTypes['Discipline'], ParentType, ContextType, RequireFields<MutationCreateDisciplineArgs, 'displayName' | 'name'>>;
  createEvent?: Resolver<ResolversTypes['Event'], ParentType, ContextType, RequireFields<MutationCreateEventArgs, 'date' | 'description' | 'location' | 'title'>>;
  createParticipant?: Resolver<ResolversTypes['Participant'], ParentType, ContextType, RequireFields<MutationCreateParticipantArgs, 'dateOfBirth' | 'firstName' | 'gender' | 'lastName' | 'weight'>>;
  createWeightCategory?: Resolver<ResolversTypes['WeightCategory'], ParentType, ContextType, RequireFields<MutationCreateWeightCategoryArgs, 'ageGroupId' | 'disciplineId' | 'externalId' | 'gender' | 'isOpen' | 'label' | 'weight'>>;
  deleteEvent?: Resolver<ResolversTypes['Event'], ParentType, ContextType, RequireFields<MutationDeleteEventArgs, 'id'>>;
  deleteParticipant?: Resolver<ResolversTypes['Participant'], ParentType, ContextType, RequireFields<MutationDeleteParticipantArgs, 'id'>>;
  deleteUserAvatar?: Resolver<ResolversTypes['User'], ParentType, ContextType>;
  deleteUserIdDoc?: Resolver<ResolversTypes['User'], ParentType, ContextType>;
  registerForCompetition?: Resolver<ResolversTypes['CompetitionRegistration'], ParentType, ContextType, RequireFields<MutationRegisterForCompetitionArgs, 'eventId' | 'participantId' | 'weightCategoryId'>>;
  registerForEvent?: Resolver<ResolversTypes['EventRegistration'], ParentType, ContextType, RequireFields<MutationRegisterForEventArgs, 'eventId'>>;
  signin?: Resolver<ResolversTypes['AuthPayload'], ParentType, ContextType, RequireFields<MutationSigninArgs, 'email' | 'password'>>;
  signup?: Resolver<ResolversTypes['AuthPayload'], ParentType, ContextType, RequireFields<MutationSignupArgs, 'email' | 'password'>>;
  unregisterFromCompetition?: Resolver<ResolversTypes['CompetitionRegistration'], ParentType, ContextType, RequireFields<MutationUnregisterFromCompetitionArgs, 'id'>>;
  unregisterFromEvent?: Resolver<ResolversTypes['EventRegistration'], ParentType, ContextType, RequireFields<MutationUnregisterFromEventArgs, 'eventId'>>;
  updateAvatar?: Resolver<ResolversTypes['User'], ParentType, ContextType, RequireFields<MutationUpdateAvatarArgs, 'avatar'>>;
  updateCompetitionRegistrationStatus?: Resolver<ResolversTypes['CompetitionRegistration'], ParentType, ContextType, RequireFields<MutationUpdateCompetitionRegistrationStatusArgs, 'id' | 'status'>>;
  updateEvent?: Resolver<ResolversTypes['Event'], ParentType, ContextType, RequireFields<MutationUpdateEventArgs, 'id'>>;
  updateIdDoc?: Resolver<ResolversTypes['User'], ParentType, ContextType, RequireFields<MutationUpdateIdDocArgs, 'idDoc'>>;
  updateParticipant?: Resolver<ResolversTypes['Participant'], ParentType, ContextType, RequireFields<MutationUpdateParticipantArgs, 'id'>>;
};

export type ParticipantResolvers<ContextType = Context, ParentType extends ResolversParentTypes['Participant'] = ResolversParentTypes['Participant']> = {
  createdAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  dateOfBirth?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  email?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  emergencyContact?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  firstName?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  gender?: Resolver<ResolversTypes['Gender'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  lastName?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  medicalInfo?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  phone?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  registrations?: Resolver<Array<ResolversTypes['CompetitionRegistration']>, ParentType, ContextType>;
  updatedAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  weight?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type QueryResolvers<ContextType = Context, ParentType extends ResolversParentTypes['Query'] = ResolversParentTypes['Query']> = {
  ageGroups?: Resolver<Array<ResolversTypes['AgeGroup']>, ParentType, ContextType>;
  competitionRegistrations?: Resolver<Array<ResolversTypes['CompetitionRegistration']>, ParentType, ContextType>;
  competitionRegistrationsByEvent?: Resolver<Array<ResolversTypes['CompetitionRegistration']>, ParentType, ContextType, RequireFields<QueryCompetitionRegistrationsByEventArgs, 'eventId'>>;
  disciplines?: Resolver<Array<ResolversTypes['Discipline']>, ParentType, ContextType>;
  event?: Resolver<Maybe<ResolversTypes['Event']>, ParentType, ContextType, RequireFields<QueryEventArgs, 'id'>>;
  eventParticipants?: Resolver<Array<ResolversTypes['User']>, ParentType, ContextType, RequireFields<QueryEventParticipantsArgs, 'eventId'>>;
  events?: Resolver<Array<ResolversTypes['Event']>, ParentType, ContextType>;
  findWeightCategory?: Resolver<Maybe<ResolversTypes['WeightCategory']>, ParentType, ContextType, RequireFields<QueryFindWeightCategoryArgs, 'age' | 'disciplineId' | 'gender' | 'weight'>>;
  me?: Resolver<Maybe<ResolversTypes['User']>, ParentType, ContextType>;
  myRegistrations?: Resolver<Array<ResolversTypes['EventRegistration']>, ParentType, ContextType>;
  participant?: Resolver<Maybe<ResolversTypes['Participant']>, ParentType, ContextType, RequireFields<QueryParticipantArgs, 'id'>>;
  participants?: Resolver<Array<ResolversTypes['Participant']>, ParentType, ContextType>;
  user?: Resolver<Maybe<ResolversTypes['User']>, ParentType, ContextType, RequireFields<QueryUserArgs, 'id'>>;
  weightCategories?: Resolver<Array<ResolversTypes['WeightCategory']>, ParentType, ContextType>;
  weightCategoriesByAgeGroup?: Resolver<Array<ResolversTypes['WeightCategory']>, ParentType, ContextType, RequireFields<QueryWeightCategoriesByAgeGroupArgs, 'ageGroupId'>>;
  weightCategoriesByDiscipline?: Resolver<Array<ResolversTypes['WeightCategory']>, ParentType, ContextType, RequireFields<QueryWeightCategoriesByDisciplineArgs, 'disciplineId'>>;
};

export type UserResolvers<ContextType = Context, ParentType extends ResolversParentTypes['User'] = ResolversParentTypes['User']> = {
  avatar?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  email?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  events?: Resolver<Array<ResolversTypes['Event']>, ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  idDoc?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  isAdmin?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  registrations?: Resolver<Array<ResolversTypes['EventRegistration']>, ParentType, ContextType>;
  updatedAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type WeightCategoryResolvers<ContextType = Context, ParentType extends ResolversParentTypes['WeightCategory'] = ResolversParentTypes['WeightCategory']> = {
  ageGroup?: Resolver<ResolversTypes['AgeGroup'], ParentType, ContextType>;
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
};

export type Resolvers<ContextType = Context> = {
  AgeGroup?: AgeGroupResolvers<ContextType>;
  AuthPayload?: AuthPayloadResolvers<ContextType>;
  CompetitionRegistration?: CompetitionRegistrationResolvers<ContextType>;
  DateTime?: GraphQLScalarType;
  Discipline?: DisciplineResolvers<ContextType>;
  Event?: EventResolvers<ContextType>;
  EventImage?: EventImageResolvers<ContextType>;
  EventRegistration?: EventRegistrationResolvers<ContextType>;
  Mutation?: MutationResolvers<ContextType>;
  Participant?: ParticipantResolvers<ContextType>;
  Query?: QueryResolvers<ContextType>;
  User?: UserResolvers<ContextType>;
  WeightCategory?: WeightCategoryResolvers<ContextType>;
};

