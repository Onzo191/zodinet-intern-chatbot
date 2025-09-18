import { Socket } from 'socket.io-client';
import { SOCKET_EVENTS } from '../../constants/socket-events.constant';
import { useChatStore } from '../../stores/useChatStore';
import { HandoverStatus } from '../../types/conversation-status.type';
import { useEffect } from 'react';

const useConversationActions = (socket: Socket) => {
  const { setHandoverStatus } = useChatStore();

  useEffect(() => {
    const handleConversationUnassigned = () => {
      setHandoverStatus(HandoverStatus.UNASSIGNED);
    };
    const handleConversationAssigned = () => {
      setHandoverStatus(HandoverStatus.AGENT);
    };
    socket.on(
      SOCKET_EVENTS.CONVERSATION.UNASSIGNED,
      handleConversationUnassigned,
    );
    socket.on(SOCKET_EVENTS.CONVERSATION.ASSIGNED, handleConversationAssigned);
    return () => {
      socket.off(
        SOCKET_EVENTS.CONVERSATION.UNASSIGNED,
        handleConversationUnassigned,
      );
      socket.off(
        SOCKET_EVENTS.CONVERSATION.ASSIGNED,
        handleConversationAssigned,
      );
    };
  });

  const joinConversation = (conversationId: string) => {
    socket.emit(SOCKET_EVENTS.CONVERSATION.JOIN, conversationId);
  };

  const leaveConversationRoom = (conversationId: string) => {
    socket.emit(SOCKET_EVENTS.CONVERSATION.LEAVE, conversationId);
  };

  const endConversation = (conversationId: string) => {
    socket.emit(SOCKET_EVENTS.CONVERSATION.ENDVISITOR, conversationId);
  };

  const createConversationSocket = (conversationId: string) => {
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
