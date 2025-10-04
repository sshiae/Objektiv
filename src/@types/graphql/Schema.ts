export type Maybe<T> = T | null;
export type InputMaybe<T> = Maybe<T>;
export type Exact<T extends { [key: string]: unknown }> = {
  [K in keyof T]: T[K];
};
export type MakeOptional<T, K extends keyof T> = Omit<T, K> & {
  [SubKey in K]?: Maybe<T[SubKey]>;
};
export type MakeMaybe<T, K extends keyof T> = Omit<T, K> & {
  [SubKey in K]: Maybe<T[SubKey]>;
};
export type MakeEmpty<
  T extends { [key: string]: unknown },
  K extends keyof T,
> = { [_ in K]?: never };
export type Incremental<T> =
  | T
  | {
      [P in keyof T]?: P extends " $fragmentName" | "__typename" ? T[P] : never;
    };
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: { input: string; output: string };
  String: { input: string; output: string };
  Boolean: { input: boolean; output: boolean };
  Int: { input: number; output: number };
  Float: { input: number; output: number };
  DateTime: { input: any; output: any };
};

export type AuthPayload = {
  __typename?: "AuthPayload";
  token: Scalars["String"]["output"];
  refreshToken: Scalars["String"]["output"];
  userId: Scalars["Int"]["output"];
  login: Scalars["String"]["output"];
  name: Scalars["String"]["output"];
  expiresAt: Scalars["DateTime"]["output"];
  refreshTokenExpiresAt: Scalars["DateTime"]["output"];
};

export type Mutation = {
  __typename?: "Mutation";
  login?: Maybe<AuthPayload>;
  refresh?: Maybe<AuthPayload>;
};

export type MutationLoginArgs = {
  login: Scalars["String"]["input"];
  password: Scalars["String"]["input"];
  deviceInfo: Scalars["String"]["input"];
};

export type MutationRefreshArgs = {
  refreshToken: Scalars["String"]["input"];
};

export type Query = {
  __typename?: "Query";
  reviews?: Maybe<ReviewsResponse>;
  review?: Maybe<Review>;
};

export type QueryReviewsArgs = {
  skip?: InputMaybe<Scalars["Int"]["input"]>;
  take?: InputMaybe<Scalars["Int"]["input"]>;
  order?: InputMaybe<Scalars["String"]["input"]>;
  where?: InputMaybe<Scalars["String"]["input"]>;
};

export type QueryReviewArgs = {
  reviewId?: InputMaybe<Scalars["Int"]["input"]>;
};

export type User = {
  __typename?: "User";
  id: Scalars["ID"]["output"];
  login: Scalars["String"]["output"];
  name: Scalars["String"]["output"];
  email: Scalars["String"]["output"];
  password: Scalars["String"]["output"];
};

export type Review = {
  __typename?: "Review";
  id: Scalars["Int"]["output"];
  uuid: Scalars["String"]["output"];
  templateId: Scalars["Int"]["output"];
  objectId: Scalars["Int"]["output"];
  status: Scalars["String"]["output"];
  userId?: Maybe<Scalars["Int"]["output"]>;
  parentReviewId?: Maybe<Scalars["Int"]["output"]>;
  createdAt: Scalars["DateTime"]["output"];
  updatedAt: Scalars["DateTime"]["output"];
  deletedAt?: Maybe<Scalars["DateTime"]["output"]>;
  childReviews?: Maybe<Review[]>;
  locations?: Maybe<Location[]>;
  object?: Maybe<Object>;
  parentReview?: Maybe<Review>;
  steps?: Maybe<ReviewStep[]>;
  template?: Maybe<ReviewTemplate>;
  userReviews?: Maybe<UserReview[]>;
};

export type Location = {
  __typename?: "Location";
  id: Scalars["Int"]["output"];
  reviewId: Scalars["Int"]["output"];
  latitude: Scalars["Float"]["output"];
  longitude: Scalars["Float"]["output"];
  accuracy?: Maybe<Scalars["Float"]["output"]>;
  createdAt: Scalars["DateTime"]["output"];
  updatedAt: Scalars["DateTime"]["output"];
  deletedAt?: Maybe<Scalars["DateTime"]["output"]>;
};

export type Object = {
  __typename?: "Object";
  id: Scalars["Int"]["output"];
  objectTypeId: Scalars["Int"]["output"];
  properties: Scalars["String"]["output"];
  title?: Maybe<Scalars["String"]["output"]>;
  createdAt: Scalars["DateTime"]["output"];
  updatedAt: Scalars["DateTime"]["output"];
  deletedAt?: Maybe<Scalars["DateTime"]["output"]>;
  objectType?: Maybe<ObjectType>;
};

export type ObjectType = {
  __typename?: "ObjectType";
  id: Scalars["Int"]["output"];
  title: Scalars["String"]["output"];
  titleTemplate: Scalars["String"]["output"];
  createdAt: Scalars["DateTime"]["output"];
  updatedAt: Scalars["DateTime"]["output"];
  deletedAt?: Maybe<Scalars["DateTime"]["output"]>;
};

export type ReviewTemplate = {
  __typename?: "ReviewTemplate";
  id: Scalars["Int"]["output"];
  title: Scalars["String"]["output"];
  type: Scalars["String"]["output"];
  branchUuid: Scalars["String"]["output"];
  createdAt: Scalars["DateTime"]["output"];
  updatedAt: Scalars["DateTime"]["output"];
  deletedAt?: Maybe<Scalars["DateTime"]["output"]>;
  steps?: Maybe<ReviewTemplateStep[]>;
};

export type ReviewTemplateStep = {
  __typename?: "ReviewTemplateStep";
  id: Scalars["Int"]["output"];
  title: Scalars["String"]["output"];
  description: Scalars["String"]["output"];
  branchUuid: Scalars["String"]["output"];
  comment?: Maybe<Scalars["String"]["output"]>;
  parentReviewTemplateStepId?: Maybe<Scalars["Int"]["output"]>;
  templateId: Scalars["Int"]["output"];
  createdAt: Scalars["DateTime"]["output"];
  updatedAt: Scalars["DateTime"]["output"];
  deletedAt?: Maybe<Scalars["DateTime"]["output"]>;
  fields?: Maybe<ReviewTemplateField[]>;
};

export type ReviewTemplateField = {
  __typename?: "ReviewTemplateField";
  id: Scalars["Int"]["output"];
  title: Scalars["String"]["output"];
  branchUuid: Scalars["String"]["output"];
  templateId: Scalars["Int"]["output"];
  type: Scalars["String"]["output"];
  parameters: Scalars["String"]["output"];
  isRequired: Scalars["Boolean"]["output"];
  createdAt: Scalars["DateTime"]["output"];
  updatedAt: Scalars["DateTime"]["output"];
  deletedAt?: Maybe<Scalars["DateTime"]["output"]>;
};

export type ReviewStep = {
  __typename?: "ReviewStep";
  id: Scalars["Int"]["output"];
  reviewId: Scalars["Int"]["output"];
  reviewTemplateStepId: Scalars["Int"]["output"];
  data: Scalars["String"]["output"];
  createdAt: Scalars["DateTime"]["output"];
  updatedAt: Scalars["DateTime"]["output"];
  deletedAt?: Maybe<Scalars["DateTime"]["output"]>;
  templateStep?: Maybe<ReviewTemplateStep>;
};

export type UserReview = {
  __typename?: "UserReview";
  reviewId: Scalars["Int"]["output"];
  userId: Scalars["Int"]["output"];
  createdAt: Scalars["DateTime"]["output"];
  updatedAt: Scalars["DateTime"]["output"];
  deletedAt?: Maybe<Scalars["DateTime"]["output"]>;
};

export type ReviewsResponse = {
  __typename?: "ReviewsResponse";
  totalCount: Scalars["Int"]["output"];
  pageInfo: PageInfo;
  items: Review[];
};

export type PageInfo = {
  __typename?: "PageInfo";
  hasNextPage: Scalars["Boolean"]["output"];
  hasPreviousPage: Scalars["Boolean"]["output"];
};
