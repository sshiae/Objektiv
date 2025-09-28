import { ID, ISODate } from "./CommonTypes";

interface ReviewTemplateField {
  id: ID;
  title: string;
  branchUuid?: string | null;
  templateId: ID;
  type: string;
  parameters?: any;
  isRequired: boolean;
  deletedAt?: ISODate | null;
  updatedAt: ISODate;
  createdAt: ISODate;
}

export default ReviewTemplateField;
