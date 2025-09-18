import { SocketApi } from "@/hooks/socket/chatbot-behavior/useSocket";
import { createContext } from "react";

interface WidgetContextType {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  clientKey: string;
  socketApi: SocketApi;
}

export const WidgetContext = createContext<WidgetContextType>({
  isOpen: false,
  setIsOpen: () => undefined,
  clientKey: "",
  socketApi: {
    sendMessage: () => undefined,
    joinConversation: () => undefined,
    endConversation: () => undefined,
    leaveConversationRoom: () => undefined,
    createConversationSocket: () => undefined,
  },
});
