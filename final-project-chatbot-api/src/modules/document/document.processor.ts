/* eslint-disable */
import { Process, Processor } from '@nestjs/bull';
import { Job } from 'bull';
import { DocumentService } from './document.service';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { forwardRef, Inject, Injectable } from '@nestjs/common';
import { DocumentStatus } from 'src/common/enums/document-status.enum';
import { EmbeddingStatus } from '../../common/enums/document-embedding-status.enum';
import * as pdfParse from 'pdf-parse';
import * as mammoth from 'mammoth';
import { KnowledgeBaseChunkService } from '../knowledge-base-chunk/services/knowledge-base-chunk.service';
import { AwsS3Service } from 'src/common/aws/aws.service';
import { Buffer } from 'buffer';
import { RecursiveCharacterTextSplitter } from '@langchain/textsplitters';
import { VectorStoreService } from '../knowledge-base-chunk/services/vector-store.service';
import { Document } from '@langchain/core/documents';
import { SOCKET_EVENTS } from '../../common/constants/socket-constants';
import {
  JOB,
  MQ_JOB_NAMES,
  MQ_QUEUE_NAMES,
} from '../../common/constants/mq.constants';
import { CrawlResponseDto } from '../crawler/dto';
import { CrawlJobData } from '../crawler/crawler.processor';

@Processor(MQ_QUEUE_NAMES.DOCUMENT)
@Injectable()
export class DocumentProcessingWorker {
  constructor(
    private readonly documentService: DocumentService,
    private readonly eventEmitter: EventEmitter2,
    private readonly awsS3Service: AwsS3Service,
    private readonly vectorStoreService: VectorStoreService,
  ) {
    console.log('DocumentProcessingWorker initialized');
  }

  @Process(MQ_JOB_NAMES.PROCESS)
  public async handleDocument(
    job: Job<{ documentId: string; filePath: string; siteId: string }>,
  ) {
    const { documentId, filePath, siteId } = job.data;

    const doc = await this.documentService.getByIdWithSiteOwner(documentId);
    const ownerId = doc.site.owner.id;

    const textContent = await this.extractTextFromS3(filePath);

    if (!textContent) throw new Error('No text extracted');

    // 1️⃣ Chunk
    const splitter = new RecursiveCharacterTextSplitter({
      chunkSize: 2000,
      chunkOverlap: 200,
    });
    const chunks = await splitter.createDocuments([textContent]);

    // 2️⃣ Add to vector store
    const docs = chunks.map(
      (chunk, idx) =>
        new Document({
          pageContent: chunk.pageContent,
          metadata: {
            filename: doc.title,
            documentId,
            siteId,
            chunkIndex: idx,
          },
        }),
    );

    await this.vectorStoreService.getStore().addDocuments(docs);

    // 3️⃣ Update status
    await this.documentService.updateEmbeddingStatus(
      documentId,
      EmbeddingStatus.COMPLETED,
    );
    await this.documentService.updateDocumentStatus(
      documentId,
      DocumentStatus.READY,
    );

    // 4️⃣ Emit event
    this.eventEmitter.emit(SOCKET_EVENTS.DOCUMENT.UPLOAD.READY, {
      siteId,
      documentId,
      filename: doc.title,
      processedAt: new Date(),
      userId: ownerId,
    });

    this.eventEmitter.emit(SOCKET_EVENTS.DOCUMENT.EMBEDDING.PENDING, {
      siteId,
      documentId,
      filename: doc.title,
      processedAt: new Date(),
      userId: ownerId,
    });

    try {
      await this.documentService.updateDocumentStatus(
        documentId,
        DocumentStatus.PROCESSING,
      );

      this.eventEmitter.emit(SOCKET_EVENTS.DOCUMENT.UPLOAD.PROCESSING, {
        siteId,
        documentId,
        filename: doc.title,
        processedAt: new Date(),
        userId: ownerId,
      });

      const textContent = await this.extractTextFromS3(filePath);

      if (!textContent) {
        // Upload failed - no text extracted
        await this.documentService.updateDocumentStatus(
          documentId,
          DocumentStatus.FAILED,
        );

        this.eventEmitter.emit(SOCKET_EVENTS.DOCUMENT.UPLOAD.FAILED, {
          siteId,
          documentId,
          filename: doc.title,
          processedAt: new Date(),
          userId: ownerId,
          error: 'No text extracted from document',
        });
        return;
      }

      await this.documentService.updateDocumentStatus(
        documentId,
        DocumentStatus.READY,
      );

      this.eventEmitter.emit(SOCKET_EVENTS.DOCUMENT.UPLOAD.READY, {
        siteId,
        documentId,
        filename: doc.title,
        processedAt: new Date(),
        userId: ownerId,
      });

      // Start embedding process
      this.eventEmitter.emit(SOCKET_EVENTS.DOCUMENT.EMBEDDING.PROCESSING, {
        siteId,
        documentId,
        filename: doc.title,
        processedAt: new Date(),
        userId: ownerId,
      });

      await this.documentService.updateEmbeddingStatus(
        documentId,
        EmbeddingStatus.PROCESSING,
      );

      try {
        const splitter = new RecursiveCharacterTextSplitter({
          chunkSize: 500,
          chunkOverlap: 50,
        });
        const chunks = await splitter.createDocuments([textContent]);

        const docs = chunks.map(
          (chunk, idx) =>
            new Document({
              pageContent: chunk.pageContent,
              metadata: {
                filename: doc.title,
                documentId,
                siteId,
                chunkIndex: idx,
              },
            }),
        );

        await this.vectorStoreService.getStore().addDocuments(docs);

        await this.documentService.updateEmbeddingStatus(
          documentId,
          EmbeddingStatus.COMPLETED,
        );

        this.eventEmitter.emit(SOCKET_EVENTS.DOCUMENT.EMBEDDING.COMPLETED, {
          siteId,
          documentId,
          filename: doc.title,
          processedAt: new Date(),
          userId: ownerId,
        });
      } catch (embeddingError) {
        // Embedding failed
        console.error('Embedding failed:', embeddingError);

        await this.documentService.updateEmbeddingStatus(
          documentId,
          EmbeddingStatus.FAILED,
        );

        this.eventEmitter.emit(SOCKET_EVENTS.DOCUMENT.EMBEDDING.FAILED, {
          siteId,
          documentId,
          filename: doc.title,
          processedAt: new Date(),
          userId: ownerId,
          error: embeddingError.message,
        });
      }
    } catch (uploadError) {
      // Upload/Processing failed
      console.error('Document upload/processing failed:', uploadError);

      await this.documentService.updateDocumentStatus(
        documentId,
        DocumentStatus.FAILED,
      );

      this.eventEmitter.emit(SOCKET_EVENTS.DOCUMENT.UPLOAD.FAILED, {
        siteId,
        documentId,
        filename: doc.title,
        processedAt: new Date(),
        userId: ownerId,
        error: uploadError.message,
      });
    }
  }

  // =========  craweler document  ========= //
  @Process(JOB.DOCUMENT.PROCESS_CRAWLER)
  public async handleCrawledDocument(
    job: Job<{ siteId: string; docId: string; data: CrawlResponseDto }>, // weekend type =))
  ) {
    const { siteId, docId, data } = job.data;

    // doc ready
    await this.eventEmitter.emit(SOCKET_EVENTS.DOCUMENT.UPLOAD.READY, {
      siteId,
      documentId: docId,
    });

    // =========  start:embedding  ========= //
    try {
      await this.eventEmitter.emit(
        SOCKET_EVENTS.DOCUMENT.EMBEDDING.PROCESSING,
        {
          siteId,
          documentId: docId,
        },
      );

      await this.documentService.updateEmbeddingStatus(
        docId,
        EmbeddingStatus.PROCESSING,
      );

      await this.convertDataIntoVector(siteId, docId, data);

      await this.eventEmitter.emit(SOCKET_EVENTS.DOCUMENT.EMBEDDING.COMPLETED, {
        siteId,
        documentId: docId,
      });

      await this.documentService.updateEmbeddingStatus(
        docId,
        EmbeddingStatus.COMPLETED,
      );
    } catch {
      await this.eventEmitter.emit(SOCKET_EVENTS.DOCUMENT.EMBEDDING.FAILED, {
        siteId,
        documentId: docId,
      });

      await this.documentService.updateEmbeddingStatus(
        docId,
        EmbeddingStatus.FAILED,
      );
    }
    // =========  end:embedding  ========= //
  }

  // ==================================================
  // Helpers
  // ==================================================
  private async convertDataIntoVector(
    siteId: string,
    docId: string,
    data: CrawlResponseDto,
  ) {
    const CHUNK_SIZE = 2000;
    const CHUNK_OVERLAP = 200;
    const splitter = new RecursiveCharacterTextSplitter({
      chunkSize: CHUNK_SIZE,
      chunkOverlap: CHUNK_OVERLAP,
    });

    const chunks = await splitter.createDocuments([data.text as string]);

    const docs = chunks.map(
      (chunk, index) =>
        new Document({
          pageContent: chunk.pageContent,
          metadata: {
            siteId,
            documentId: docId,
            // url: jobData.url,
            url: data.url, // auto crawl job gonna use the base url\ instead of right crawled page url, so after 3h i finally find the prob here =))
            chunkIndex: index,
            sourceType: 'crawler',
          },
        }),
    );

    await this.vectorStoreService.getStore().addDocuments(docs);
  }

  private async extractTextFromS3(
    key: string,
    maxWaitMs = 30000,
  ): Promise<string> {
    try {
      const RETRY_INTERVAL_MS = 2000;
      let waited = 0;

      while (true) {
        try {
          await this.awsS3Service.ensureObjectExists(key);
          break;
        } catch {
          if (waited >= maxWaitMs) {
            throw new Error(`File ${key} not found in S3 after waiting`);
          }
          console.log(
            `File not ready, retrying in ${RETRY_INTERVAL_MS / 1000}s...`,
          );
          await new Promise((res) => setTimeout(res, RETRY_INTERVAL_MS));
          waited += RETRY_INTERVAL_MS;
        }
      }

      const presignedUrl = await this.awsS3Service.getPresignedUrl(key, 3600);
      const response = await fetch(presignedUrl);
      if (!response.ok)
        throw new Error(`Failed to fetch file: ${response.status}`);

      const arrayBuffer = await response.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);

      if (key.endsWith('.pdf')) {
        const data = await pdfParse(buffer);
        return data.text;
      } else if (key.endsWith('.docx')) {
        const data = await mammoth.extractRawText({ buffer });
        return data.value;
      } else {
        return buffer.toString('utf-8');
      }
    } catch (err) {
      console.error('Error extracting text from S3:', err);
      return '';
    }
  }
}
