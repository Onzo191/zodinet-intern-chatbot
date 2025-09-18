import { AutoMap } from '@automapper/classes';
import { ApiProperty } from '@nestjs/swagger';
import { DocumentStatus } from '../../../common/enums/document-status.enum';
import { SiteDTO } from '../../site/dto/site.dto';
import { EmbeddingStatus } from '../../../common/enums/document-embedding-status.enum';
import { KnowledgeBaseChunk } from '../../../modules/knowledge-base-chunk/entities/knowledge-base-chunk.entity';

export class DocumentDTO {
  @ApiProperty({
    description: 'Unique identifier of the document',
    example: 'f1a0b2c3-d4e5-6789-0abc-def123456789',
  })
  @AutoMap()
  id: string;

  @ApiProperty({
    description: 'The title of the document',
    example: 'Privacy Policy',
  })
  @AutoMap()
  title: string;

  @ApiProperty({
    description: 'The type or category of the document',
    example: 'PDF',
  })
  @AutoMap()
  type: string;

  @ApiProperty({
    description: 'The file path where the document is stored',
    example: '/uploads/documents/privacy-policy.pdf',
  })
  @AutoMap()
  filePath: string;

  @ApiProperty({
    description: 'The current status of the document',
    enum: DocumentStatus,
    example: DocumentStatus.PENDING,
  })
  @AutoMap()
  status: DocumentStatus;

  @ApiProperty({
    description: 'The current embedding status of the document',
    enum: EmbeddingStatus,
    example: EmbeddingStatus.PENDING,
  })
  @AutoMap()
  embeddingStatus: EmbeddingStatus;

  @ApiProperty({
    description: 'The site to which the document belongs',
    type: () => SiteDTO,
  })
  @AutoMap(() => SiteDTO)
  site: SiteDTO;

  @ApiProperty({
    description: 'The chunks to which the document belongs',
    type: () => KnowledgeBaseChunk,
  })
  @AutoMap(() => KnowledgeBaseChunk)
  chunks: KnowledgeBaseChunk[];

  @ApiProperty({
    example: '2024-01-01T12:00:00Z',
    description: 'Created Time',
    type: String,
    format: 'date-time',
  })
  @AutoMap()
  createdAt: Date;

  @ApiProperty({
    example: '2024-01-02T12:00:00Z',
    description: 'Updated Time',
    type: String,
    format: 'date-time',
  })
  @AutoMap()
  uploadedAt: Date;
}
