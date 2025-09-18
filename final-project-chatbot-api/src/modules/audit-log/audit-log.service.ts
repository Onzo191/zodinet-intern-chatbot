import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditLog } from './entities/audit-log.entity';
import { CreateAuditLogDTO } from './dto/create-audit-log.dto';
import { UpdateAuditLogDTO } from './dto/update-audit-log.dto';
import { paginate, Paginated, PaginateQuery } from 'nestjs-paginate';

@Injectable()
export class AuditLogService {
  constructor(
    @InjectRepository(AuditLog)
    private readonly auditLogRepository: Repository<AuditLog>,
  ) {}

  public async create(dto: CreateAuditLogDTO) {
    const auditLog = this.auditLogRepository.create(dto);
    const saved = await this.auditLogRepository.save(auditLog);
    return saved;
  }

  public async findAll(query: PaginateQuery): Promise<Paginated<AuditLog>> {
    const result = await paginate<AuditLog>(query, this.auditLogRepository, {
      sortableColumns: ['id', 'action', 'entity', 'entityId', 'createdAt'],
      searchableColumns: ['action', 'entity', 'entityId'],
      filterableColumns: {
        action: true,
        entity: true,
        entityId: true,
      },
      defaultSortBy: [['createdAt', 'DESC']],
    });

    return result;
  }

  public async findOne(id: string) {
    const auditLog = await this.auditLogRepository.findOne({ where: { id } });
    if (!auditLog) {
      throw new NotFoundException(`AuditLog with id ${id} not found`);
    }
    return auditLog;
  }

  public async update(id: string, dto: UpdateAuditLogDTO) {
    const auditLog = await this.auditLogRepository.findOne({ where: { id } });
    if (!auditLog) {
      throw new NotFoundException(`AuditLog with id ${id} not found`);
    }
    Object.assign(auditLog, dto);
    const updated = await this.auditLogRepository.save(auditLog);
    return updated;
  }

  public async remove(id: string) {
    const result = await this.auditLogRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`AuditLog with id ${id} not found`);
    }
    return id;
  }
}
