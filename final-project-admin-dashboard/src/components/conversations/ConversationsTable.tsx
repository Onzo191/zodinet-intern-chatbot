import { ColorModeContext } from "@/contexts/color-mode";
import { formatDateLocal } from "@/lib/formatDate";
import {
  ArrowRightOutlined,
  ClockCircleOutlined,
  GlobalOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { Pagination } from "antd";
import { useContext } from "react";
import {
  ConversationHandoverStatus,
  ConversationStatus,
  IConversation,
  SenderType,
} from "../../types";

export function ConversationsTable({
  tableProps,
  isLoading,
  onViewConversation,
  onViewChat,
  setCurrent,
}: {
  tableProps: any;
  isLoading: boolean;
  onViewConversation: (conversation: IConversation) => void;
  onViewChat: (conversation: IConversation) => void;
  setCurrent: (page: number) => void;
}) {
  const { mode } = useContext(ColorModeContext);
  const isDark = mode === "dark";

  const getStatusBadge = (conversation: IConversation) => {
    const { handoverStatus, status } = conversation;

    if (
      handoverStatus === ConversationHandoverStatus.UNASSIGNED &&
      status === ConversationStatus.ACTIVE
    ) {
      return (
        <span className="px-2 py-1 text-xs font-medium rounded-full bg-yellow-500 text-black">
          Waiting for Agent
        </span>
      );
    }

    if (handoverStatus === ConversationHandoverStatus.ASSIGNED) {
      return (
        <span className="px-2 py-1 text-xs font-medium rounded-full bg-green-500 text-black">
          Agent Assigned
        </span>
      );
    }

    if (
      handoverStatus === ConversationHandoverStatus.BOT &&
      status === ConversationStatus.ACTIVE
    ) {
      return (
        <span className="px-2 py-1 text-xs font-medium rounded-full bg-blue-500 text-white">
          Bot Handled
        </span>
      );
    }

    if (
      handoverStatus === ConversationHandoverStatus.AGENT &&
      status === ConversationStatus.ACTIVE
    ) {
      return (
        <span className="px-2 py-1 text-xs font-medium rounded-full bg-green-500 text-white">
          Agent Handled
        </span>
      );
    }

    if (
      status === ConversationStatus.CLOSEDBYAGENT ||
      status === ConversationStatus.CLOSEDBYVISITOR
    ) {
      return (
        <span className="px-2 py-1 text-xs font-medium rounded-full bg-red-500 text-white">
          Closed
        </span>
      );
    }
    return null;
  };

  const getActionButton = (conversation: IConversation) => {
    const isPending =
      conversation.handoverStatus === ConversationHandoverStatus.UNASSIGNED;

    return (
      <button
        onClick={e => {
          e.stopPropagation();
          onViewChat(conversation);
        }}
        className="flex cursor-pointer items-center gap-2 px-4 py-2 bg-blue-600 !text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
      >
        {isPending ? "Take Chat" : "Join Chat"}
        <ArrowRightOutlined />
      </button>
    );
  };

  if (isLoading) {
    return (
      <div className="px-6">
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <div
              key={i}
              className={`border rounded-xl p-4 animate-pulse ${
                isDark
                  ? "bg-gray-800 border-gray-700"
                  : "bg-gray-100 border-gray-200"
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-full ${
                    isDark ? "bg-gray-700" : "bg-gray-300"
                  }`}
                ></div>
                <div className="flex-1">
                  <div
                    className={`h-4 rounded w-32 mb-2 ${
                      isDark ? "bg-gray-700" : "bg-gray-300"
                    }`}
                  ></div>
                  <div
                    className={`h-3 rounded w-48 ${
                      isDark ? "bg-gray-700" : "bg-gray-300"
                    }`}
                  ></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Use conversations from tableProps.dataSource
  const getLatestMessage = (conversation: IConversation) => {
    const msgs = (conversation.messages ?? []) as any[];
    if (!msgs.length) return null;

    return msgs.reduce((latest, m) => {
      const t = new Date(m?.createdAt ?? 0).getTime();
      const lt = new Date(latest?.createdAt ?? 0).getTime();
      return t > lt ? m : latest;
    }, msgs[0]);
  };

  const conversations = tableProps.dataSource || [];
  const displayConversations = [...conversations].sort((a, b) => {
    const aLast = getLatestMessage(a);
    const bLast = getLatestMessage(b);

    const aTime = aLast
      ? new Date(aLast.createdAt).getTime()
      : new Date(a.startedAt).getTime();

    const bTime = bLast
      ? new Date(bLast.createdAt).getTime()
      : new Date(b.startedAt).getTime();

    return bTime - aTime;
  });

  console.log("test conv:", conversations[0]);

  return (
    <div className="px-6">
      <div className="space-y-3">
        {displayConversations.map((conversation: any) => (
          <div
            key={conversation.id}
            onClick={() => onViewConversation(conversation)}
            className={`border rounded-xl p-4 cursor-pointer transition-colors ${
              isDark
                ? "bg-gray-800 border-gray-700 hover:bg-gray-700"
                : "bg-white border-gray-200 hover:bg-gray-50"
            }`}
          >
            <div className="flex items-center justify-between">
              {/* Left side - Avatar and Info */}
              <div className="flex items-center gap-3 flex-1">
                <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center">
                  <UserOutlined className="text-white" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span
                      className={`font-medium text-sm ${
                        isDark ? "text-white" : "text-gray-900"
                      }`}
                    >
                      {conversation.visitorName || "Anonymous Visitor"}
                    </span>
                    {getStatusBadge(conversation)}
                  </div>
                  <p className={`text-xs truncate max-w-md`}>
                    {conversation.messages &&
                    conversation.messages.length > 0 ? (
                      (() => {
                        const lastMessage = getLatestMessage(conversation);
                        const senderType = lastMessage.senderType;
                        const senderName =
                          lastMessage.senderName ||
                          (senderType === SenderType.VISITOR
                            ? conversation.visitorName || "Visitor"
                            : senderType === SenderType.BOT
                            ? "Bot"
                            : senderType === SenderType.AGENT
                            ? lastMessage.sender?.name || "Agent"
                            : "Agent");

                        const senderColor =
                          senderType === SenderType.VISITOR
                            ? isDark
                              ? "text-gray-300"
                              : "text-gray-700"
                            : senderType === SenderType.BOT
                            ? isDark
                              ? "text-green-400"
                              : "text-green-600"
                            : senderType === SenderType.AGENT
                            ? isDark
                              ? "text-blue-400"
                              : "text-blue-600"
                            : isDark
                            ? "text-gray-400"
                            : "text-gray-600";

                        return (
                          <span>
                            <span className={senderColor}>{senderName}</span>
                            <span
                              className={
                                isDark ? "text-gray-400" : "text-gray-600"
                              }
                            >
                              : {lastMessage.content}
                            </span>
                          </span>
                        );
                      })()
                    ) : (
                      <span
                        className={isDark ? "text-gray-400" : "text-gray-600"}
                      >
                        No recent message
                      </span>
                    )}
                  </p>
                </div>
              </div>

              {/* Right side - Site, Time and Action aligned vertically */}
              <div className="flex items-center gap-6">
                {/* Site info */}
                <div
                  className={`flex items-center gap-1 text-xs min-w-[120px] ${
                    isDark ? "text-gray-400" : "text-gray-600"
                  }`}
                >
                  <GlobalOutlined />
                  <span className="truncate">
                    {conversation.site?.name || "Unknown Site"}
                  </span>
                </div>

                {/* Time info */}
                <div
                  className={`flex items-center gap-1 text-xs min-w-[60px] ${
                    isDark ? "text-gray-400" : "text-gray-600"
                  }`}
                >
                  <ClockCircleOutlined />
                  <span>
                    {conversation.messages && conversation.messages.length > 0
                      ? formatDateLocal(
                          conversation.messages[
                            conversation.messages.length - 1
                          ].createdAt,
                          "HH:mm"
                        )
                      : formatDateLocal(conversation.startedAt, "HH:mm")}
                  </span>
                </div>

                {/* Action button */}
                {getActionButton(conversation)}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Pagination */}
      {tableProps && tableProps.pagination && (
        <div
          className={`flex items-center justify-end mt-6 px-4 py-3 border-t ${
            isDark ? "border-gray-700" : "border-gray-200"
          }`}
        >
          <Pagination
            current={tableProps.pagination.current || 1}
            total={tableProps.pagination.total || 0}
            pageSize={tableProps.pagination.pageSize || 20}
            onChange={page => setCurrent(page)}
            onShowSizeChange={(current, size) => {
              setCurrent(1);
            }}
            showSizeChanger
            showTotal={(total, range) =>
              `${range[0]}-${range[1]} of ${total} conversations`
            }
            pageSizeOptions={["10", "20", "50", "100"]}
            size="default"
            showLessItems={true}
          />
        </div>
      )}
    </div>
  );
}
