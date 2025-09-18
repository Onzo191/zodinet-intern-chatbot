import { ApiProperty } from '@nestjs/swagger';
import { IsUUID, IsOptional, IsString, IsInt, IsObject } from 'class-validator';

export class CreateKnowledgeBaseChunkDTO {
  @ApiProperty()
  @IsUUID()
  siteId: string;

  @ApiProperty()
  @IsUUID()
  documentId: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  content?: string;

  @ApiProperty({ required: false, type: [Number] })
  @IsOptional()
  embedding?: number[];

  @ApiProperty({ required: false })
  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsInt()
  chunkIndex?: number;
}
