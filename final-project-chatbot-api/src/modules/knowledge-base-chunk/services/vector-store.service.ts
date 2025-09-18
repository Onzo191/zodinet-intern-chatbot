import { Injectable, OnModuleInit } from '@nestjs/common';
import { OpenAIEmbeddings } from '@langchain/openai';
import { CustomVectorStore } from '../lib/custom-vector-store';
import { pgVectorStoreConfig } from '../../../../pgvectorstore.config';

@Injectable()
export class VectorStoreService implements OnModuleInit {
  private vectorStore: CustomVectorStore;

  onModuleInit() {
    const embeddings = new OpenAIEmbeddings({
      apiKey: process.env.OPENAI_API_KEY,
      model: 'text-embedding-3-small',
    });

    this.vectorStore = new CustomVectorStore(embeddings, pgVectorStoreConfig);
  }

  getStore() {
    return this.vectorStore;
  }
  async embedUserInput(text: string) {
    return this.vectorStore.embeddings.embedQuery(text);
  }
  async findSimilar(text: string, k = 5) {
    const embedding = await this.embedUserInput(text);
    return this.vectorStore.similaritySearchVectorWithScore(embedding, k);
  }
  async findSimilarBySite(text: string, siteId: string, k = 5) {
    const embedding = await this.embedUserInput(text);
    return this.vectorStore.similaritySearchVectorWithScoreAndFilter(
      embedding,
      k,
      { siteId },
    );
  }
}
