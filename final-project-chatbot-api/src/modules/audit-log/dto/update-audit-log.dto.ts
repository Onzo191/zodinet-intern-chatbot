import { PartialType } from '@nestjs/swagger';
import { CreateAuditLogDTO } from './create-audit-log.dto';

export class UpdateAuditLogDTO extends PartialType(CreateAuditLogDTO) {}
