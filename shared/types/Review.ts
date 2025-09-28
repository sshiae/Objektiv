import { ID, ISODate, ReviewStatus, UUID } from "./CommonTypes";

interface Review {
  id: ID;
  uuid: UUID;
  templateId: ID;
  status: ReviewStatus;
  userId?: ID | null;
  objectId: ID;
  parentReviewId?: ID | null;
  deletedAt?: ISODate | null;
  updatedAt: ISODate;
  createdAt: ISODate;
}

export default Review;
