import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsString } from 'class-validator';

export class UpdateTopicTagsDTO {
  @ApiProperty({
    example: ['billing', 'complaint'],
    description: 'List of topic tags for the conversation',
    isArray: true,
    type: String,
  })
  @IsArray()
  @IsString({ each: true })
  topicTags: string[];
}
