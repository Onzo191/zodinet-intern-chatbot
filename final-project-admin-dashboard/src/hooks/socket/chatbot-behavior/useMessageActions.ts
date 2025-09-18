import { SOCKET_EVENTS } from "@/constants/socket-events";
import { mapMessageDtoToMessage } from "@/mappers/message.mapper";
import { useChatStore } from "@/store/chatbot-behavior/useChatStore";
import { useSiteStore } from "@/store/chatbot-behavior/useSiteStore";
import { ConversationStatus } from "@/types";
import { Message } from "@/types/chatbot-behavior/chat.types";
import { MessageDto, SendMessageDto } from "@/types/chatbot-behavior/dto.types";
import { useEffect } from "react";
import { Socket } from "socket.io-client";

const useMessageActions = (socket: Socket, clientKey: string) => {
  const { addMessage, setStatus } = useChatStore();
  const { setSite } = useSiteStore();

  useEffect(() => {
    const handleNewMessage = (dto: MessageDto) => {
      console.log("Message received:::", dto);
      const msg: Message = mapMessageDtoToMessage(dto);
      addMessage(msg);
    };

    const handleAgentEnd = () => setStatus(ConversationStatus.CLOSEDBYAGENT);

    const handleSiteUpdate = (enable: boolean) => {
      console.log("📡 Site updated from socket:", enable);
      setSite(enable);
    };

    socket.on(SOCKET_EVENTS.MESSAGE.RECEIVE, handleNewMessage);
    socket.on(SOCKET_EVENTS.CONVERSATION.ENDAGENT, handleAgentEnd);
    socket.on(SOCKET_EVENTS.SITE.UPDATE, handleSiteUpdate);

    return () => {
      socket.off(SOCKET_EVENTS.MESSAGE.RECEIVE, handleNewMessage);
      socket.off(SOCKET_EVENTS.CONVERSATION.ENDAGENT, handleAgentEnd);
      socket.off(SOCKET_EVENTS.SITE.UPDATE, handleSiteUpdate);
    };
  }, [addMessage, setStatus, clientKey, setSite]);

  const sendMessage = (msg: SendMessageDto) => {
    const { status } = useChatStore.getState();
    if (
      status === ConversationStatus.CLOSEDBYAGENT ||
      status === ConversationStatus.CLOSEDBYVISITOR
    ) {
      console.warn("Cannot send message. Conversation is closed.");
      return;
    }
    socket.emit(SOCKET_EVENTS.MESSAGE.SEND, msg);
  };

  return { sendMessage };
};

export default useMessageActions;
