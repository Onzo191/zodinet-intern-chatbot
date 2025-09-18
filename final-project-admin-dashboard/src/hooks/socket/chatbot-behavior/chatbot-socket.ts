import { publicEnv } from "@/config/env";
import { io, Socket } from "socket.io-client";

const VITE_SERVER_SOCKET_URL = publicEnv.SOCKET_URL;

class ChatbotSocketManager {
  private static instance: Socket | null = null;

  private constructor() {
    // Private constructor to prevent instantiation
    console.log("test 1:", VITE_SERVER_SOCKET_URL);
  }

  public static getInstance(): Socket {
    if (!ChatbotSocketManager.instance) {
      ChatbotSocketManager.instance = io(VITE_SERVER_SOCKET_URL, {
        withCredentials: true,
      }); // Replace with your server URL
    }

    return ChatbotSocketManager.instance;
  }

  public static disconnect(): void {
    if (ChatbotSocketManager.instance) {
      ChatbotSocketManager.instance.disconnect();
      ChatbotSocketManager.instance = null;
    }
  }

  // public static on(data: any): void {}
}

export default ChatbotSocketManager;
