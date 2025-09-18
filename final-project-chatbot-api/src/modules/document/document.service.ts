import { Mapper } from '@automapper/core';
import { InjectMapper } from '@automapper/nestjs';
import { InjectQueue } from '@nestjs/bull';
import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Queue } from 'bull';
import { DocumentStatus } from 'src/common/enums/document-status.enum';
import { In, Repository } from 'typeorm';
import { Site } from '../site/entities/site.entity';
import { SiteService } from '../site/site.service';
import { CreateDocumentDTO } from './dto/create-document.dto';
import { DocumentDTO } from './dto/document.dto';
import { UpdateDocumentDTO } from './dto/update-document.dto';
import { Document } from './entities/document.entity';

import { S3 } from '@aws-sdk/client-s3';
import * as path from 'path';

import 'dotenv/config';
import { paginate, Paginated, PaginateQuery } from 'nestjs-paginate';
import { AwsS3Service } from 'src/common/aws/aws.service';
import {
  JOB,
  MQ_JOB_NAMES,
  MQ_QUEUE_NAMES,
} from '../../common/constants/mq.constants';
import { EmbeddingStatus } from '../../common/enums/document-embedding-status.enum';
import { UserRole } from '../../common/enums/user-role.enum';
import { IJwtPayload } from '../../common/interfaces/jwt-payload.interface';
import { CrawlResponseDto } from '../crawler/dto';
import { UserDTO } from '../user/dto/user.dto';
import { UserService } from '../user/user.service';
import { KnowledgeBaseChunk } from '../knowledge-base-chunk/entities/knowledge-base-chunk.entity';

@Injectable()
export class DocumentService {
  constructor(
    @InjectRepository(Document)
    private readonly documentRepository: Repository<Document>,
    private readonly siteService: SiteService,
    private readonly userService: UserService,
    @InjectQueue(MQ_QUEUE_NAMES.DOCUMENT) private readonly documentQueue: Queue,
    @Inject('AWS_S3') private readonly s3Client: S3,
    private readonly awsS3Service: AwsS3Service,

    @InjectMapper()
    private readonly mapper: Mapper,
  ) {
    this.documentQueue.on('waiting', (jobId) =>
      console.log('Job waiting in queue:', jobId),
    );
    this.documentQueue.on('active', (job) =>
      console.log('Job active:', job.id),
    );
    this.documentQueue.on('completed', (job) =>
      console.log('Job completed:', job.id),
    );
    this.documentQueue.on('failed', (job, err) =>
      console.error('Job failed:', job.id, err),
    );
  }

  async findByIds(ids: string[]): Promise<Document[]> {
    if (!ids?.length) return [];

    const documents = await this.documentRepository.find({
      where: { id: In(ids) },
    });

    if (documents.length !== ids.length) {
      const foundIds = documents.map((d) => d.id);
      const missingIds = ids.filter((id) => !foundIds.includes(id));
      throw new NotFoundException(
        `Documents not found: ${missingIds.join(', ')}`,
      );
    }

    return documents;
  }

  public async handleUploadDocument(
    file: Express.Multer.File,
    siteId: string,
  ): Promise<Document> {
    const site = await this.siteService.findOne(siteId);
    if (!site) {
      throw new NotFoundException(`Site with id ${siteId} not found`);
    }

    const type = path.extname(file.originalname).slice(1).toUpperCase();
    const title = file.originalname;

    const s3Key = `documents/${Date.now()}_${file.originalname}`;

    const { PutObjectCommand } = await import('@aws-sdk/client-s3');
    await this.s3Client.send(
      new PutObjectCommand({
        Bucket: process.env.AWS_S3_BUCKET_NAME!,
        Key: s3Key,
        Body: file.buffer,
        // ACL: 'public-read',
        ContentType: file.mimetype,
      }),
    );

    // const filePath = `https://${process.env.AWS_S3_BUCKET_NAME}.s3.amazonaws.com/${s3Key}`;

    const newDoc = this.documentRepository.create({
      title,
      filePath: s3Key,
      type,
      status: DocumentStatus.PENDING,
      uploadedAt: new Date(),
      site,
    });

    const savedDoc = await this.documentRepository.save(newDoc);
    await this.documentQueue.isReady();

    console.log('Document saved:', savedDoc.id);

    const job = await this.documentQueue.add(MQ_JOB_NAMES.PROCESS, {
      documentId: savedDoc.id,
      filePath: savedDoc.filePath,
      siteId: siteId,
    });
    console.log('Job added to queue:', job);

    return savedDoc;
  }

  // =========  start:crawler - create document  ========= //
  public async createDocumentFromCrawl(siteId: string, data: CrawlResponseDto) {
    const site = await this.siteService.findOne(siteId);
    if (!site) {
      throw new NotFoundException(`Site with id ${siteId} not found`);
    }

    let doc = await this.documentRepository.findOne({
      where: { site: { id: siteId }, title: data.url, type: 'URL' },
      relations: ['chunks'],
    });

    if (doc) {
      if (doc.chunks && doc.chunks.length > 0) {
        await this.documentRepository.manager
          .getRepository(KnowledgeBaseChunk)
          .delete({ documentId: doc.id });
      }

      // if (doc.filePath !== data.pdfS3Key) {
      //   try {
      //     await this.awsS3Service.deleteObject(doc.filePath);
      //   } catch (error) {
      //     console.error('Error deleting S3 object:', error);
      //   }
      // }

      await this.documentRepository.update(doc.id, {
        status: DocumentStatus.READY,
      });

      await this.documentQueue.add(JOB.DOCUMENT.PROCESS_CRAWLER, {
        siteId,
        docId: doc.id,
        data,
      });
      return doc;
    }

    doc = this.documentRepository.create({
      title: data.url,
      type: 'URL',
      filePath: data.pdfS3Key || '',
      status: DocumentStatus.READY,
      uploadedAt: new Date(),
      site,
    });

    const savedDoc = await this.documentRepository.save(doc);
    await this.documentQueue.add(JOB.DOCUMENT.PROCESS_CRAWLER, {
      siteId,
      docId: savedDoc.id,
      data,
    });
    return savedDoc;
  }
  // =========  end:crawler - create document  ========= //

  public async create(
    createDocumentDTO: CreateDocumentDTO,
  ): Promise<DocumentDTO> {
    const site = await this.siteService.findOne(createDocumentDTO.siteId);
    if (!site) {
      throw new NotFoundException(
        `Site with ID ${createDocumentDTO.siteId} not found`,
      );
    }
    const doc = this.documentRepository.create({
      title: createDocumentDTO.title?.trim(),
      filePath: createDocumentDTO.filePath?.trim() || '',
      status: DocumentStatus.PENDING,
      type: createDocumentDTO.type?.trim(),
      site,
    });

    const savedDoc = await this.documentRepository.save(doc);

    return this.mapper.map(savedDoc, Document, DocumentDTO);
  }

  public async findAll(
    query: PaginateQuery,
    userToken: IJwtPayload,
  ): Promise<Paginated<DocumentDTO>> {
    const user: UserDTO = await this.userService.findOne(userToken.id);

    const result = await paginate<Document>(query, this.documentRepository, {
      sortableColumns: [
        'id',
        'title',
        'type',
        'filePath',
        'status',
        'embeddingStatus',
        'uploadedAt',
        'processedAt',
        'createdAt',
        'updatedAt',
      ],
      searchableColumns: ['title', 'type', 'filePath'],
      filterableColumns: {
        id: true,
        title: true,
        type: true,
        filePath: true,
        status: true,
        embeddingStatus: true,
        'site.name': true,
        'site.url': true,
      },
      defaultSortBy: [['createdAt', 'DESC']],
      relations: ['site', 'chunks'],
    });

    let filteredData = result.data;
    if (user.role === UserRole.AGENT || user.role === UserRole.ADMIN) {
      filteredData = filteredData.filter(
        (doc) => doc.site.organizationId === user.organization?.id,
      );
    }
    // else if (user.role === UserRole.ADMIN) {
    //   const siteIds = user.sites?.map((s) => s.id) || [];
    //   filteredData = filteredData.filter((doc) => siteIds.includes(doc.siteId));
    // }

    const data: DocumentDTO[] = [];
    for (const doc of filteredData) {
      const dto = this.mapper.map(doc, Document, DocumentDTO);

      if (doc.filePath) {
        dto.filePath = await this.awsS3Service.getPresignedUrl(doc.filePath);
      }

      data.push(dto);
    }

    return {
      ...result,
      data,
    } as Paginated<DocumentDTO>;
  }

  public async findOne(id: string): Promise<DocumentDTO> {
    const document = await this.documentRepository.findOne({
      where: { id },
      relations: ['site', 'chunks'],
    });

    if (!document) {
      throw new NotFoundException(`Document with id ${id} not found`);
    }

    const dto = this.mapper.map(document, Document, DocumentDTO);

    if (document.filePath) {
      dto.filePath = await this.awsS3Service.getPresignedUrl(document.filePath);
    }

    return dto;
  }

  public async update(
    id: string,
    updateDocumentDTO: UpdateDocumentDTO,
  ): Promise<DocumentDTO> {
    const document = await this.documentRepository.findOne({ where: { id } });
    if (!document) {
      throw new NotFoundException(`Document with id ${id} not found`);
    }

    if (updateDocumentDTO.siteId) {
      const site = await this.siteService.findOne(updateDocumentDTO.siteId);
      if (!site) {
        throw new NotFoundException(
          `Site with id ${updateDocumentDTO.siteId} not found`,
        );
      }
      document.site = { id: site.id } as Site;
    }

    Object.assign(document, updateDocumentDTO);

    const updated = await this.documentRepository.save(document);
    return this.mapper.map(updated, Document, DocumentDTO);
  }

  public async remove(id: string): Promise<{ id: string }> {
    const document = await this.documentRepository.findOne({ where: { id } });
    if (!document) {
      throw new NotFoundException(`Document with id ${id} not found`);
    }
    await this.documentRepository.remove(document);
    return { id };
  }

  public async updateDocumentStatus(
    id: string,
    status: DocumentStatus,
    processedAt?: Date,
  ) {
    const result = await this.documentRepository.update(id, {
      status,
      processedAt,
    });
    if (result.affected === 0) {
      throw new NotFoundException(`Document ID ${id} not found`);
    }
  }

  public async updateEmbeddingStatus(
    id: string,
    embeddingStatus: EmbeddingStatus,
  ): Promise<void> {
    const result = await this.documentRepository.update(id, {
      embeddingStatus,
    });
    if (result.affected === 0) {
      throw new NotFoundException(`Document ID ${id} not found`);
    }
  }

  public async getByIdWithSiteOwner(documentId: string) {
    const doc = await this.documentRepository.findOne({
      where: { id: documentId },
      relations: ['site', 'site.owner'],
    });

    if (!doc || !doc.site?.owner) {
      throw new NotFoundException('Document, Site or Owner not found');
    }

    return doc;
  }

  public async getDownloadUrl(documentId: string): Promise<string> {
    const document = await this.documentRepository.findOne({
      where: { id: documentId },
    });

    if (!document) {
      throw new NotFoundException(`Document with id ${documentId} not found`);
    }

    if (!document.filePath) {
      throw new NotFoundException(`Document ${documentId} has no file path`);
    }

    return this.awsS3Service.getPresignedUrl(document.filePath);
  }
}
