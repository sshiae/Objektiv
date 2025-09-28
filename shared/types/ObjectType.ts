import { ID, ISODate } from "./CommonTypes";

interface ObjectType {
  id: ID;
  title: string;
  titleTemplate?: string | null;
  deletedAt?: ISODate | null;
  updatedAt: ISODate;
  createdAt: ISODate;
}

export default ObjectType;
