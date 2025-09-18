import { SenderType } from "@/types";
import { SendMessageDto } from "@/types/chatbot-behavior/dto.types";
import { createConversation, CreateConversationDTO } from "./conversation";

export interface ConversationHandlerProps {
  clientKey: string;
  visitorName: string;
  visitorEmail: string;
  initialMessage: string;
  onConversationCreated: (conversationId: string) => void;
  onMessageSend: (message: SendMessageDto) => void;
  onJoinConversation: (conversationId: string) => void;
  onCreateConversationSocket: (conversationId: string) => void;
}

export async function handleCreateConversation({
  clientKey,
  visitorName,
  visitorEmail,
  initialMessage,
  onConversationCreated,
  onMessageSend,
  onJoinConversation,
  onCreateConversationSocket,
}: ConversationHandlerProps): Promise<void> {
  // Check if in preview mode and get hardcoded preview data
  const previewMode =
    typeof window !== "undefined" &&
    window.location.pathname.includes("/sites/") &&
    window.location.pathname.includes("/preview");

  // In preview mode, use hardcoded constants for name/email
  const finalVisitorName = previewMode ? "Admin Preview Test" : visitorName;
  const finalVisitorEmail = previewMode
    ? "admin.preview.test@company.com"
    : visitorEmail;

  // Validation: In preview mode only check message, in normal mode check all fields
  if (previewMode) {
    if (!initialMessage.trim()) {
      throw new Error("Please enter a message to start the conversation");
    }
  } else {
    if (!finalVisitorName.trim() || !finalVisitorEmail.trim()) {
      throw new Error("Please fill in all fields");
    }
  }

  const siteId = clientKey;
  if (!siteId) {
    throw new Error("Cannot detect siteId for this url");
  }

  const dto: CreateConversationDTO = {
    visitorName: finalVisitorName,
    visitorEmail: finalVisitorEmail,
    siteId,
  };

  console.log("Creating conversation DTO:", dto);

  const conversationId = await createConversation(dto);

  onConversationCreated(conversationId);

  onJoinConversation(conversationId);
  onCreateConversationSocket(conversationId);

  if (initialMessage.trim()) {
    const userMessage: SendMessageDto = {
      content: initialMessage.trim(),
      conversationId,
      senderType: SenderType.VISITOR,
    };
    onMessageSend(userMessage);
  }
}
