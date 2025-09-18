"use client";
import { ColorModeContext } from "@/contexts/color-mode";
import { useDebounce } from "@/hooks/debounce/use-debounce";
import { MessageResponse, useChatSocket } from "@/hooks/socket/use-chat-socket";
import { AgentAvailabilityStatus, UserRole } from "@/types";
import { ConversationHandoverStatus, ConversationStatus } from "@/types/api";
import { ExclamationCircleFilled } from "@ant-design/icons";
import { useCustomMutation, useList, useOne } from "@refinedev/core";
import { Modal } from "antd";
import { useSession } from "next-auth/react";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useContext, useEffect, useRef, useState } from "react";
import { ChatHeader } from "./chat/ChatHeader";
import { ChatMessages } from "./chat/ChatMessages";
import { ChatSidebar } from "./chat/ChatSidebar";
import { MessageInput } from "./chat/MessageInput";

const { confirm } = Modal;

export default function ChatPage() {
  const { conversationId: rawId } = useParams();
  const conversationId = Array.isArray(rawId) ? rawId[0] : rawId;

  const { data: session } = useSession();
  const router = useRouter();
  const { mode } = useContext(ColorModeContext);
  const isDark = mode === "dark";

  const [status, setStatus] = useState<ConversationStatus>(
    ConversationStatus.ACTIVE
  );

  const [messages, setMessages] = useState<MessageResponse[]>([]);
  const [input, setInput] = useState("");
  const [hasJoinedRoom, setHasJoinedRoom] = useState(false);
  const [joinAttempted, setJoinAttempted] = useState(false);

  const { data: conversationData, refetch: refetchConversation } = useOne({
    resource: "conversations",
    id: conversationId as string,
  });

  const [debouncedRefetch] = useDebounce(refetchConversation, { delay: 300 });

  const { data: messagesData, isLoading } = useList<MessageResponse>({
    resource: `messages/conversation/${conversationId}`,
    pagination: { mode: "off" },
  });

  const { mutate: endConversationMutate } = useCustomMutation();

  const userRole = session?.user?.role;
  const isAdmin = userRole === "ADMIN";
  const isAgent = userRole === "AGENT";

  const queryFilters = [
    { field: "role", operator: "in" as const, value: UserRole.AGENT },
    {
      field: "availabilityStatus",
      operator: "in" as const,
      value: AgentAvailabilityStatus.ONLINE,
    },
    ...(session?.user?.organizationId
      ? [
          {
            field: "organizationId",
            operator: "eq" as const,
            value: session.user.organizationId,
          },
        ]
      : []),
  ];

  const { data: agentsData } = useList({
    resource: "users",
    filters: queryFilters,
    pagination: { mode: "off" },
    queryOptions: {
      enabled: !!session?.user,
    },
  });

  const availableAgents =
    agentsData?.data
      ?.filter((agent: any) => agent.role === "AGENT")
      ?.map((agent: any) => ({
        id: agent.id,
        name: agent.name,
        email: agent.email,
        role: agent.role,
        isOnline: agent.isOnline ?? true,
        organization: agent.organization,
      })) || [];

  const {
    handleJoinRoom,
    handleSendMessage,
    handleAssignConversation,
    handleReassignConversation,
    handleTakeConv,
    handleEndAgent,
    handleLeaveRoom,
  } = useChatSocket({
    conversationId: conversationId as string,
    currentUser: session?.user,
    onMessage: useCallback((msg: MessageResponse) => {
      setMessages(prev => {
        const exists = prev.some(existingMsg => existingMsg.id === msg.id);
        if (exists) return prev;
        return [...prev, msg];
      });
    }, []),
    onAssigned: useCallback(() => {
      refetchConversation();
    }, [refetchConversation]),
    onReassigned: useCallback(() => {
      refetchConversation();
    }, [refetchConversation]),
    onEndAgent: useCallback(() => {
      console.log("🔴 Conversation closed by agent (socket)");
      setStatus(ConversationStatus.CLOSEDBYAGENT);
    }, []),
    onEndVisitor: useCallback(() => {
      console.log("👋 Conversation closed by visitor (socket)");
      setStatus(ConversationStatus.CLOSEDBYVISITOR);
    }, []),
  });

  const hasJoinedRoomRef = useRef(false);

  useEffect(() => {
    if (session?.user && conversationData?.data && !hasJoinedRoomRef.current) {
      handleJoinRoom();
      hasJoinedRoomRef.current = true;
    }

    return () => {
      if (hasJoinedRoomRef.current) {
        handleLeaveRoom();
        hasJoinedRoomRef.current = false;
      }
    };
  }, [conversationId, session?.user, conversationData?.data]);

  useEffect(() => {
    if (conversationData?.data?.status) {
      setStatus(conversationData.data.status);
    }
  }, [conversationData?.data?.status]);

  useEffect(() => {
    if (messagesData?.data) {
      setMessages(messagesData.data);
    }
  }, [messagesData?.data]);

  // Handlers
  const handleBack = useCallback(() => {
    router.back();
  }, [router]);

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      const trimmedInput = input.trim();
      if (!trimmedInput) return;

      handleSendMessage(trimmedInput);
      setInput("");
    },
    [input, handleSendMessage]
  );

  const handleEndConversation = useCallback(() => {
    endConversationMutate(
      {
        url: `conversations/${conversationId}/end`,
        method: "post",
        values: {},
      },
      {
        onSuccess: () => {
          setStatus(ConversationStatus.CLOSEDBYAGENT);
          handleEndAgent(conversationId);
          console.log("Conversation ended successfully");
        },
        onError: error => {
          console.error("Failed to end conversation:", error);
          Modal.error({
            title: "Error",
            content: "Failed to close the conversation. Please try again.",
          });
        },
      }
    );
  }, [conversationId, endConversationMutate]);

  const showCloseConfirm = useCallback(() => {
    confirm({
      centered: true,
      maskClosable: true,
      title: "Close this conversation?",
      icon: <ExclamationCircleFilled />,
      content: "This action will close the conversation and cannot be undone.",
      okText: "Close Conversation",
      okType: "danger",
      cancelText: "Cancel",
      onOk: handleEndConversation,
    });
  }, [handleEndConversation]);

  // Compute chat states
  const isAssignedAgent =
    conversationData?.data?.assignedAgent?.id === session?.user?.id;
  const isUnassigned =
    conversationData?.data?.handoverStatus ===
    ConversationHandoverStatus.UNASSIGNED;
  const isBotHandover =
    conversationData?.data?.handoverStatus === ConversationHandoverStatus.BOT;

  const isClosed =
    status === ConversationStatus.CLOSEDBYAGENT ||
    status === ConversationStatus.CLOSEDBYVISITOR;

  const canChat = !isClosed && isAssignedAgent && hasJoinedRoom;

  // Auto-take conversation if user is assigned agent
  useEffect(() => {
    if (
      session?.user &&
      conversationData?.data &&
      !hasJoinedRoom &&
      !joinAttempted &&
      !isClosed &&
      isAgent &&
      conversationData?.data?.assignedAgent?.id === session?.user?.id
    ) {
      console.log(
        "Auto-taking conversation for assigned agent:",
        conversationId
      );
      setJoinAttempted(true);
      handleTakeConv();
      setHasJoinedRoom(true);
      setTimeout(() => debouncedRefetch(), 500);
    }
  }, [
    session?.user,
    conversationData?.data,
    hasJoinedRoom,
    joinAttempted,
    isClosed,
    isAgent,
    handleTakeConv,
    conversationId,
    debouncedRefetch,
  ]);

  // Loading state
  if (!session?.user) {
    return (
      <div
        className={`min-h-screen flex items-center justify-center ${
          isDark ? "bg-gray-900" : "bg-gray-50"
        }`}
      >
        <div className={`text-lg ${isDark ? "text-white" : "text-gray-900"}`}>
          Loading...
        </div>
      </div>
    );
  }

  if (conversationData && !conversationData.data) {
    return (
      <div
        className={`min-h-screen flex items-center justify-center ${
          isDark ? "bg-gray-900" : "bg-gray-50"
        }`}
      >
        <div
          className={`text-center ${isDark ? "text-white" : "text-gray-900"}`}
        >
          <h3 className="text-xl font-semibold mb-2">Conversation Not Found</h3>
          <p className={isDark ? "text-gray-400" : "text-gray-600"}>
            The conversation you're looking for doesn't exist or has been
            deleted.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${isDark ? "bg-gray-900" : "bg-gray-50"}`}>
      {/* Header */}
      <ChatHeader
        conversationData={conversationData}
        status={status}
        onBack={handleBack}
        onCloseChat={showCloseConfirm}
      />

      {/* Main Content */}
      <div className="flex h-[calc(100vh-80px)] overflow-hidden">
        {/* Chat Area */}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          {/* Messages */}
          <div className="flex-1 p-6 overflow-y-auto">
            <ChatMessages
              messages={messages}
              currentUserId={session?.user?.id}
              isLoading={isLoading}
            />
          </div>

          {/* Message Input */}
          <div
            className={`p-6 border-t flex-shrink-0 ${
              isDark
                ? "border-gray-700 bg-gray-800"
                : "border-gray-200 bg-white"
            }`}
          >
            <MessageInput
              input={input}
              setInput={setInput}
              onSubmit={handleSubmit}
              disabled={!canChat}
            />

            {/* Status Messages */}
            {isClosed ? (
              <div className="text-center p-3 mt-3 text-red-600 bg-red-50 border border-red-200 rounded-lg text-sm font-medium">
                This conversation has been closed
              </div>
            ) : !isAssignedAgent ? (
              <div
                className={`text-center p-3 mt-3 text-sm font-medium rounded-lg ${
                  isDark
                    ? "text-gray-300 bg-gray-700 border border-gray-600"
                    : "text-gray-700 bg-gray-100 border border-gray-300"
                }`}
              >
                {isAdmin
                  ? "Assign an agent to handle this conversation"
                  : isUnassigned
                  ? "Take the conversation above to start messaging"
                  : isBotHandover
                  ? "Take this conversation to chat"
                  : isAssignedAgent
                  ? "You are assigned to this conversation. Take it to start messaging."
                  : "This conversation is assigned to another agent"}
              </div>
            ) : !hasJoinedRoom ? (
              <div
                className={`text-center p-3 mt-3 text-sm font-medium rounded-lg ${
                  isDark
                    ? "text-gray-300 bg-gray-700 border border-gray-600"
                    : "text-gray-700 bg-gray-100 border border-gray-300"
                }`}
              >
                You need to take the conversation to start messaging
              </div>
            ) : null}
          </div>
        </div>

        {/* Sidebar */}
        <ChatSidebar
          conversationData={conversationData}
          availableAgents={availableAgents}
          currentUser={session?.user}
          isAdmin={isAdmin}
          onTakeConversation={() => {
            if (!isClosed && !hasJoinedRoom && !joinAttempted) {
              handleTakeConv();
              setHasJoinedRoom(true);
              setTimeout(() => debouncedRefetch(), 500);
            }
          }}
          onAssignConversation={handleAssignConversation}
          onReassignConversation={handleReassignConversation}
          onRefetchConversation={refetchConversation}
          isClosed={isClosed}
          isBotHandover={isBotHandover}
        />
      </div>
    </div>
  );
}
