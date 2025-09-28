import { ID, ISODate } from "./CommonTypes";

interface ReviewTemplate {
  id: ID;
  reviewId?: ID | null;
  branchUuid?: string | null;
  title: string;
  type: string;
  deletedAt?: ISODate | null;
  updatedAt: ISODate;
  createdAt: ISODate;
}

export default ReviewTemplate;
