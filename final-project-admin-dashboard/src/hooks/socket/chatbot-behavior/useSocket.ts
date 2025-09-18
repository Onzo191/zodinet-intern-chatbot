// import { SOCKET_GATEWAY, socketManager } from "@/lib/socket-manager";
import { useChatStore } from "@/store/chatbot-behavior/useChatStore";
import { useSiteStore } from "@/store/chatbot-behavior/useSiteStore";
import { useEffect } from "react";
import ChatbotSocketManager from "./chatbot-socket";
import useChatbotStatusSocket from "./useChatbotStatusSocket";
import useConversationActions from "./useConversationActions";
import useMessageActions from "./useMessageActions";

const useSocket = (clientKey: string): SocketApi => {
  const { currentConversationId } = useChatStore();
  const { setSite } = useSiteStore();

  useEffect(() => {
    const socket = ChatbotSocketManager.getInstance();

    const handleConnect = () => {
      console.log("connect");
      if (currentConversationId !== "") {
        joinConversation(currentConversationId);
      }
      setSite(true);
    };

    const handleDisconnect = () => {
      console.log("disconnect");
      setSite(false);
    };

    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);

    return () => {
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
    };
  }, [currentConversationId]);

  const socket = ChatbotSocketManager.getInstance();
  useChatbotStatusSocket(socket);

  const { sendMessage } = useMessageActions(socket, clientKey);
  const {
    joinConversation,
    endConversation,
    leaveConversationRoom,
    createConversationSocket,
  } = useConversationActions(socket);

  return {
    sendMessage,
    joinConversation,
    endConversation,
    leaveConversationRoom,
    createConversationSocket,
  };
};

export interface SocketApi {
  sendMessage: ReturnType<typeof useMessageActions>["sendMessage"];
  joinConversation: ReturnType<
    typeof useConversationActions
  >["joinConversation"];
  endConversation: ReturnType<typeof useConversationActions>["endConversation"];
  leaveConversationRoom: ReturnType<
    typeof useConversationActions
  >["leaveConversationRoom"];
  createConversationSocket: ReturnType<
    typeof useConversationActions
  >["createConversationSocket"];
}

export default useSocket;
