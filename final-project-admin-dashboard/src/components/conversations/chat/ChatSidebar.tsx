"use client";

import { ColorModeContext } from "@/contexts/color-mode";
import { ConversationHandoverStatus, IUser } from "@/types";
import { SearchOutlined, UserOutlined } from "@ant-design/icons";
import { Modal, Select } from "antd";
import { useContext, useState } from "react";

const { Option } = Select;

interface ChatSidebarProps {
  conversationData?: any; // Use any for flexibility with Refine's GetOneResponse
  availableAgents?: IUser[];
  currentUser?: any;
  isAdmin?: boolean;
  onTakeConversation: () => void;
  onAssignConversation?: (agentId: string) => void;
  onReassignConversation?: (agentId: string) => void;
  onRefetchConversation?: () => void;
  isClosed?: boolean;
  isBotHandover?: boolean;
}

export function ChatSidebar({
  conversationData,
  availableAgents,
  currentUser,
  isAdmin = false,
  onTakeConversation,
  onAssignConversation,
  onReassignConversation,
  onRefetchConversation,
  isClosed = false,
  isBotHandover = false,
}: ChatSidebarProps) {
  const { mode } = useContext(ColorModeContext);
  const isDark = mode === "dark";
  const [activeTab, setActiveTab] = useState<"info" | "feedback">("info");
  const [selectedAgentId, setSelectedAgentId] = useState<string | undefined>(
    conversationData?.data?.assignedAgent?.id
  );

  // Extract conversation data properly
  const conversation = conversationData?.data || {};
  const visitor = conversation.visitor || {};

  // Get visitor info with fallbacks
  const visitorName =
    visitor.visitorName ||
    conversation.visitorName ||
    visitor.name ||
    "Anonymous Visitor";
  const visitorEmail =
    visitor.visitorEmail ||
    conversation.visitorEmail ||
    visitor.email ||
    "No email provided";
  const visitorLocation =
    visitor.location || conversation.location || "Unknown";
  const visitorIP = visitor.ipAddress || conversation.ipAddress || "N/A";
  const visitorAgent = visitor.userAgent || conversation.userAgent || "Unknown";
  const pageTitle =
    visitor.pageTitle || conversation.pageTitle || "Unknown Page";
  const pageUrl =
    visitor.pageUrl ||
    conversation.pageUrl ||
    conversation.currentUrl ||
    "No URL available";

  const feedbackData = conversation.feedback || null;

  const isAssignedToCurrentUser =
    conversationData?.data?.assignedAgent?.id === currentUser?.id;
  const canTakeConversation =
    !isAdmin &&
    !isClosed &&
    (isBotHandover ||
      !conversationData?.data?.assignedAgent ||
      isAssignedToCurrentUser);

  const handleAssignAgent = (agentId: string) => {
    const agent = availableAgents?.find(a => a.id === agentId);
    if (!agent) return;

    const isCurrentlyAssigned =
      conversationData?.data?.assignedAgent?.id === agentId;

    if (isCurrentlyAssigned) {
      return;
    }

    const isReassign = !!conversationData?.data?.assignedAgent;
    const action = isReassign ? "reassign" : "assign";
    const message = isReassign
      ? `Reassign this conversation from ${conversationData.data.assignedAgent?.name} to ${agent.name}?`
      : `Assign this conversation to ${agent.name}?`;

    Modal.confirm({
      title: `${action === "reassign" ? "Reassign" : "Assign"} Conversation`,
      content: message,
      okText: action === "reassign" ? "Reassign" : "Assign",
      cancelText: "Cancel",
      onOk: () => {
        if (isReassign) {
          onReassignConversation?.(agentId);
        } else {
          onAssignConversation?.(agentId);
        }
        setSelectedAgentId(agentId);
        setTimeout(() => {
          onRefetchConversation?.();
        }, 500);
      },
    });
  };

  const handleAgentSelectChange = (agentId: string) => {
    setSelectedAgentId(agentId);
    handleAssignAgent(agentId);
  };

  return (
    <div
      className={`w-80 lg:w-96 xl:w-80 border-l flex flex-col shrink-0 h-full mt-0 ${
        isDark ? "bg-gray-800 border-gray-700" : "bg-white border-gray-200"
      }`}
      style={{ marginTop: "0px" }}
    >
      {/* Tabs */}
      <div
        className={`flex border-b ${
          isDark ? "border-gray-700" : "border-gray-200"
        }`}
      >
        <button
          onClick={() => setActiveTab("info")}
          className={`flex-1 px-4 py-3 text-sm font-medium transition-colors cursor-pointer ${
            activeTab === "info"
              ? isDark
                ? "bg-gray-700 text-white border-b-2 border-blue-500"
                : "bg-gray-50 text-gray-900 border-b-2 border-blue-500"
              : isDark
              ? "text-gray-400 hover:text-white hover:bg-gray-700"
              : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
          }`}
        >
          Visitor Info
        </button>
        <button
          onClick={() => setActiveTab("feedback")}
          className={`flex-1 px-4 py-3 text-sm font-medium transition-colors cursor-pointer ${
            activeTab === "feedback"
              ? isDark
                ? "bg-gray-700 text-white border-b-2 border-blue-500"
                : "bg-gray-50 text-gray-900 border-b-2 border-blue-500"
              : isDark
              ? "text-gray-400 hover:text-white hover:bg-gray-700"
              : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
          }`}
        >
          Feedback
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="flex-1 p-4 lg:p-6 overflow-y-auto">
          {activeTab === "info" ? (
            <div className="space-y-4 lg:space-y-6">
              {/* Visitor Profile */}
              <div className="text-center">
                <div className="w-12 h-12 lg:w-16 lg:h-16 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-2 lg:mb-3">
                  <UserOutlined className="text-white text-lg lg:text-xl" />
                </div>
                <h3
                  className={`font-semibold text-base lg:text-lg ${
                    isDark ? "text-white" : "text-gray-900"
                  }`}
                >
                  {visitorName}
                </h3>
                <p
                  className={`text-xs lg:text-sm ${
                    isDark ? "text-gray-400" : "text-gray-600"
                  }`}
                >
                  {visitorEmail}
                </p>
              </div>

              {/* Assigned Agent */}
              <div>
                <h4
                  className={`font-medium mb-2 lg:mb-3 text-sm lg:text-base ${
                    isDark ? "text-white" : "text-gray-900"
                  }`}
                >
                  Assigned Agent
                </h4>
                {conversationData?.data?.assignedAgent ? (
                  <div
                    className={`p-3 lg:p-4 rounded-lg border ${
                      isDark
                        ? "bg-gray-700 border-gray-600"
                        : "bg-gray-50 border-gray-200"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3 min-w-0 flex-1">
                        <div className="w-8 h-8 lg:w-10 lg:h-10 bg-blue-600 rounded-full flex items-center justify-center">
                          <UserOutlined className="text-white text-xs lg:text-sm" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div
                            className={`font-medium text-sm lg:text-base truncate ${
                              isDark ? "text-white" : "text-gray-900"
                            }`}
                          >
                            {conversationData.data.assignedAgent.name}
                          </div>
                          <div
                            className={`text-xs lg:text-sm truncate ${
                              isDark ? "text-gray-400" : "text-gray-600"
                            }`}
                          >
                            Role:{" "}
                            {conversationData.data.assignedAgent.role ||
                              "Agent"}
                          </div>
                        </div>
                        <div
                          className={`px-2 py-1 rounded text-xs font-medium flex-shrink-0 ${
                            isDark
                              ? "bg-blue-800 text-blue-200"
                              : "bg-blue-200 text-blue-700"
                          }`}
                        >
                          Active
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div
                    className={`p-4 rounded-lg border-2 border-dashed ${
                      isDark
                        ? "border-gray-600 bg-gray-800"
                        : "border-gray-300 bg-gray-50"
                    }`}
                  >
                    <div className="text-center">
                      <UserOutlined
                        className={`text-2xl mb-2 ${
                          isDark ? "text-gray-500" : "text-gray-400"
                        }`}
                      />
                      <div
                        className={`text-sm font-medium ${
                          isDark ? "text-gray-400" : "text-gray-600"
                        }`}
                      >
                        No Agent Assigned
                      </div>
                      <div
                        className={`text-xs mt-1 ${
                          isDark ? "text-gray-500" : "text-gray-500"
                        }`}
                      >
                        {isAdmin
                          ? "Assign an agent below"
                          : "Waiting for assignment"}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Agent Assignment - Admin Only */}
              {isAdmin &&
                availableAgents &&
                availableAgents.length > 0 &&
                !isClosed && (
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <h4
                        className={`font-medium ${
                          isDark ? "text-white" : "text-gray-900"
                        }`}
                      >
                        {conversationData?.data?.assignedAgent
                          ? "Change Assignment"
                          : "Assign to Agent"}
                      </h4>
                      <span
                        className={`text-xs px-2 py-1 rounded ${
                          isDark
                            ? "bg-orange-900 text-orange-200"
                            : "bg-orange-100 text-orange-600"
                        }`}
                      >
                        Admin Only
                      </span>
                    </div>

                    {/* Agent Selection Dropdown */}
                    <div className="mb-4">
                      <Select
                        placeholder="Search and select an agent..."
                        value={selectedAgentId}
                        onChange={handleAgentSelectChange}
                        showSearch
                        optionFilterProp="children"
                        suffixIcon={<SearchOutlined />}
                        className="w-full"
                        size="large"
                        style={{
                          backgroundColor: isDark ? "#374151" : "#ffffff",
                        }}
                        dropdownStyle={{
                          backgroundColor: isDark ? "#374151" : "#ffffff",
                          border: isDark
                            ? "1px solid #4b5563"
                            : "1px solid #d1d5db",
                        }}
                        filterOption={(input, option) =>
                          (option?.children as unknown as string)
                            ?.toLowerCase()
                            .includes(input.toLowerCase()) ||
                          (option?.value as string)
                            ?.toLowerCase()
                            .includes(input.toLowerCase())
                        }
                      >
                        {availableAgents.map(agent => (
                          <Option key={agent.id} value={agent.id}>
                            <div className="flex items-center space-x-2">
                              <div
                                className={`w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center`}
                              >
                                <UserOutlined className="text-white text-xs" />
                              </div>
                              <div className="flex flex-col">
                                <span className="font-medium text-sm">
                                  {agent.name}
                                </span>
                                <span className="text-xs opacity-75">
                                  {agent.email}
                                </span>
                              </div>
                            </div>
                          </Option>
                        ))}
                      </Select>
                    </div>

                    {/* Current Assignment Display */}
                    {conversationData?.data?.assignedAgent && (
                      <div
                        className={`p-3 rounded-lg border ${
                          isDark
                            ? "bg-gray-700 border-gray-600"
                            : "bg-blue-50 border-blue-200"
                        }`}
                      >
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                            <UserOutlined className="text-white text-xs" />
                          </div>
                          <div className="flex-1">
                            <div
                              className={`font-medium text-sm ${
                                isDark ? "text-white" : "text-gray-900"
                              }`}
                            >
                              Currently assigned to:{" "}
                              {conversationData?.data?.assignedAgent?.name}
                            </div>
                            <div
                              className={`text-xs ${
                                isDark ? "text-gray-400" : "text-gray-600"
                              }`}
                            >
                              {conversationData?.data?.assignedAgent?.email}
                            </div>
                          </div>
                          <span
                            className={`px-2 py-1 rounded text-xs font-medium ${
                              isDark
                                ? "bg-blue-800 text-blue-200"
                                : "bg-blue-200 text-blue-700"
                            }`}
                          >
                            Active
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                )}

              {/* Show message if no agents available */}
              {isAdmin &&
                (!availableAgents || availableAgents.length === 0) && (
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <h4
                        className={`font-medium ${
                          isDark ? "text-white" : "text-gray-900"
                        }`}
                      >
                        Assign to Agent
                      </h4>
                      <span
                        className={`text-xs px-2 py-1 rounded ${
                          isDark
                            ? "bg-orange-900 text-orange-200"
                            : "bg-orange-100 text-orange-600"
                        }`}
                      >
                        Admin Only
                      </span>
                    </div>
                    <div
                      className={`p-4 rounded-lg border-2 border-dashed text-center ${
                        isDark
                          ? "bg-gray-800 border-gray-600 text-gray-400"
                          : "bg-gray-50 border-gray-300 text-gray-600"
                      }`}
                    >
                      <UserOutlined
                        className={`text-2xl mb-2 ${
                          isDark ? "text-gray-500" : "text-gray-400"
                        }`}
                      />
                      <div className="text-sm font-medium">
                        No Agents Available
                      </div>
                      <div className="text-xs mt-1">
                        No agents are currently online
                      </div>
                    </div>
                  </div>
                )}
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <h4
                  className={`font-medium mb-3 ${
                    isDark ? "text-white" : "text-gray-900"
                  }`}
                >
                  Visitor Feedback
                </h4>

                {feedbackData ? (
                  <div
                    className={`p-4 rounded-lg border ${
                      isDark
                        ? "bg-gray-700 border-gray-600"
                        : "bg-gray-50 border-gray-200"
                    }`}
                  >
                    <div className="space-y-3">
                      {/* Rating */}
                      <div>
                        <div
                          className={`text-sm font-medium mb-2 ${
                            isDark ? "text-gray-300" : "text-gray-700"
                          }`}
                        >
                          Rating:
                        </div>
                        <div className="flex items-center space-x-1">
                          {[1, 2, 3, 4, 5].map(star => (
                            <svg
                              key={star}
                              className={`w-5 h-5 ${
                                star <= (feedbackData.rating || 0)
                                  ? "text-yellow-400"
                                  : isDark
                                  ? "text-gray-600"
                                  : "text-gray-300"
                              }`}
                              fill="currentColor"
                              viewBox="0 0 20 20"
                            >
                              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                            </svg>
                          ))}
                          <span
                            className={`ml-2 text-sm font-medium ${
                              isDark ? "text-white" : "text-gray-900"
                            }`}
                          >
                            {feedbackData.rating || 0}/5
                          </span>
                        </div>
                      </div>

                      {/* Preference */}
                      {feedbackData.prefer && (
                        <div>
                          <div
                            className={`text-sm font-medium mb-2 ${
                              isDark ? "text-gray-300" : "text-gray-700"
                            }`}
                          >
                            Preference:
                          </div>
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              feedbackData.prefer === "BOT"
                                ? isDark
                                  ? "bg-blue-800 text-blue-200"
                                  : "bg-blue-100 text-blue-800"
                                : feedbackData.prefer ===
                                  ConversationHandoverStatus.AGENT
                                ? isDark
                                  ? "bg-green-800 text-green-200"
                                  : "bg-green-100 text-green-800"
                                : isDark
                                ? "bg-purple-800 text-purple-200"
                                : "bg-purple-100 text-purple-800"
                            }`}
                          >
                            {feedbackData.prefer ===
                            ConversationHandoverStatus.BOT
                              ? "BOT"
                              : feedbackData.prefer ===
                                ConversationHandoverStatus.AGENT
                              ? "AGENT"
                              : "OVERALL"}
                          </span>
                        </div>
                      )}

                      {/* Feedback Message */}
                      {feedbackData.feedback && (
                        <div>
                          <div
                            className={`text-sm font-medium mb-2 ${
                              isDark ? "text-gray-300" : "text-gray-700"
                            }`}
                          >
                            Feedback Message:
                          </div>
                          <div
                            className={`p-3 rounded-lg ${
                              isDark
                                ? "bg-gray-800 border border-gray-600"
                                : "bg-white border border-gray-200"
                            }`}
                          >
                            <p
                              className={`text-sm ${
                                isDark ? "text-gray-300" : "text-gray-700"
                              }`}
                            >
                              "{feedbackData.feedback}"
                            </p>
                          </div>
                        </div>
                      )}

                      {/* Timestamp */}
                      <div
                        className={`text-xs ${
                          isDark ? "text-gray-500" : "text-gray-500"
                        } pt-2 border-t ${
                          isDark ? "border-gray-600" : "border-gray-200"
                        }`}
                      >
                        Submitted:{" "}
                        {conversation.updatedAt
                          ? new Date(conversation.updatedAt).toLocaleString()
                          : "Unknown"}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div
                    className={`p-4 rounded-lg border-2 border-dashed text-center ${
                      isDark
                        ? "bg-gray-800 border-gray-600 text-gray-400"
                        : "bg-gray-50 border-gray-300 text-gray-600"
                    }`}
                  >
                    <div className="text-sm font-medium">No Feedback Yet</div>
                    <div className="text-xs mt-1">
                      Visitor hasn't provided feedback
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
        {activeTab === "info" &&
          canTakeConversation &&
          !isAssignedToCurrentUser && (
            <div
              className={`border-t p-4 lg:p-6 ${
                isDark ? "border-gray-700" : "border-gray-200"
              }`}
            >
              <h4
                className={`font-medium mb-3 text-sm lg:text-base ${
                  isDark ? "text-white" : "text-gray-900"
                }`}
              >
                Actions
              </h4>
              <div className="space-y-2">
                {/* {canTakeConversation && ( */}
                <button
                  onClick={onTakeConversation}
                  className="w-full px-3 lg:px-4 py-2 bg-blue-600 !text-white rounded-lg hover:bg-blue-700 transition-colors text-xs lg:text-sm font-medium cursor-pointer"
                >
                  Take Conversation
                </button>
                {/* )} */}

                {/* <button
                className={`w-full px-3 lg:px-4 py-2 border rounded-lg transition-colors text-xs lg:text-sm font-medium cursor-pointer ${
                  isDark
                    ? "border-gray-600 text-gray-300 hover:bg-gray-700"
                    : "border-gray-300 text-gray-700 hover:bg-gray-50"
                }`}
              >
                Block Visitor
              </button>
              <button
                className={`w-full px-3 lg:px-4 py-2 border rounded-lg transition-colors text-xs lg:text-sm font-medium cursor-pointer ${
                  isDark
                    ? "border-gray-600 text-gray-300 hover:bg-gray-700"
                    : "border-gray-300 text-gray-700 hover:bg-gray-50"
                }`}
              >
                Transfer Chat
              </button> */}
              </div>
            </div>
          )}
      </div>
    </div>
  );
}
