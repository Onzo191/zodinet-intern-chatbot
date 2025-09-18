import {
  IsOptional,
  IsString,
  IsEnum,
  IsArray,
  IsDate,
  IsBoolean,
  IsUUID,
  MaxLength,
  IsEmail,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ConversationStatus } from 'src/common/enums/conversation-status.enum';
import { ConversationHandoverStatus } from 'src/common/enums/conversation-handover-status.enum';
import { IConversationFeedback } from '../../../common/interfaces/conversation-feedback.interface';

export class UpdateConversationDTO {
  @IsOptional()
  @IsString()
  @MaxLength(255)
  visitorName?: string;

  @IsOptional()
  @IsEmail()
  visitorEmail?: string;

  @IsOptional()
  @IsEnum(ConversationStatus)
  status?: ConversationStatus;

  @IsOptional()
  @IsEnum(ConversationHandoverStatus)
  handoverStatus?: ConversationHandoverStatus;

  @IsOptional()
  @IsUUID()
  assignedAgentId?: string;

  @IsOptional()
  @Type(() => Date)
  @IsDate()
  unassignedAt?: Date;

  @IsOptional()
  @Type(() => Date)
  @IsDate()
  lastMessageAt?: Date;

  @IsOptional()
  @Type(() => Date)
  @IsDate()
  closedAt?: Date;

  @IsOptional()
  @IsBoolean()
  archived?: boolean;

  @IsOptional()
  @IsDate()
  lastSummarizedAt?: Date;

  @IsOptional()
  @Type(() => Date)
  @IsDate()
  archivedAt?: Date;

  @IsOptional()
  @IsString()
  summary?: string;

  @IsOptional()
  @IsString()
  feedback?: IConversationFeedback;

  @IsOptional()
  @IsUUID()
  siteId?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  topicTags?: string[];
}
