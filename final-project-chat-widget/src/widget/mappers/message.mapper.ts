import { MessageDto } from '../types/dto.types';
import { Message } from '../types/chat.types';

export const mapMessageDtoToMessage = (dto: MessageDto): Message => {
  return {
    id: dto.id,
    conversationId: dto.conversationId,
    content: dto.content,
    senderType: dto.senderType,
    createdAt: new Date(dto.createdAt),
    metadata: dto.metadata,
  };
};

export const mapMessageDtosToMessages = (dtos: MessageDto[]): Message[] => {
  return dtos.map(mapMessageDtoToMessage);
};
