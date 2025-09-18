"use client";
import { SOCKET_GATEWAY, socketManager } from "@/lib/socket-manager";
import { useSession } from "next-auth/react";
import { createContext, useContext, useEffect, useState } from "react";

const SocketContext = createContext<{ isConnected: boolean }>({
  isConnected: false,
});

export const SocketProvider = ({ children }: React.PropsWithChildren) => {
  const [isConnected, setIsConnected] = useState(false);
  const { data: session } = useSession();
  console.log("🚀 ~ SocketProvider ~ session:", session);

  useEffect(() => {
    const connectSocket = async () => {
      try {
        // Connect to the main gateway (where ChatGateway is listening)
        await socketManager.connect(
          SOCKET_GATEWAY.DEFAULT,
          session?.accessToken
        );
        setIsConnected(true);
        console.log("🔌 Socket connected successfully");
      } catch (error) {
        console.error("❌ Failed to connect socket:", error);
        setIsConnected(false);
      }
    };

    connectSocket();

    return () => {
      socketManager.disconnect();
    };
  }, []);

  return (
    <SocketContext.Provider value={{ isConnected }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocketContext = () => useContext(SocketContext);
