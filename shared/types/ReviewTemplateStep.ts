import { ID, ISODate } from "./CommonTypes";

interface ReviewTemplateStep {
  id: ID;
  title: string;
  description?: string | null;
  branchUuid?: string | null;
  parentReviewTemplateStepId?: ID | null;
  templateId: ID;
  deletedAt?: ISODate | null;
  updatedAt: ISODate;
  createdAt: ISODate;
}

export default ReviewTemplateStep;
