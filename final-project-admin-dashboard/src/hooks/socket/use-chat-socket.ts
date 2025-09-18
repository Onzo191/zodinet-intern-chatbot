import { SOCKET_EVENTS } from "@/constants/socket-events";
import { socketManager } from "@/lib/socket-manager";
import { useEffect, useRef } from "react";

export interface MessageRequest {
  content: string;
  conversationId: string;
  senderType: string;
  senderId: string | null;
}
export interface MessageResponse {
  id: string;
  content: string;
  conversationId: string;
  senderType: string;
  senderId: string | null;
  createdAt?: string;
  timestamp?: string;
  metadata?: {
    totalTokenUsage?: number;
    image?: {
      key: string;
      filename?: string;
    };
  };
}

interface UseChatSocketProps {
  conversationId: string;
  currentUser?: { id: string; name: string; email?: string };
  onMessage?: (msg: MessageResponse) => void;
  senderType?: string; // Add senderType option
  onAssigned?: (data: {
    conversationId: string;
    assignedAgentId: string;
    assignedAgentEmail?: string;
  }) => void;
  onReassigned?: (data: {
    conversationId: string;
    assignedAgentId: string;
    assignedAgentEmail?: string;
  }) => void;
  onEndVisitor?: (data: { conversationId: string }) => void;
  onEndAgent?: (data: { conversationId: string }) => void;
}

export interface AssignConversationRequest {
  conversationId: string;
  agentId: string;
}

export interface ReassignConversationRequest {
  conversationId: string;
  agentId: string;
}

export function useChatSocket({
  conversationId,
  currentUser,
  onMessage,
  senderType = "AGENT", // Default to AGENT, but allow override
  onAssigned,
  onReassigned,
  onEndVisitor,
  onEndAgent,
}: UseChatSocketProps) {
  // refs to always call latest callbacks
  const onMessageRef = useRef(onMessage);
  const onAssignedRef = useRef(onAssigned);
  const onReassignedRef = useRef(onReassigned);
  const onEndVisitorRef = useRef(onEndVisitor);
  const onEndAgentRef = useRef(onEndAgent);

  useEffect(() => {
    onMessageRef.current = onMessage;
  }, [onMessage]);
  useEffect(() => {
    onAssignedRef.current = onAssigned;
  }, [onAssigned]);
  useEffect(() => {
    onReassignedRef.current = onReassigned;
  }, [onReassigned]);
  useEffect(() => {
    onEndVisitorRef.current = onEndVisitor;
  }, [onEndVisitor]);
  useEffect(() => {
    onEndAgentRef.current = onEndAgent;
  }, [onEndAgent]);

  useEffect(() => {
    // Define handlers so we can off() if socketManager.on doesn't return unsubscribe
    const handleMessage = (data: any) => {
      console.log("💬 [EVENT] MESSAGE.RECEIVE", data);
      const newMessage: MessageResponse = {
        id: data?.id,
        content: data?.content,
        conversationId: data?.conversationId,
        senderType: data?.senderType,
        senderId: data?.senderId ?? null,
        createdAt: data?.createdAt,
      };
      onMessageRef.current?.(newMessage);
    };

    const handleBotMessage = (data: any) => {
      console.log("💬 [EVENT] MESSAGE.BOTRECEIVE", data);
      const newMessage: MessageResponse = {
        id: data?.id,
        content: data?.content,
        conversationId: data?.conversationId,
        senderType: data?.senderType,
        senderId: data?.senderId ?? null,
        createdAt: data?.createdAt,
      };
      onMessageRef.current?.(newMessage);
    };

    const handleAssigned = (data: any) => {
      console.log("🔔 [EVENT] CONVERSATION.ASSIGNED", data);
      // Trigger callback for real-time UI update
      onAssignedRef.current?.(data);
    };

    const handleReassigned = (data: any) => {
      console.log("🔄 [EVENT] CONVERSATION.REASSIGNED", data);
      // Trigger callback for real-time UI update
      onReassignedRef.current?.(data);
    };

    const handleEndVisitor = (data: any) => {
      console.log("👋 [EVENT] CONVERSATION.ENDVISITOR", data);
      onEndVisitorRef.current?.(data);
    };

    const handleEndAgent = (data: any) => {
      console.log("🛑 [EVENT] CONVERSATION.ENDAGENT", data);
      onEndAgentRef.current?.(data);
    };

    // Subscribe and keep unsubscribe values (may be undefined depending on socketManager wrapper)
    const unsubMessage = socketManager.on(
      SOCKET_EVENTS.MESSAGE.RECEIVE,
      handleMessage
    );

    const unsubBotMessage = socketManager.on(
      SOCKET_EVENTS.MESSAGE.BOTRECEIVE,
      handleBotMessage
    );
    const unsubAssigned = socketManager.on(
      SOCKET_EVENTS.CONVERSATION.ASSIGNED,
      handleAssigned
    );
    const unsubReassigned = socketManager.on(
      SOCKET_EVENTS.CONVERSATION.REASSIGNED,
      handleReassigned
    );
    const unsubEndVisitor = socketManager.on(
      SOCKET_EVENTS.CONVERSATION.ENDVISITOR,
      handleEndVisitor
    );
    const unsubEndAgent = socketManager.on(
      SOCKET_EVENTS.CONVERSATION.ENDAGENT,
      handleEndAgent
    );

    console.log("✅ Socket listeners registered:", {
      receive: SOCKET_EVENTS.MESSAGE.RECEIVE,
      botreceive: SOCKET_EVENTS.MESSAGE.BOTRECEIVE,
      assigned: SOCKET_EVENTS.CONVERSATION.ASSIGNED,
      reassigned: SOCKET_EVENTS.CONVERSATION.REASSIGNED,
      endVisitor: SOCKET_EVENTS.CONVERSATION.ENDVISITOR,
      endAgent: SOCKET_EVENTS.CONVERSATION.ENDAGENT,
      conversationId,
    });

    // cleanup: support both unsubscribe function return or .off(event, handler)
    return () => {
      const tryUnsub = (unsub: any, eventName: string, handler?: any) => {
        try {
          if (typeof unsub === "function") {
            unsub();
            console.log(`🧹 Unsubscribed (fn) ${eventName}`);
            return;
          }
          if ((socketManager as any).off && handler) {
            (socketManager as any).off(eventName, handler);
            console.log(`🧹 Unsubscribed (off) ${eventName}`);
          }
        } catch (err) {
          console.warn(`Failed to unsubscribe ${eventName}`, err);
        }
      };

      tryUnsub(unsubMessage, SOCKET_EVENTS.MESSAGE.RECEIVE, handleMessage);
      tryUnsub(
        unsubMessage,
        SOCKET_EVENTS.MESSAGE.BOTRECEIVE,
        handleBotMessage
      );
      tryUnsub(
        unsubAssigned,
        SOCKET_EVENTS.CONVERSATION.ASSIGNED,
        handleAssigned
      );
      tryUnsub(
        unsubReassigned,
        SOCKET_EVENTS.CONVERSATION.REASSIGNED,
        handleReassigned
      );
      tryUnsub(
        unsubEndVisitor,
        SOCKET_EVENTS.CONVERSATION.ENDVISITOR,
        handleEndVisitor
      );
      tryUnsub(
        unsubEndAgent,
        SOCKET_EVENTS.CONVERSATION.ENDAGENT,
        handleEndAgent
      );
    };
  }, [conversationId, currentUser?.id]);

  // keep original behavior: join/leave must be called by consumer
  const handleJoinRoom = () => {
    console.log("📥 Emitting JOIN:", conversationId);
    socketManager.emit(SOCKET_EVENTS.CONVERSATION.JOIN, conversationId);
  };

  const handleLeaveRoom = () => {
    console.log("📤 Emitting LEAVE:", conversationId);
    socketManager.emit(SOCKET_EVENTS.CONVERSATION.LEAVE, conversationId);
  };

  const handleSendMessage = (content: string) => {
    const payload = {
      conversationId,
      content: content?.trim(),
      senderType,
      senderId: currentUser?.id,
    };
    console.log("🚀 Emitting MESSAGE.SEND", payload);
    socketManager.emit(SOCKET_EVENTS.MESSAGE.SEND, payload);
  };

  const handleAssignConversation = (agentId: string) => {
    const payload = { conversationId, agentId };
    console.log("👤 Emitting CONVERSATION.ASSIGN", {
      ...payload,
      assignedBy: currentUser?.email,
    });
    socketManager.emit(SOCKET_EVENTS.CONVERSATION.ASSIGN, payload);
  };

  const handleReassignConversation = (agentId: string) => {
    const payload = { conversationId, agentId };
    console.log("🔄 Emitting CONVERSATION.REASSIGN", {
      ...payload,
      reassignedBy: currentUser?.email,
    });
    socketManager.emit(SOCKET_EVENTS.CONVERSATION.REASSIGN, payload);
  };

  const handleEndAgent = (conversationId: string) => {
    console.log(
      "🔄 Emitting (SOCKET_EVENTS.CONVERSATION.ENDAGENT, conversationId)"
    );
    socketManager.emit(SOCKET_EVENTS.CONVERSATION.ENDAGENT, conversationId);
  };

  const handleTakeConv = () => {
    if (!conversationId || !currentUser?.id) return;
    console.log("Taking conversation via socket:", conversationId);
    socketManager.emit(SOCKET_EVENTS.CONVERSATION.TAKE, conversationId);
  };

  return {
    handleJoinRoom,
    handleLeaveRoom,
    handleSendMessage,
    handleAssignConversation,
    handleReassignConversation,
    handleEndAgent,
    handleTakeConv,
  };
}
