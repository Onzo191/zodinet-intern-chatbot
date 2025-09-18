import { PartialType } from '@nestjs/swagger';
import { CreateKnowledgeBaseChunkDTO } from './create-knowledge-base-chunk.dto';

export class UpdateKnowledgeBaseChunkDTO extends PartialType(
  CreateKnowledgeBaseChunkDTO,
) {}
