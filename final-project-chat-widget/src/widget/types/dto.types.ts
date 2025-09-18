import { SenderType } from '../enums';

export type MessageDto = {
  id: string;
  content: string;
  senderType: SenderType;
  senderId: string | null;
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
  conversationId: string;
  createdAt: string;
  updatedAt: string;
};

export type SendMessageDto = {
  conversationId: string;
  content: string;
  senderType: SenderType;
  senderId?: string;
  metadata?: {
    [key: string]: any;
  };
};
