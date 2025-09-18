"use client";

import { ColorModeContext } from "@/contexts/color-mode";
import { getDurationString } from "@/lib/utils/date-utils";
import { ConversationStatus } from "@/types/api";
import { ArrowLeftOutlined, CloseOutlined, MailOutlined } from "@ant-design/icons";
import { useContext, useMemo } from "react";

const getStatusBadge = (status: ConversationStatus, isDark: boolean) => {
  const configs: Record<ConversationStatus, { color: string; text: string }> = {
    [ConversationStatus.ACTIVE]: { color: 'bg-green-500', text: 'Active' },
    [ConversationStatus.CLOSEDBYAGENT]: { color: 'bg-red-500', text: 'Closed by Agent' },
    [ConversationStatus.CLOSEDBYVISITOR]: { color: 'bg-red-500', text: 'Closed by Visitor' },
    [ConversationStatus.WAITING]: { color: 'bg-yellow-500', text: 'Waiting for Agent' },
    [ConversationStatus.ARCHIVED]: { color: 'bg-gray-500', text: 'Archived' },
  };

  const config = configs[status];

  return (
    <span className={`px-2 py-1 text-xs font-medium rounded-full text-black ${config.color}`}>
      {config.text}
    </span>
  );
};

interface ChatHeaderProps {
  conversationData?: any;
  status?: ConversationStatus;
  onBack?: () => void;
  onCloseChat?: () => void;
  // Preview mode props
  isConnected?: boolean;
  previewMode?: boolean;
  previewTitle?: string;
}

export const ChatHeader = ({
  conversationData,
  status,
  onBack,
  onCloseChat,
  isConnected,
  previewMode = false,
  previewTitle,
}: ChatHeaderProps) => {
  const { mode } = useContext(ColorModeContext);
  const isDark = mode === 'dark';

  const formattedStartTime = useMemo(() => {
    return conversationData?.data?.startedAt
      ? new Date(conversationData.data.startedAt).toLocaleString(undefined, {
        dateStyle: "medium",
        timeStyle: "short",
      })
      : "Unknown time";
  }, [conversationData?.data?.startedAt]);

  const duration = useMemo(() => {
    return getDurationString(
      conversationData?.data?.startedAt,
      conversationData?.data?.closedAt
    );
  }, [conversationData?.data?.startedAt, conversationData?.data?.closedAt]);

  // Preview mode rendering
  if (previewMode) {
    return (
      <div className={`px-4 py-3 border-b flex items-center gap-3 ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
        }`}>
        <div
          className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'
            }`}
        />
        <span className={`text-sm font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>
          {previewTitle || "Bot Test Chat"}
        </span>
      </div>
    );
  }

  // Regular chat mode rendering
  return (
    <div className={`px-6 py-4 border-b flex items-center justify-between ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
      }`}>
      {/* Left side */}
      <div className="flex items-center gap-4">
        {onBack && (
          <button
            onClick={onBack}
            className={`p-2 rounded-lg transition-colors cursor-pointer ${isDark
              ? 'hover:bg-gray-700 text-white'
              : 'hover:bg-gray-100 text-gray-700'
              }`}
          >
            <ArrowLeftOutlined />
          </button>
        )}

        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className={`text-lg font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
              Chat with {conversationData?.data?.visitorName || "Anonymous Visitor"}
            </h1>
            {status && getStatusBadge(status, isDark)}
          </div>
          <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
            {conversationData?.data?.site?.name || "Unknown Site"} • Started {formattedStartTime} • Duration: {duration}
          </p>
        </div>
      </div>

      {/* Right side */}
      <div className="flex items-center gap-3">
        <button className={`flex items-center gap-2 px-4 py-2 border rounded-lg transition-colors cursor-pointer ${isDark
          ? 'bg-gray-700 border-gray-600 text-white hover:bg-gray-600'
          : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
          }`}>
          <MailOutlined />
          Email Transcript
        </button>

        {onCloseChat && status !== ConversationStatus.CLOSEDBYAGENT && status !== ConversationStatus.CLOSEDBYVISITOR && (
          <button
            onClick={onCloseChat}
            className="flex items-center gap-2 px-4 py-2 bg-red-600 !text-white rounded-lg hover:bg-red-700 transition-colors cursor-pointer"
          >
            <CloseOutlined />
            Close Chat
          </button>
        )}
      </div>
    </div>
  );
};
