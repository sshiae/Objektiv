export type ReviewStatus =
  | "all"
  | "requested"
  | "in_progress"
  | "uploading"
  | "uploaded"
  | "confirmed"
  | "denied"
  | "returned";

export type FieldType =
  | "file"
  | "select"
  | "string"
  | "text"
  | "checkbox"
  | "radio"
  | "location"
  | "date";

export interface Review {
  id: number;
  uuid: string;
  templateId: number;
  status: ReviewStatus;
  expectedFieldsCount?: number;
  expectedLocationsCount?: number;
  expectedFilesCount?: number;
  userId?: number;
  objectId: number;
  parentReviewId?: number;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string;
  template?: ReviewTemplate;
  object?: Object;
  fields?: ReviewStep[];
  childReviews?: Review[];
  locations?: Location[];
  parentReview?: Review;
  userReviews?: UserReview[];
}

export interface Location {
  id: number;
  reviewId: number;
  latitude: number;
  longitude: number;
  accuracy?: number;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string;
}

export interface UserReview {
  reviewId: number;
  userId: number;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string;
}

export interface ReviewTemplate {
  id: number;
  title: string;
  type: string;
  branchUuid: string;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string;
  steps?: ReviewTemplateStep[];
}

export interface ReviewTemplateStep {
  id: number;
  title: string;
  description: string;
  branchUuid: string;
  comment?: string;
  parentReviewTemplateStepId?: number;
  templateId: number;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string;
  fields?: ReviewTemplateField[];
}

export interface ReviewTemplateField {
  id: number;
  title: string;
  branchUuid: string;
  templateId: number;
  type: FieldType;
  parameters: FieldParameters;
  isRequired: boolean;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string;
}

export interface ReviewStep {
  id: number;
  reviewId: number;
  reviewTemplateStepId: number;
  data: any;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string;
  templateField?: ReviewTemplateField;
}

export interface Object {
  id: number;
  objectTypeId: number;
  properties: any;
  title?: string;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string;
  objectType?: ObjectType;
}

export interface ObjectType {
  id: number;
  title: string;
  titleTemplate: string;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string;
}

export interface FieldParameters {
  fileType?: {
    photo?: {
      max: number;
      min: number;
    };
    video?: {
      max: number;
      min: number;
      durationMin?: number;
      durationMax?: number;
    };
  };

  maxSelect?: number;
  minSelect?: number;
  options?: {
    uuid: string;
    title: string;
  }[];

  regexp?: string;
  placeholder?: string;

  [key: string]: any;
}

export interface ReviewFilter {
  status?: ReviewStatus;
  objectTypeId?: number;
  userId?: number;
  createdFrom?: string;
  createdTo?: string;
}

export interface ReviewSection {
  id: number;
  title: string;
  description: string;
  completedSteps: number;
  totalSteps: number;
  steps: ReviewTemplateStep[];
}

export interface StepData {
  id: number;
  title: string;
  fields: ReviewTemplateField[];
}

export interface PageInfo {
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  startCursor?: string;
  endCursor?: string;
}

export interface ReviewsConnection {
  pageInfo: PageInfo;
  nodes: Review[];
  totalCount: number;
}

export interface ReviewResponse {
  reviews: ReviewsConnection;
}

export interface SingleReviewResponse {
  review: Review;
}
