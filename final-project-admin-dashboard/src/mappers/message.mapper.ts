import { Message } from "@/types/chatbot-behavior/chat.types";
import { MessageDto } from "@/types/chatbot-behavior/dto.types";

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
