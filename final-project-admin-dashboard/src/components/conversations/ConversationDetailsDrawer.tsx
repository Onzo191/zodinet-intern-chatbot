"use client";
import { formatDateLocal } from "@/lib/formatDate";
import { useDataProvider } from "@/providers";
import { UserOutlined } from "@ant-design/icons";
import {
  Avatar,
  Button,
  Card,
  Descriptions,
  Drawer,
  Space,
  Tag,
  Timeline,
  Typography,
  message,
} from "antd";
import { useState } from "react";
import {
  getConversationStatusColor,
  getConversationStatusLabel,
  getHandoverStatusColor,
  getHandoverStatusLabel,
} from "../../../lib/utils/status";
import { IConversation } from "../../types";

interface ConversationDetailsDrawerProps {
  open: boolean;
  onViewChat: (conversation: IConversation) => void;
  onClose: () => void;
  conversation: IConversation | null;
}

export function ConversationDetailsDrawer({
  open,
  onViewChat,
  onClose,
  conversation,
}: ConversationDetailsDrawerProps) {
  const [exportFormat, setExportFormat] = useState<"json" | "csv">("json");
  const dataProvider = useDataProvider();
  const [isExporting, setIsExporting] = useState(false);

  if (!conversation) return null;

  const handleExportConversation = async () => {
    try {
      setIsExporting(true);
      const blob = await dataProvider.exportConversation({
        id: conversation.id,
        format: exportFormat,
      });

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute(
        "download",
        `conversation-${conversation.id}.${exportFormat}`
      );
      document.body.appendChild(link);
      link.click();
      link.remove();

      message.success(
        `Exported conversation as ${exportFormat.toUpperCase()} successfully.`
      );
    } catch (error) {
      message.error("Export failed");
      console.error("Export error:", error);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <Drawer
      title="Conversation Details"
      open={open}
      onClose={onClose}
      width={Math.min(
        600,
        window.innerWidth > 768 ? 600 : window.innerWidth * 0.9
      )}
      styles={{
        body: { padding: "12px" },
        header: { padding: "16px 12px" },
      }}
    >
      <div>
        <Space style={{ marginBottom: 16 }}>
          <Card
            size="small"
            bodyStyle={{ padding: 4, minWidth: 120 }}
            style={{ marginRight: 8 }}
          >
            <Typography.Text
              type="secondary"
              style={{ fontSize: 13, marginRight: 8 }}
            >
              File type:
            </Typography.Text>
            <Button.Group>
              <Button
                type={exportFormat === "json" ? "primary" : "default"}
                onClick={() => setExportFormat("json")}
                style={{ minWidth: 60 }}
              >
                JSON
              </Button>
              <Button
                type={exportFormat === "csv" ? "primary" : "default"}
                onClick={() => setExportFormat("csv")}
                style={{ minWidth: 60 }}
              >
                CSV
              </Button>
            </Button.Group>
          </Card>
          <Button
            type="primary"
            onClick={handleExportConversation}
            loading={isExporting}
          >
            Export Conversation
          </Button>
        </Space>

        {/* Basic Info */}
        <Card
          title="Basic Information"
          size="small"
          style={{ marginBottom: "16px" }}
        >
          <Descriptions column={1} size="small">
            <Descriptions.Item label="Conversation ID">
              {conversation.id}
            </Descriptions.Item>
            <Descriptions.Item label="Visitor Name">
              {conversation.visitorName}
            </Descriptions.Item>
            <Descriptions.Item label="Visitor Email">
              {conversation.visitorEmail}
            </Descriptions.Item>
            <Descriptions.Item label="Site">
              {conversation.site?.name || "Unknown"}
            </Descriptions.Item>
            <Descriptions.Item label="Status">
              <Tag color={getConversationStatusColor(conversation.status)}>
                {getConversationStatusLabel(conversation.status)}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="Handover Status">
              <Tag color={getHandoverStatusColor(conversation.handoverStatus)}>
                {getHandoverStatusLabel(conversation.handoverStatus)}
              </Tag>
            </Descriptions.Item>
          </Descriptions>
        </Card>

        {/* Agent Info */}
        {conversation.assignedAgent && (
          <Card
            title="Assigned Agent"
            size="small"
            style={{ marginBottom: "16px" }}
          >
            <div style={{ display: "flex", alignItems: "center" }}>
              <Avatar icon={<UserOutlined />} style={{ marginRight: "12px" }} />
              <div>
                <Typography.Text strong>
                  {conversation.assignedAgent.name}
                </Typography.Text>
                <br />
                <Typography.Text type="secondary">
                  {conversation.assignedAgent.email}
                </Typography.Text>
              </div>
            </div>
          </Card>
        )}

        {/* Topics */}
        {conversation.topicTags && conversation.topicTags.length > 0 && (
          <Card title="Topics" size="small" style={{ marginBottom: "16px" }}>
            <Space wrap>
              {conversation.topicTags.map(tag => (
                <Tag key={tag}>{tag}</Tag>
              ))}
            </Space>
          </Card>
        )}

        {/* Timeline */}
        <Card title="Timeline" size="small" style={{ marginBottom: "16px" }}>
          <Timeline>
            <Timeline.Item color="blue">
              <Typography.Text strong>Conversation Started</Typography.Text>
              <br />
              <Typography.Text type="secondary">
                {formatDateLocal(conversation.startedAt)}
              </Typography.Text>
            </Timeline.Item>

            {conversation.lastMessageAt && (
              <Timeline.Item color="green">
                <Typography.Text strong>Last Message</Typography.Text>
                <br />
                <Typography.Text type="secondary">
                  {formatDateLocal(conversation.lastMessageAt)}
                </Typography.Text>
              </Timeline.Item>
            )}

            {conversation.unassignedAt && (
              <Timeline.Item color="orange">
                <Typography.Text strong>Agent Unassigned</Typography.Text>
                <br />
                <Typography.Text type="secondary">
                  {formatDateLocal(conversation.unassignedAt)}
                </Typography.Text>
              </Timeline.Item>
            )}

            {conversation.closedAt && (
              <Timeline.Item color="red">
                <Typography.Text strong>Conversation Closed</Typography.Text>
                <br />
                <Typography.Text type="secondary">
                  {formatDateLocal(conversation.closedAt)}
                </Typography.Text>
              </Timeline.Item>
            )}

            {conversation.archivedAt && (
              <Timeline.Item color="gray">
                <Typography.Text strong>Conversation Archived</Typography.Text>
                <br />
                <Typography.Text type="secondary">
                  {formatDateLocal(conversation.archivedAt)}
                </Typography.Text>
              </Timeline.Item>
            )}
          </Timeline>
        </Card>

        {/* Summary */}
        {conversation.summary && (
          <Card title="Summary" size="small" style={{ marginBottom: "16px" }}>
            <Typography.Text>{conversation.summary}</Typography.Text>
          </Card>
        )}

        {/* Initial Messages */}
        {conversation.initialMessages && (
          <Card title="Initial Messages" size="small">
            <div
              style={{
                backgroundColor: "#f6f8fa",
                padding: "12px",
                borderRadius: "6px",
                maxHeight: "200px",
                overflowY: "auto",
              }}
            >
              <Typography.Text style={{ whiteSpace: "pre-wrap" }}>
                {conversation.initialMessages}
              </Typography.Text>
            </div>
          </Card>
        )}

        <Button
          type="primary"
          onClick={() => onViewChat(conversation)}
          style={{ marginLeft: 8 }}
        >
          View Chat
        </Button>
      </div>
    </Drawer>
  );
}
