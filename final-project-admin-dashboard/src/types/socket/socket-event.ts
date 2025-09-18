import { SOCKET_EVENTS } from "@/constants/socket-events";
import {
  AssignConversationRequest,
  ReassignConversationRequest,
} from "@/hooks/socket/use-chat-socket";
import { DocumentEventData, NotificationEventData } from "../event-data";

export interface ServerToClientEvents {
  [SOCKET_EVENTS.CONVERSATION.JOIN]: (data: any) => void;
  [SOCKET_EVENTS.CONVERSATION.NEW]: (data: any) => void;
  [SOCKET_EVENTS.CONVERSATION.LEAVE]: (data: any) => void;
  [SOCKET_EVENTS.CONVERSATION.ASSIGNED]: (data: NotificationEventData) => void;
  [SOCKET_EVENTS.CONVERSATION.UNASSIGNED]: (
    data: NotificationEventData
  ) => void;
  [SOCKET_EVENTS.CONVERSATION.REASSIGNED]: (
    data: NotificationEventData
  ) => void;
  [SOCKET_EVENTS.CONVERSATION.ENDAGENT]: (data: any) => void;
  [SOCKET_EVENTS.CONVERSATION.ENDVISITOR]: (data: any) => void;

  [SOCKET_EVENTS.MESSAGE.NEW]: (data: any) => void;
  [SOCKET_EVENTS.MESSAGE.RECEIVE]: (data: any) => void;
  [SOCKET_EVENTS.MESSAGE.BOTRECEIVE]: (data: any) => void;

  [SOCKET_EVENTS.TYPING.START]: (data: any) => void;
  [SOCKET_EVENTS.TYPING.STOP]: (data: any) => void;

  [SOCKET_EVENTS.DOCUMENT.EMBEDDING.PENDING]: (data: DocumentEventData) => void;
  [SOCKET_EVENTS.DOCUMENT.EMBEDDING.PROCESSING]: (
    data: DocumentEventData
  ) => void;
  [SOCKET_EVENTS.DOCUMENT.EMBEDDING.COMPLETED]: (
    data: DocumentEventData
  ) => void;
  [SOCKET_EVENTS.DOCUMENT.EMBEDDING.FAILED]: (data: DocumentEventData) => void;

  [SOCKET_EVENTS.DOCUMENT.UPLOAD.PENDING]: (data: DocumentEventData) => void;
  [SOCKET_EVENTS.DOCUMENT.UPLOAD.PROCESSING]: (data: DocumentEventData) => void;
  [SOCKET_EVENTS.DOCUMENT.UPLOAD.READY]: (data: DocumentEventData) => void;
  [SOCKET_EVENTS.DOCUMENT.UPLOAD.FAILED]: (data: DocumentEventData) => void;

  [SOCKET_EVENTS.NOTIFICATION.NEW]: (
    notification: NotificationEventData
  ) => void;

  // Chatbot events
  [SOCKET_EVENTS.CHATBOT.STREAMING]: (data: any) => void;

  [SOCKET_EVENTS.TABLE.NEW]: (data: any) => void;

  // ===== crawler =====
  [SOCKET_EVENTS.CRAWLER.JOIN]: (data: any) => void;
  [SOCKET_EVENTS.CRAWLER.LEAVE]: (data: any) => void;
  [SOCKET_EVENTS.CRAWLER.PENDING]: (data: any) => void;
  [SOCKET_EVENTS.CRAWLER.PROCESSING]: (data: any) => void;
  [SOCKET_EVENTS.CRAWLER.COMPLETED]: (data: any) => void;
  [SOCKET_EVENTS.CRAWLER.FAILED]: (data: any) => void;

  // ===== user status =====
  [SOCKET_EVENTS.USER_STATUS.CHANGE]: (data: string[]) => void;
  [SOCKET_EVENTS.USER_STATUS.GET_ONLINE_USERS]: (data: string[]) => void;
}

export interface ClientToServerEvents {
  [SOCKET_EVENTS.CONVERSATION.JOIN]: (data: any) => void;
  [SOCKET_EVENTS.CONVERSATION.TAKE]: (data: any) => void;
  [SOCKET_EVENTS.CONVERSATION.ENDAGENT]: (data: any) => void;
  [SOCKET_EVENTS.CONVERSATION.ENDVISITOR]: (data: any) => void;
  [SOCKET_EVENTS.CONVERSATION.LEAVE]: (data: any) => void;
  [SOCKET_EVENTS.CONVERSATION.ASSIGN]: (
    data: AssignConversationRequest
  ) => void;
  [SOCKET_EVENTS.CONVERSATION.REASSIGN]: (
    data: ReassignConversationRequest
  ) => void;

  [SOCKET_EVENTS.MESSAGE.NEW]: (data: any) => void;
  [SOCKET_EVENTS.MESSAGE.SEND]: (data: any) => void;

  [SOCKET_EVENTS.TYPING.START]: (data: any) => void;
  [SOCKET_EVENTS.TYPING.STOP]: (data: any) => void;

  // ✅ Notification events client can emit (match backend ChatGateway)
  [SOCKET_EVENTS.NOTIFICATION.JOIN]: (organizationId: string) => void;
  [SOCKET_EVENTS.NOTIFICATION.LEAVE]: (organizationId: string) => void;
  [SOCKET_EVENTS.NOTIFICATION.MARK_READ]: (notificationId: string) => void;

  [SOCKET_EVENTS.TABLE.NEW]: (data: any) => void;
  [SOCKET_EVENTS.TABLE.JOIN_ORG]: (data: any) => void;

  // ===== crawler =====
  [SOCKET_EVENTS.CRAWLER.JOIN]: (data: any) => void;
  [SOCKET_EVENTS.CRAWLER.LEAVE]: (data: any) => void;

  // ===== user status =====
  [SOCKET_EVENTS.USER_STATUS.GET_ONLINE_USERS]: (
    organizationId: string
  ) => void;
}
