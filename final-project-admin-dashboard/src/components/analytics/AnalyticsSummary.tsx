import { AnalyticsSummaryProps } from "@/types";
import { Card, Col, Row, Statistic, Typography } from "antd";
import { formatDuration } from "../../../lib/utils";

const { Text } = Typography;

export function AnalyticsSummary({ stats }: AnalyticsSummaryProps) {
  if (!stats) return null;

  const {
    totalConversations,
    avgDuration,
    aiResolvedRate,
    conversationGrowth,
  } = stats;

  return (
    <Row gutter={16} style={{ marginBottom: 24 }}>
      <Col span={6}>
        <Card>
          <Statistic
            title="Total Conversations"
            value={totalConversations}
            suffix={
              <Text type={conversationGrowth >= 0 ? "success" : "danger"}>
                {conversationGrowth >= 0 ? "+" : ""}
                {conversationGrowth.toFixed(1)}%
              </Text>
            }
          />
        </Card>
      </Col>
      <Col span={6}>
        <Card>
          <Statistic
            title="Avg. Response Time"
            value={formatDuration(Math.round(avgDuration || 0))}
          />
        </Card>
      </Col>
      <Col span={6}>
        <Card>
          <Statistic
            title="Containment Rate"
            value={aiResolvedRate?.toFixed(1)}
            suffix="%"
            valueStyle={{ color: "#52c41a" }}
          />
        </Card>
      </Col>
      <Col span={6}>
        <Card>
          <Statistic
            title="CSAT Score"
            value="4.2/5"
            suffix={<Text type="success">+0.2%</Text>}
          />
        </Card>
      </Col>
    </Row>
  );
}
