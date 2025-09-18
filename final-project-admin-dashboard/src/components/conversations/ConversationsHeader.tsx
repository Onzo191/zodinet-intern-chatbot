"use client";
import { ColorModeContext } from "@/contexts/color-mode";
import {
  DashboardOutlined,
  ReloadOutlined,
  UnorderedListOutlined,
} from "@ant-design/icons";
import { useContext, useState } from "react";

interface ConversationsHeaderProps {
  onRefresh?: () => void;
  isLoading?: boolean;
  totalConversations?: number;
  onTabChange?: (tab: string) => void;
  activeTab?: string;
  viewMode?: "list" | "dashboard";
  onViewModeChange?: (mode: "list" | "dashboard") => void;
  stats?: {
    total: number;
    unassigned: number;
    active: number;
    botHandled: number;
    agentAssigned: number;
    onlineAgents: number;
  };
}

export function ConversationsHeader({
  onRefresh,
  isLoading = false,
  totalConversations,
  onTabChange,
  activeTab: propActiveTab,
  viewMode = "list",
  onViewModeChange,
  stats,
}: ConversationsHeaderProps = {}) {
  const [internalActiveTab, setInternalActiveTab] = useState("all");
  const activeTab = propActiveTab || internalActiveTab;
  const { mode } = useContext(ColorModeContext);
  const isDark = mode === "dark";

  const tabs = [
    { key: "all", label: "All Chats", count: stats?.total || 0 },
    {
      key: "waiting",
      label: "Waiting for Agent",
      count: stats?.unassigned || 0,
    },
    { key: "active", label: "Active", count: stats?.active || 0 },
  ];

  return (
    <div
      className={`px-4 md:px-6 pt-6 border-b ${
        isDark ? "border-gray-700" : "border-gray-200"
      }`}
      style={{ maxWidth: "100%", overflowX: "hidden" }}
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4 sm:gap-0">
        <div>
          <h1
            className={`text-2xl font-semibold mb-1 ${
              isDark ? "text-white" : "text-gray-900"
            }`}
          >
            Live Chats
          </h1>
          <p
            className={`text-sm ${isDark ? "text-gray-400" : "text-gray-600"}`}
          >
            Monitor and manage ongoing conversations
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2">
            <button
              onClick={() => onViewModeChange?.("list")}
              className={`flex items-center gap-1 sm:gap-2 px-2 sm:px-4 py-2 rounded-lg transition-colors text-sm cursor-pointer ${
                viewMode === "list"
                  ? "bg-blue-600 !text-white hover:bg-blue-700"
                  : isDark
                  ? "bg-gray-800 border border-gray-700 !text-white hover:bg-gray-700"
                  : "bg-white border border-gray-300 text-gray-700 hover:bg-gray-50"
              }`}
            >
              <UnorderedListOutlined />
              <span className="hidden sm:inline">List</span>
            </button>
            <button
              onClick={() => onViewModeChange?.("dashboard")}
              className={`flex items-center gap-1 sm:gap-2 px-2 sm:px-4 py-2 rounded-lg transition-colors text-sm cursor-pointer ${
                viewMode === "dashboard"
                  ? "bg-blue-600 !text-white hover:bg-blue-700"
                  : isDark
                  ? "bg-gray-800 border border-gray-700 !text-white hover:bg-gray-700"
                  : "bg-white border border-gray-300 text-gray-700 hover:bg-gray-50"
              }`}
            >
              <DashboardOutlined />
              <span className="hidden sm:inline">Dashboard</span>
            </button>
          </div>
          <div className="hidden lg:flex items-center gap-2 text-green-500 text-sm">
            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            {stats?.onlineAgents || 0} Online Agents
          </div>
          <button
            onClick={onRefresh}
            disabled={isLoading}
            className={`flex items-center gap-1 sm:gap-2 px-2 sm:px-4 py-2 border rounded-lg transition-colors disabled:opacity-50 text-sm cursor-pointer ${
              isDark
                ? "bg-gray-800 border-gray-700 text-white hover:bg-gray-700"
                : "bg-white border-gray-300 text-gray-700 hover:bg-gray-50"
            }`}
          >
            <ReloadOutlined className={isLoading ? "animate-spin" : ""} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 overflow-x-auto pb-4 scrollbar-hide">
        {tabs.map(tab => (
          <button
            key={tab.key}
            onClick={() => {
              setInternalActiveTab(tab.key);
              onTabChange?.(tab.key);
            }}
            className={`flex items-center gap-2 px-4 py-3 rounded-t-lg transition-colors cursor-pointer ${
              activeTab === tab.key
                ? `${
                    isDark ? "bg-gray-800 text-white" : "bg-white text-gray-900"
                  } border-b-2 border-blue-500`
                : `${
                    isDark
                      ? "text-gray-400 hover:text-white hover:bg-gray-800"
                      : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                  }`
            }`}
          >
            {tab.label}
            <span
              className={`px-2 py-1 text-xs rounded-full ${
                tab.key === "waiting"
                  ? "bg-yellow-500 text-black"
                  : tab.key === "active"
                  ? "bg-green-500 text-black"
                  : isDark
                  ? "bg-gray-600 text-white"
                  : "bg-gray-300 text-gray-700"
              }`}
            >
              {tab.count}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
