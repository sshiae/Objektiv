import { ID, ISODate } from "./CommonTypes";

interface ReviewLocation {
  id: ID;
  reviewId: ID;
  latitude: number;
  longitude: number;
  accuracy?: number;
  deletedAt?: ISODate | null;
  updatedAt: ISODate;
  createdAt: ISODate;
}

export default ReviewLocation;
