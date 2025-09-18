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
  };
};

export type ChatbotStreamingChunk = {
  conversationId: string;
  chunk: string;
};
