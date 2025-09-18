import { socketManager } from "@/lib/socket-manager";
import {
  ClientToServerEvents,
  ServerToClientEvents,
} from "@/types/socket/socket-event";
import { useSession } from "next-auth/react";
import { useCallback, useEffect, useRef, useState } from "react";

export function useSocket() {
  const { data: session } = useSession();
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const listenersRef = useRef<Set<() => void>>(new Set());
  const isConnectingRef = useRef(false);

  useEffect(() => {
    let mounted = true;

    const connectSocket = async () => {
      try {
        if (session?.accessToken) {
          console.log("🔌 Connecting socket with token...");
          // Connect to root namespace (where ChatGateway is)
          const socket = await socketManager.connect(undefined, session.accessToken);
          if (mounted) {
            console.log("🔌 Socket connection successful, setting isConnected = true");
            setIsConnected(true);
            setError(null);
          }
        }
      } catch (err) {
        console.error("🔌 Socket connection failed:", err);
        if (mounted) {
          setError(err as Error);
          setIsConnected(false);
        }
      }
    };

    connectSocket();

    return () => {
      mounted = false;
      isConnectingRef.current = false;

      listenersRef.current.forEach(unsubscribe => unsubscribe());
      listenersRef.current.clear();

      socketManager.disconnect();
    };
  }, [session?.accessToken]);

  const subscribe = useCallback(
    <K extends keyof ServerToClientEvents>(
      event: K,
      callback: ServerToClientEvents[K]
    ) => {
      const unsubscribe = socketManager.on(event, callback);
      listenersRef.current.add(unsubscribe);
      return unsubscribe;
    },
    []
  );

  const emit = useCallback(
    <K extends keyof ClientToServerEvents>(
      event: K,
      ...args: Parameters<ClientToServerEvents[K]>
    ) => {
      console.log(`🔌 Attempting to emit ${event}, isConnected:`, isConnected);
      socketManager.emit(event, ...args);
    },
    [isConnected]
  );

  return {
    isConnected,
    error,
    subscribe,
    emit,
  };
}
