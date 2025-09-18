import { createContext } from 'react';
import type { SocketApi } from '../hooks/useSocket';

interface WidgetContextType {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  clientKey: string;
  socketApi: SocketApi;
}

export const WidgetContext = createContext<WidgetContextType>({
  isOpen: false,
  setIsOpen: () => undefined,
  clientKey: '',
  socketApi: {
    sendMessage: () => undefined,
    reactToMessage: () => undefined,
    joinConversation: () => undefined,
    endConversation: () => undefined,
    leaveConversationRoom: () => undefined,
    createConversationSocket: () => undefined,
    popup: {
      visible: false,
      countdown: 0,
      enableValue: null,
    },
  },
});
