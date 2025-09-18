import { ApiProperty } from '@nestjs/swagger';

export class CreateAuditLogDTO {
  @ApiProperty({ example: 'CREATE', description: 'Action performed' })
  action: string;

  @ApiProperty({ example: 'User', description: 'Entity name' })
  entity: string;

  @ApiProperty({ example: '123', required: false })
  entityId?: string;

  @ApiProperty({ example: { name: 'Old Name' }, required: false })
  oldValue?: any;

  @ApiProperty({ example: { name: 'New Name' }, required: false })
  newValue?: any;
}
