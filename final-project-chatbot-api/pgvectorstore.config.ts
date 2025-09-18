import { PoolConfig } from 'pg';

export const pgVectorStoreConfig = {
  postgresConnectionOptions: {
    type: 'postgres',
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT) || 5433,
    user: process.env.DB_USERNAME || 'myuser',
    password: process.env.DB_PASSWORD || 'ChangeMe',
    database: process.env.DB_NAME || 'api',
  } as PoolConfig,
  tableName: process.env.PGVECTOR_TABLE || 'knowledge-base-chunks',
  columns: {
    idColumnName: 'id',
    vectorColumnName: 'vector',
    contentColumnName: 'content',
    metadataColumnName: 'metadata',
  },
  distanceStrategy:
    (process.env.DISTANCE_STRATEGY as
      | 'cosine'
      | 'innerProduct'
      | 'euclidean') || 'cosine',
};
