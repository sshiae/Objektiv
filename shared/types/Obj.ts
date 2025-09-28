import { ID, ISODate } from "./CommonTypes";

interface Obj {
  id: ID;
  objectTypeId: ID;
  properties: Record<string, any>;
  deletedAt?: ISODate | null;
  updatedAt: ISODate;
  createdAt: ISODate;
}

export default Obj;
