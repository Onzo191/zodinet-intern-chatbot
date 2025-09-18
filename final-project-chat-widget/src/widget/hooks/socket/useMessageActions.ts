import { useEffect, useState } from 'react';
import { useChatStore } from '../../stores/useChatStore';
import { useSiteStore } from '../../stores/useSiteStore';
import { Socket } from 'socket.io-client';
import { Message } from '../../types/chat.types';
import { SOCKET_EVENTS } from '../../constants/socket-events.constant';
import { MessageDto, SendMessageDto } from '../../types/dto.types';
import { mapMessageDtoToMessage } from '../../mappers/message.mapper';
import { ConversationStatus } from '../../types/conversation-status.type';

const useMessageActions = (socket: Socket, clientKey: string) => {
  const { addMessage, setStatus } = useChatStore();
  const { setSite } = useSiteStore();

  const [popup, setPopup] = useState<{
    visible: boolean;
    countdown: number;
    enableValue: boolean | null;
  }>({ visible: false, countdown: 0, enableValue: null });

  useEffect(() => {
    const handleNewMessage = (dto: MessageDto) => {
      console.log('Message received:::', dto);
      const msg: Message = mapMessageDtoToMessage(dto);
      addMessage(msg);
    };

    const handleAgentEnd = () => setStatus(ConversationStatus.CLOSEDBYAGENT);

    const handleSiteUpdate = (payload: { enable: boolean; siteId: string }) => {
      if (payload.siteId !== clientKey) return;
      setPopup({ visible: true, countdown: 3, enableValue: payload.enable });
    };

    socket.on(SOCKET_EVENTS.MESSAGE.RECEIVE, handleNewMessage);
    socket.on(SOCKET_EVENTS.CONVERSATION.ENDAGENT, handleAgentEnd);
    socket.on(SOCKET_EVENTS.SITE.UPDATE, (data) => {
      handleSiteUpdate(data);
    });

    return () => {
      socket.off(SOCKET_EVENTS.MESSAGE.RECEIVE, handleNewMessage);
      socket.off(SOCKET_EVENTS.CONVERSATION.ENDAGENT, handleAgentEnd);
      socket.off(SOCKET_EVENTS.SITE.UPDATE, handleSiteUpdate);
    };
  }, [addMessage, setStatus, clientKey]);

  // countdown effect
  useEffect(() => {
    if (!popup.visible) return;
    if (popup.countdown <= 0 && popup.enableValue !== null) {
      setSite(popup.enableValue);
      setPopup({ visible: false, countdown: 0, enableValue: null });
      return;
    }

    const timer = setTimeout(() => {
      setPopup((p) => ({ ...p, countdown: p.countdown - 1 }));
    }, 1000);

    return () => clearTimeout(timer);
  }, [popup, setSite]);

  const sendMessage = (msg: SendMessageDto) => {
    const { status } = useChatStore.getState();
    if (
      status === ConversationStatus.CLOSEDBYAGENT ||
      status === ConversationStatus.CLOSEDBYVISITOR
    ) {
      console.warn('Cannot send message. Conversation is closed.');
      return;
    }
    socket.emit(SOCKET_EVENTS.MESSAGE.SEND, msg);
  };

  const reactToMessage = ({
    status,
    messageId,
  }: {
    status: 'like' | 'dislike' | 'unlike' | 'undislike';
    messageId: string;
  }) => {
    socket.emit(SOCKET_EVENTS.CHAT.MESSAGE_REACT, { status, messageId });
  };

  return { sendMessage, reactToMessage, popup };
};

export default useMessageActions;
