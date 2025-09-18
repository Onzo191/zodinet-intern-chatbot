import { PGVectorStore } from '@langchain/community/vectorstores/pgvector';
import { Document } from '@langchain/core/documents';
import { Embeddings } from '@langchain/core/embeddings';
import { v4 as uuidv4 } from 'uuid';

export class CustomVectorStore extends PGVectorStore {
  constructor(embeddings: Embeddings, config: any) {
    super(embeddings, {
      ...config,
      tableName: 'knowledge_base_chunks',
    });
  }

  // Override insert method to use "content" instead of "document"
  async addDocuments(documents: Document[], options?: { ids?: string[] }) {
    const client = await this.pool.connect();
    try {
      const values = await Promise.all(
        documents.map(async (doc, i) => {
          const embedding = await this.embeddings.embedQuery(doc.pageContent);
          const id = options?.ids?.[i] ?? uuidv4(); // generate UUID here
          return {
            id,
            content: doc.pageContent,
            embedding,
            metadata: doc.metadata ?? {},
          };
        }),
      );

      for (const v of values) {
        await client.query(
          `
    INSERT INTO knowledge_base_chunks (id, document_id, site_id, chunk_index, content, embedding, metadata)
    VALUES ($1, $2, $3, $4, $5, $6, $7)
    ON CONFLICT (id) DO UPDATE
      SET content     = EXCLUDED.content,
          embedding   = EXCLUDED.embedding,
          metadata    = EXCLUDED.metadata,
          document_id = EXCLUDED.document_id,
          site_id     = EXCLUDED.site_id,
          chunk_index = EXCLUDED.chunk_index
    `,
          [
            v.id,
            v.metadata.documentId ?? v.metadata.document_id,
            v.metadata.siteId ?? v.metadata.site_id,
            v.metadata.chunkIndex ?? v.metadata.chunk_index,
            v.content,
            `[${v.embedding.join(',')}]`,
            v.metadata,
          ],
        );
      }
    } finally {
      client.release();
    }
  }

  // Override similarity search to read "content" instead of "document"
  async similaritySearchVectorWithScore(query: number[], k: number) {
    const client = await this.pool.connect();
    try {
      const res = await client.query(
        `
        SELECT id, content, metadata, embedding <=> $1::vector AS score
        FROM knowledge_base_chunks
        ORDER BY embedding <=> $1::vector
        LIMIT $2
      `,
        [`[${query.join(',')}]`, k],
      );

      return res.rows.map((r: any) => [
        new Document({
          pageContent: r.content,
          metadata: r.metadata,
        }),
        r.score,
      ]);
    } finally {
      client.release();
    }
  }
  async similaritySearchVectorWithScoreAndFilter(
    vector: number[],
    k: number,
    filter: Record<string, any>,
  ): Promise<[Document, number][]> {
    // Build WHERE clause for filtering
    const filterConditions = Object.entries(filter)
      .map(
        ([key, value]) =>
          `metadata->>'${key}' = $${Object.keys(filter).indexOf(key) + 3}`,
      )
      .join(' AND ');

    const query = `
    SELECT content, metadata, 1 - (embedding <=> $1) as similarity
    FROM ${this.tableName}
    WHERE ${filterConditions}
    ORDER BY embedding <=> $1
    LIMIT $2
  `;

    const values = [JSON.stringify(vector), k, ...Object.values(filter)];

    const result = await this.pool.query(query, values);

    return result.rows.map((row) => [
      new Document({
        pageContent: row.content,
        metadata: row.metadata,
      }),
      row.similarity,
    ]);
  }
}
