import { ISODate, UUID } from "./CommonTypes";

interface FileEntity {
  uuid: UUID;
  filePath: string;
  originalFileName?: string;
  metadata?: Record<string, any>;
  fileSize?: number;
  entityId?: string | null;
  entityType?: string | null;
  entityField?: string | null;
  deletedAt?: ISODate | null;
  createdAt: ISODate;
}

export default FileEntity;
