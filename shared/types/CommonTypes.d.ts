export type ID = number;
export type UUID = string;
export type ISODate = string;
export type ReviewStatus =
      'assigned'
    | 'in_progress'
    | 'uploading'
    | 'ready_for_review'
    | 'rejected'
    | 'approved'
    | 'revision_required';
export type ObjectType =
      'string' 
    | 'number' 
    | 'boolean' 
    | 'photo' 
    | 'select';