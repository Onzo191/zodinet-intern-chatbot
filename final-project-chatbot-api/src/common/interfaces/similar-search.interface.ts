import { KnowledgeBaseChunk } from 'src/modules/knowledge-base-chunk/entities/knowledge-base-chunk.entity';

// Use interface extension instead of type intersection
export interface SearchSimilarResult extends KnowledgeBaseChunk {
  similarity: number;
}
