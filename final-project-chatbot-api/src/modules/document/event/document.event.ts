import { EmbeddingStatus } from '../../../common/enums/document-embedding-status.enum';
import { DocumentStatus } from '../../../common/enums/document-status.enum';

export class DocumentEvent {
  siteId: string;
  documentId: number;
  filename: string;
  status: DocumentStatus | EmbeddingStatus;
  processedAt?: Date;
  userId: string;
}
