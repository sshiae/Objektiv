import { ID, ISODate } from "./CommonTypes";

interface User {
    id: ID;
    name: string;
    login: string;
    deletedAt?: ISODate | null;
    updatedAt: ISODate;
    createdAt: ISODate;
}

export default User;