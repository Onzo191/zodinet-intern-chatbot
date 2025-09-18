import { io, Socket } from 'socket.io-client';

const VITE_SERVER_SOCKET_URL = process.env.VITE_SERVER_SOCKET_URL;

class SocketManager {
  private static instance: Socket | null = null;

  private constructor() {
    // Private constructor to prevent instantiation
    console.log('test 1:', VITE_SERVER_SOCKET_URL);
  }

  public static getInstance(): Socket {
    if (!SocketManager.instance) {
      SocketManager.instance = io(VITE_SERVER_SOCKET_URL, {
        withCredentials: true,
      }); // Replace with your server URL
    }

    return SocketManager.instance;
  }

  public static disconnect(): void {
    if (SocketManager.instance) {
      SocketManager.instance.disconnect();
      SocketManager.instance = null;
    }
  }
}

export default SocketManager;
