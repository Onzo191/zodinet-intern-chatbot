import { createConversation, CreateConversationDTO } from './conversation';

export interface ConversationHandlerProps {
  clientKey: string;
  visitorName: string;
  visitorEmail: string;
  onConversationCreated: (conversationId: string) => void;
  onJoinConversation: (conversationId: string) => void;
  onCreateConversationSocket: (conversationId: string) => void;
}

export async function handleCreateConversation({
  clientKey,
  visitorName,
  visitorEmail,
  onConversationCreated,
  onJoinConversation,
  onCreateConversationSocket,
}: ConversationHandlerProps): Promise<string> {
  if (!visitorName.trim() || !visitorEmail.trim()) {
    throw new Error('Please fill in all fields');
  }

  const siteId = clientKey;
  if (!siteId) {
    throw new Error('Cannot detect siteId for this url');
  }

  const dto: CreateConversationDTO = {
    visitorName,
    visitorEmail,
    siteId,
  };

  console.log('Creating conversation DTO:', dto);

  const conversationId = await createConversation(dto);

  onConversationCreated(conversationId);
  onJoinConversation(conversationId);
  onCreateConversationSocket(conversationId);

  return conversationId;

  // if (initialMessage.trim()) {
  //   const userMessage: SendMessageDto = {
  //     content: initialMessage.trim(),
  //     conversationId,
  //     senderType: SenderType.VISITOR,
  //   };
  //   onMessageSend(userMessage);
  // }
}
