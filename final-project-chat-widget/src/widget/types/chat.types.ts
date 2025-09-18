import { SenderType } from '../enums';

export type Message = {
  id: string;
  conversationId: string;
  content: string;
  senderType: SenderType;
  createdAt: Date;
  metadata: {
    image?: {
      filename: string;
      key: string;
      url: string;
    };
    reaction?: {
      like: boolean;
      dislike: boolean;
    };
  };
};

export type ChatbotStreamingChunk = {
  conversationId: string;
  chunk: string;
};
