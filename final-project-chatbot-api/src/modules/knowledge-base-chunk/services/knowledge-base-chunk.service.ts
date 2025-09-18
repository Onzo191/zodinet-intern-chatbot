import {
  forwardRef,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { KnowledgeBaseChunk } from '../entities/knowledge-base-chunk.entity';
import { CreateKnowledgeBaseChunkDTO } from '../dto/create-knowledge-base-chunk.dto';
import { UpdateKnowledgeBaseChunkDTO } from '../dto/update-knowledge-base-chunk.dto';
import { SiteService } from '../../site/site.service';
import { DocumentService } from '../../document/document.service';
import { paginate, Paginated, PaginateQuery } from 'nestjs-paginate';
import { SearchSimilarResult } from 'src/common/interfaces/similar-search.interface';
import { IJwtPayload } from '../../../common/interfaces/jwt-payload.interface';
import { UserRole } from '../../../common/enums/user-role.enum';
import { UserDTO } from '../../user/dto/user.dto';
import { UserService } from '../../user/user.service';

@Injectable()
export class KnowledgeBaseChunkService {
  constructor(
    @InjectRepository(KnowledgeBaseChunk)
    private readonly chunkRepository: Repository<KnowledgeBaseChunk>,
    private readonly siteService: SiteService,
    @Inject(forwardRef(() => DocumentService))
    private readonly documentService: DocumentService,
    private readonly userService: UserService,
  ) {}

  public async create(dto: CreateKnowledgeBaseChunkDTO) {
    const site = await this.siteService.findOne(dto.siteId);
    if (!site)
      throw new NotFoundException(`Site with ID ${dto.siteId} not found`);

    const document = await this.documentService.findOne(dto.documentId);
    if (!document)
      throw new NotFoundException(
        `Document with ID ${dto.documentId} not found`,
      );

    const chunk = this.chunkRepository.create({
      ...dto,
      site,
      document,
    });
    const saved = await this.chunkRepository.save(chunk);
    return saved;
  }

  public async findAll(
    query: PaginateQuery,
    userToken: IJwtPayload,
  ): Promise<Paginated<KnowledgeBaseChunk>> {
    const user: UserDTO = await this.userService.findOne(userToken.id);

    const queryBuilder = this.chunkRepository
      .createQueryBuilder('chunk')
      .leftJoinAndSelect('chunk.site', 'site')
      .leftJoinAndSelect('site.organization', 'organization')
      .leftJoinAndSelect('chunk.document', 'document');

    if (user.role === UserRole.AGENT || user.role === UserRole.ADMIN) {
      if (!user.organization?.id) {
        throw new Error('AGENT/ADMIN user must have organizationId');
      }
      queryBuilder.andWhere('organization.id = :orgId', {
        orgId: user.organizationId,
      });
    }
    // else if (user.role === UserRole.ADMIN) {
    //   const siteIds = user.sites?.map((s) => s.id) || [];
    //   if (siteIds.length > 0) {
    //     queryBuilder.andWhere('chunk.siteId IN (:...siteIds)', { siteIds });
    //   } else {
    //     queryBuilder.andWhere('1=0');
    //   }
    // }

    return paginate<KnowledgeBaseChunk>(query, queryBuilder, {
      sortableColumns: ['id', 'chunkIndex', 'createdAt', 'updatedAt'],
      searchableColumns: ['content'],
      filterableColumns: {
        id: true,
        chunkIndex: true,
        'site.name': true,
        'document.title': true,
      },
      defaultSortBy: [['createdAt', 'DESC']],
      relations: ['site', 'document'],
    });
  }

  public async findOne(id: string) {
    const chunk = await this.chunkRepository.findOne({
      where: { id },
      relations: ['site', 'document'],
    });
    if (!chunk) throw new NotFoundException(`Chunk with ID ${id} not found`);
    return chunk;
  }

  public async update(id: string, dto: UpdateKnowledgeBaseChunkDTO) {
    const chunk = await this.chunkRepository.findOne({
      where: { id },
      relations: ['site', 'document'],
    });
    if (!chunk) throw new NotFoundException(`Chunk with ID ${id} not found`);

    if (dto.siteId) {
      const site = await this.siteService.findOne(dto.siteId);
      if (!site)
        throw new NotFoundException(`Site with ID ${dto.siteId} not found`);
      chunk.siteId = site.id;
    }

    if (dto.documentId) {
      const document = await this.documentService.findOne(dto.documentId);
      if (!document)
        throw new NotFoundException(
          `Document with ID ${dto.documentId} not found`,
        );
      chunk.documentId = document.id;
    }

    Object.assign(chunk, dto);
    const updated = await this.chunkRepository.save(chunk);

    return updated;
  }

  public async remove(id: string) {
    const chunk = await this.chunkRepository.findOne({ where: { id } });
    if (!chunk) throw new NotFoundException(`Chunk with ID ${id} not found`);
    await this.chunkRepository.remove(chunk);
    return id;
  }

  public async countByDocumentId(documentId: string): Promise<number> {
    return this.chunkRepository.count({
      where: { documentId },
    });
  }

  async searchSimilar(params: {
    queryEmbedding: number[];
    siteId?: string;
    topK?: number;
    minSimilarity?: number;
  }): Promise<SearchSimilarResult[]> {
    const { queryEmbedding, siteId, topK = 5, minSimilarity } = params;

    // Convert embedding array to string for Postgres vector type
    const embeddingStr = `[${queryEmbedding.join(',')}]`;

    const qb = this.chunkRepository
      .createQueryBuilder('kbc')
      .addSelect(
        '1 - (kbc.embedding <=> :queryEmbedding::vector)',
        'similarity',
      )
      .setParameter('queryEmbedding', embeddingStr);

    if (siteId) {
      qb.andWhere('kbc.site_id = :siteId', { siteId });
    }

    if (typeof minSimilarity === 'number') {
      const maxDistance = 1 - minSimilarity;
      qb.andWhere(
        '(kbc.embedding <=> :queryEmbedding::vector) <= :maxDistance',
        {
          maxDistance,
        },
      );
    }

    qb.orderBy('kbc.embedding <=> :queryEmbedding::vector', 'ASC').limit(topK);

    const rows = await qb.getRawAndEntities();

    return rows.entities.map((entity, i) => ({
      ...entity,
      similarity: parseFloat(rows.raw[i].similarity),
    }));
  }
}
