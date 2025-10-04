export type ReviewStatus =
  | "Assigned"
  | "In progress"
  | "Uploading"
  | "Ready for review"
  | "Rejected"
  | "Approved"
  | "Under revision";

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
  template_id: number;
  status: ReviewStatus;
  user_id?: number;
  object_id: number;
  parent_review_id?: number;
  created_at: string;
  updated_at: string;
  template?: ReviewTemplate;
  object?: Object;
  steps?: ReviewStep[];
}

export interface ReviewTemplate {
  id: number;
  title: string;
  type: string;
  branch_uuid: string;
  steps?: ReviewTemplateStep[];
}

export interface ReviewTemplateStep {
  id: number;
  title: string;
  description: string;
  branch_uuid: string;
  comment?: string;
  parent_review_template_step_id?: number;
  template_id: number;
  created_at: string;
  updated_at: string;
  fields?: ReviewTemplateField[];
}

export interface ReviewTemplateField {
  id: number;
  title: string;
  branch_uuid: string;
  template_id: number;
  type: FieldType;
  parameters: FieldParameters;
  is_required: boolean;
  created_at: string;
  updated_at: string;
}

export interface ReviewStep {
  id: number;
  review_id: number;
  review_template_step_id: number;
  data: any;
  created_at: string;
  updated_at: string;
  template_step?: ReviewTemplateStep;
}

export interface Object {
  id: number;
  object_type_id: number;
  properties: any;
  created_at: string;
  updated_at: string;
  object_type?: ObjectType;
}

export interface ObjectType {
  id: number;
  title: string;
  title_template: string;
  created_at: string;
  updated_at: string;
}

export interface FieldParameters {
  // Для file типа
  file_type?: {
    photo?: {
      max: number;
      min: number;
    };
    video?: {
      max: number;
      min: number;
      duration_min?: number;
      duration_max?: number;
    };
  };

  // Для select типа
  max_select?: number;
  min_select?: number;
  options?: {
    uuid: string;
    title: string;
  }[];

  // Для string типа
  regexp?: string;

  // Для других типов
  [key: string]: any;
}

export interface ReviewFilter {
  status?: ReviewStatus;
  object_type_id?: number;
  user_id?: number;
  created_from?: string;
  created_to?: string;
}

export interface ReviewSection {
  id: number;
  title: string;
  description: string;
  completed_steps: number;
  total_steps: number;
  steps: ReviewTemplateStep[];
}

export interface StepData {
  id: number;
  title: string;
  fields: ReviewTemplateField[];
}
