import { useEffect } from 'react';
import SocketManager from '../socket';
import useMessageActions from './socket/useMessageActions';
import useConversationActions from './socket/useConversationActions';
import useChatbotStatusSocket from './socket/useChatbotStatusSocket';
import { useChatStore } from '../stores/useChatStore';
import { useSiteStore } from '../stores/useSiteStore';

const useSocket = (clientKey: string): SocketApi => {
  const { currentConversationId } = useChatStore();
  const { setSite } = useSiteStore.getState();

  useEffect(() => {
    const socket = SocketManager.getInstance();

    const handleConnect = () => {
      console.log('connect');
      if (currentConversationId !== '') {
        joinConversation(currentConversationId);
      }
      setSite(true);
    };

    const handleDisconnect = () => {
      console.log('disconnect');
      setSite(false);
    };

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);

    return () => {
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
    };
  }, [currentConversationId]);

  const socket = SocketManager.getInstance();

  useChatbotStatusSocket(socket);
  const { sendMessage, reactToMessage, popup } = useMessageActions(
    socket,
    clientKey,
  );
  const {
    joinConversation,
    endConversation,
    leaveConversationRoom,
    createConversationSocket,
  } = useConversationActions(socket);

  return {
    sendMessage,
    reactToMessage,
    joinConversation,
    endConversation,
    leaveConversationRoom,
    createConversationSocket,
    popup,
  };
};

export interface SocketApi {
  sendMessage: ReturnType<typeof useMessageActions>['sendMessage'];
  reactToMessage: ReturnType<typeof useMessageActions>['reactToMessage'];
  joinConversation: ReturnType<
    typeof useConversationActions
  >['joinConversation'];
  endConversation: ReturnType<typeof useConversationActions>['endConversation'];
  leaveConversationRoom: ReturnType<
    typeof useConversationActions
  >['leaveConversationRoom'];
  createConversationSocket: ReturnType<
    typeof useConversationActions
  >['createConversationSocket'];
  popup: ReturnType<typeof useMessageActions>['popup'];
}

export default useSocket;
