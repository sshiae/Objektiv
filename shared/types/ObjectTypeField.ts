import { ID, ISODate, ObjectType } from "./CommonTypes";

interface ObjectTypeField {
  id: ID;
  title: string;
  branchUuid?: string | null;
  objectTypeId: ID;
  type: ObjectType;
  weight: number;
  isRequired: boolean;
  deletedAt?: ISODate | null;
  updatedAt: ISODate;
  createdAt: ISODate;
}

export default ObjectTypeField;
