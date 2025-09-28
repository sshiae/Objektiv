import { ID, ISODate } from "./CommonTypes";

interface ReviewStep {
  id: ID;
  reviewId: ID;
  reviewTemplateStepId: ID;
  data: Record<string, any>;
  deletedAt?: ISODate | null;
  updatedAt: ISODate;
  createdAt: ISODate;
}

export default ReviewStep;
