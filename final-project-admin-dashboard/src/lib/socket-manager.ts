import { publicEnv } from "@/config/env/public";
import {
  ClientToServerEvents,
  ServerToClientEvents,
} from "@/types/socket/socket-event";
import { io, Socket } from "socket.io-client";

export enum SOCKET_GATEWAY {
  DEFAULT = "default",
  ADMIN = "admin",
  NOTIFICATION = "notification",
  CHAT = "chat",
  TEST = "test",
}

export class SocketManager {
  private static instance: SocketManager;
  private socket: Socket<ServerToClientEvents, ClientToServerEvents> | null =
    null;
  private listeners: Map<keyof ServerToClientEvents, Set<Function>> = new Map();
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;

  private constructor() {}

  public static getInstance(): SocketManager {
    if (!SocketManager.instance) {
      SocketManager.instance = new SocketManager();
    }
    return SocketManager.instance;
  }

  public connect(
    gateway?: SOCKET_GATEWAY,
    token?: string
  ): Promise<Socket<ServerToClientEvents, ClientToServerEvents>> {
    return new Promise((resolve, reject) => {
      if (this.socket?.connected) {
        console.log("🔌 Socket already connected, reusing existing connection");
        resolve(this.socket);
        return;
      }

      const gatewayUrls = {
        [SOCKET_GATEWAY.DEFAULT]: `${publicEnv.SOCKET_URL}`,
        [SOCKET_GATEWAY.NOTIFICATION]: `${publicEnv.SOCKET_URL}/${SOCKET_GATEWAY.NOTIFICATION}`,
        [SOCKET_GATEWAY.CHAT]: `${publicEnv.SOCKET_URL}/${SOCKET_GATEWAY.CHAT}`,
        [SOCKET_GATEWAY.ADMIN]: `${publicEnv.SOCKET_URL}/${SOCKET_GATEWAY.ADMIN}`,
        [SOCKET_GATEWAY.TEST]: `${publicEnv.SOCKET_URL}/${SOCKET_GATEWAY.TEST}`,
      };

      const serverPath =
        gateway && gatewayUrls[gateway]
          ? gatewayUrls[gateway]
          : publicEnv.SOCKET_URL;

      console.log("🔌 Attempting to connect to:", {
        serverPath,
        gateway,
        hasToken: !!token,
        tokenLength: token?.length,
      });

      this.socket = io(serverPath, {
        auth: token ? { token } : undefined,
        transports: ["websocket", "polling"],
        timeout: 5000,
      });

      this.socket.on("connect", () => {
        console.log("🔌 Socket connected successfully:", {
          socketId: this.socket?.id,
          serverPath,
          gateway,
          isConnected: this.socket?.connected,
        });
        this.reconnectAttempts = 0;
        resolve(this.socket!);
      });

      this.socket.on("disconnect", reason => {
        if (reason === "io server disconnect") {
          this.handleReconnect();
        }
      });

      this.socket.on("connect_error", error => {
        this.handleReconnect();
        reject(error);
      });
    });
  }

  private handleReconnect(): void {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      return;
    }

    this.reconnectAttempts++;
    const delay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1);

    setTimeout(() => {
      this.socket?.connect();
    }, delay);
  }

  public disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.listeners.clear();
    }
  }

  public isConnected(): boolean {
    return this.socket?.connected || false;
  }

  public on<K extends keyof ServerToClientEvents>(
    event: K,
    callback: ServerToClientEvents[K]
  ): () => void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }

    this.listeners.get(event)!.add(callback);
    this.socket?.on(event as any, callback as any);

    return () => {
      const eventListeners = this.listeners.get(event);
      if (eventListeners) {
        eventListeners.delete(callback);
        if (eventListeners.size === 0) {
          this.listeners.delete(event);
        }
      }
      this.socket?.off(event as any, callback as any);
    };
  }

  public emit<K extends keyof ClientToServerEvents>(
    event: K,
    ...args: Parameters<ClientToServerEvents[K]>
  ): void {
    console.log(`🔌 Attempting to emit ${event}:`, {
      socketExists: !!this.socket,
      socketConnected: this.socket?.connected,
      args,
    });

    if (this.socket?.connected) {
      console.log(`✅ Emitting ${event} with args:`, args);
      this.socket.emit(event, ...args);
    } else {
      console.warn(`❌ Cannot emit ${event}: socket not connected`, {
        socketExists: !!this.socket,
        socketConnected: this.socket?.connected,
      });
    }
  }
}

export const socketManager = SocketManager.getInstance();
