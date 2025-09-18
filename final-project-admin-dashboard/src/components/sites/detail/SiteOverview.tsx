import { UserRole } from "@/types/api";
import {
  BarChartOutlined,
  ClockCircleOutlined,
  MessageOutlined,
} from "@ant-design/icons";
import { Card, Col, Progress, Row, Statistic, Tag, Typography } from "antd";
import { useSession } from "next-auth/react";
import {
  getConversationStatusColor,
  getConversationStatusLabel,
  getDocumentStatusColor,
  getDocumentStatusLabel,
} from "../../../../lib/utils/status";
import { ConversationStatus, SiteOverviewProps } from "../../../types";

const { Text } = Typography;

export function SiteOverview({
  stats,
  documents,
  conversations,
  siteId,
}: SiteOverviewProps) {
  const { data: session } = useSession();
  const currentUser = session?.user;
  const isAgent = currentUser?.role === UserRole.AGENT;

  const siteDocuments = siteId
    ? documents.filter(doc => doc.site?.id === siteId)
    : documents;

  const siteConversations = siteId
    ? conversations.filter(conv => conv.siteId === siteId)
    : conversations;

  const siteActiveConversations = siteConversations.filter(
    conv => conv.status === ConversationStatus.ACTIVE
  );

  return (
    <div>
      {/* Site Statistics */}
      <Row gutter={16} style={{ marginBottom: "24px" }}>
        <Col span={6}>
          <Card hoverable>
            <Statistic
              title="Total Conversations"
              value={siteConversations.length}
              prefix={<MessageOutlined style={{ color: "#1890ff" }} />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card hoverable>
            <Statistic
              title="Active Conversations"
              value={siteActiveConversations.length}
              valueStyle={{ color: "#52c41a" }}
              prefix={<MessageOutlined style={{ color: "#52c41a" }} />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card hoverable>
            <Statistic
              title="Avg Response Time"
              value={`${stats.avgResponse}s`}
              prefix={<ClockCircleOutlined style={{ color: "#722ed1" }} />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card hoverable>
            <Statistic
              title="AI Containment Rate"
              value={`${stats.containmentRate}%`}
              valueStyle={{
                color: stats.containmentRate >= 70 ? "#52c41a" : "#faad14",
              }}
              prefix={
                <BarChartOutlined
                  style={{
                    color: stats.containmentRate >= 70 ? "#52c41a" : "#faad14",
                  }}
                />
              }
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={16} style={{ marginBottom: "24px" }}>
        {!isAgent && (
          <Col span={6}>
            <Card hoverable>
              <Statistic
                title="Knowledge Base"
                value={siteDocuments.length}
                suffix="docs"
              />
            </Card>
          </Col>
        )}
        <Col span={isAgent ? 24 : 18}>
          <Card title="AI Performance Overview" hoverable>
            <div style={{ marginBottom: "16px" }}>
              <Text strong>Containment Rate: </Text>
              <Tag
                color={
                  stats.containmentRate >= 70
                    ? "green"
                    : stats.containmentRate >= 50
                    ? "orange"
                    : "red"
                }
              >
                {stats.containmentRate >= 70
                  ? "Excellent"
                  : stats.containmentRate >= 50
                  ? "Good"
                  : "Needs Improvement"}
              </Tag>
            </div>
            <Progress
              percent={stats.containmentRate}
              strokeColor={stats.containmentRate >= 70 ? "#52c41a" : "#faad14"}
              format={percent => `${percent}%`}
              strokeWidth={8}
            />
            <Text
              type="secondary"
              style={{ fontSize: "12px", marginTop: "8px", display: "block" }}
            >
              AI is successfully handling {stats.containmentRate}% of
              conversations without human intervention
            </Text>
          </Card>
        </Col>
      </Row>

      {/* Recent Activity */}
      <Row gutter={16}>
        {!isAgent && (
          <Col span={12}>
            <Card title="Recent Documents" size="small">
              {siteDocuments.slice(0, 5).map(doc => (
                <div
                  key={doc.id}
                  style={{
                    marginBottom: "8px",
                    display: "flex",
                    justifyContent: "space-between",
                  }}
                >
                  <Text>{doc.title}</Text>
                  <Tag color={getDocumentStatusColor(doc.status)}>
                    {getDocumentStatusLabel(doc.status)}
                  </Tag>
                </div>
              ))}
              {siteDocuments.length === 0 && (
                <Text type="secondary">No documents uploaded yet</Text>
              )}
            </Card>
          </Col>
        )}
        <Col span={isAgent ? 24 : 12}>
          <Card title="Recent Conversations" size="small">
            {siteConversations.slice(0, 5).map(conv => (
              <div
                key={conv.id}
                style={{
                  marginBottom: "8px",
                  display: "flex",
                  justifyContent: "space-between",
                }}
              >
                <Text>{conv.visitorName}</Text>
                <Tag color={getConversationStatusColor(conv.status)}>
                  {getConversationStatusLabel(conv.status)}
                </Tag>
              </div>
            ))}
            {siteConversations.length === 0 && (
              <Text type="secondary">No conversations yet</Text>
            )}
          </Card>
        </Col>
      </Row>
    </div>
  );
}
