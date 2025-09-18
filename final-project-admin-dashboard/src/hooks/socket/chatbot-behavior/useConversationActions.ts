import { SOCKET_EVENTS } from "@/constants/socket-events";
import { useChatStore } from "@/store/chatbot-behavior/useChatStore";
import { ConversationHandoverStatus } from "@/types";
import { useEffect } from "react";
import { Socket } from "socket.io-client";

const useConversationActions = (socket: Socket) => {
  const { setHandoverStatus } = useChatStore();

  useEffect(() => {
    if (!socket) return;

    const handleConversationUnassigned = () => {
      setHandoverStatus(ConversationHandoverStatus.UNASSIGNED);
    };
    const handleConversationAssigned = () => {
      setHandoverStatus(ConversationHandoverStatus.AGENT);
    };
    socket.on(
      SOCKET_EVENTS.CONVERSATION.UNASSIGNED,
      handleConversationUnassigned
    );
    socket.on(SOCKET_EVENTS.CONVERSATION.ASSIGNED, handleConversationAssigned);
    return () => {
      socket.off(
        SOCKET_EVENTS.CONVERSATION.UNASSIGNED,
        handleConversationUnassigned
      );
      socket.off(
        SOCKET_EVENTS.CONVERSATION.ASSIGNED,
        handleConversationAssigned
      );
    };
  });

  const joinConversation = (conversationId: string) => {
    if (!socket) return;
    socket.emit(SOCKET_EVENTS.CONVERSATION.JOIN, conversationId);
  };

  const leaveConversationRoom = (conversationId: string) => {
    if (!socket) {
      console.warn("Cannot leave conversation. Socket not connected.");
      return;
    }
    socket.emit(SOCKET_EVENTS.CONVERSATION.LEAVE, conversationId);
  };

  const endConversation = (conversationId: string) => {
    if (!socket) {
      console.warn("Cannot end conversation. Socket not connected.");
      return;
    }
    socket.emit(SOCKET_EVENTS.CONVERSATION.ENDVISITOR, conversationId);
  };

  const createConversationSocket = (conversationId: string) => {
    if (!socket) {
      console.warn("Cannot create conversation socket. Socket not connected.");
      return;
    }
    socket.emit(SOCKET_EVENTS.CONVERSATION.NEW, {
      conversationId: conversationId,
    });
  };
  return {
    joinConversation,
    endConversation,
    leaveConversationRoom,
    createConversationSocket,
  };
};

export default useConversationActions;
