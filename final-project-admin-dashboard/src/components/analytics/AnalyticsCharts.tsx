"use client";

import { ColorModeContext } from "@/contexts/color-mode";
import { AnalyticsChartsProps } from "@/types";
import { Line } from "@ant-design/plots";
import {
  theme as antdTheme,
  Card,
  Col,
  Progress,
  Rate,
  Row,
  Segmented,
  Tooltip,
  Typography,
} from "antd";
import { useContext, useMemo, useState } from "react";

const { Text } = Typography;

type FeedbackItem = {
  rating: number;
  prefer: "AGENT" | "BOT" | "OVERALL";
  feedback: string;
};

export function AnalyticsCharts({
  chartData,
  summaryStats,
  isLoading,
}: AnalyticsChartsProps) {
  const { mode } = useContext(ColorModeContext);
  const { token } = antdTheme.useToken();
  const [viewMode, setViewMode] = useState<"daily" | "weekly" | "monthly">(
    "daily"
  );

  const aiResolvedRate = summaryStats?.aiResolvedRate ?? 0;
  const handoffRate = summaryStats?.handoffRate ?? 0;

  // Aggregate chart data
  const aggregatedData = useMemo(() => {
    if (!chartData?.length) return [];

    const groupByKey: Record<string, typeof chartData> = {};

    chartData.forEach(m => {
      let key: string;
      const date = new Date(m.date);

      if (viewMode === "weekly") {
        const weekStart = new Date(date);
        weekStart.setDate(date.getDate() - date.getDay());
        key = weekStart.toISOString().slice(0, 10);
      } else if (viewMode === "monthly") {
        key = `${date.getFullYear()}-${(date.getMonth() + 1)
          .toString()
          .padStart(2, "0")}`;
      } else {
        key = m.date.slice(0, 10);
      }

      if (!groupByKey[key]) groupByKey[key] = [];
      groupByKey[key].push(m);
    });

    return Object.entries(groupByKey).map(([key, items]) => ({
      date: key,
      conversationCount: items.reduce((sum, i) => sum + i.conversationCount, 0),
      aiResolvedCount: items.reduce((sum, i) => sum + i.aiResolvedCount, 0),
      handoffCount: items.reduce((sum, i) => sum + i.handoffCount, 0),
      feedbacks: items.flatMap(i => i.feedbacks ?? []),
    }));
  }, [chartData, viewMode]);

  const lineData = aggregatedData.flatMap(m => [
    { date: m.date, type: "Total Conversations", value: m.conversationCount },
    { date: m.date, type: "AI Resolved", value: m.aiResolvedCount },
    { date: m.date, type: "Agent Handoff", value: m.handoffCount },
  ]);

  const segmentedOptions = [
    { label: "Daily", value: "daily" },
    { label: "Weekly", value: "weekly" },
    { label: "Monthly", value: "monthly" },
  ];

  // Feedback analytics
  const feedbackStats = useMemo(() => {
    const allFeedbacks: FeedbackItem[] = aggregatedData.flatMap(d =>
      (d.feedbacks ?? [])
        .map((f: any) => {
          if (
            f &&
            typeof f === "object" &&
            "rating" in f &&
            "prefer" in f &&
            "feedback" in f
          ) {
            return f as FeedbackItem;
          }
          return null;
        })
        .filter((f): f is FeedbackItem => f !== null)
    );

    const countByPrefer: Record<string, number> = {};
    allFeedbacks.forEach(f => {
      if (!countByPrefer[f.prefer]) countByPrefer[f.prefer] = 0;
      countByPrefer[f.prefer]++;
    });

    if (!allFeedbacks.length)
      return {
        avgRating: 0,
        byPrefer: {} as Record<string, number>,
        countByPrefer,
      };

    const avgRating =
      allFeedbacks.reduce((sum, f) => sum + f.rating, 0) / allFeedbacks.length;

    const byPrefer: Record<string, number[]> = {};
    allFeedbacks.forEach(f => {
      if (!byPrefer[f.prefer]) byPrefer[f.prefer] = [];
      byPrefer[f.prefer].push(f.rating);
    });

    const byPreferAvg: Record<string, number> = {};
    Object.entries(byPrefer).forEach(([key, arr]) => {
      byPreferAvg[key] = Math.round(
        arr.reduce((s, v) => s + v, 0) / arr.length
      );
    });

    return {
      avgRating: Math.round(avgRating),
      byPrefer: byPreferAvg,
      countByPrefer,
    };
  }, [aggregatedData]);

  const preferColors: Record<string, string> = {
    BOT: token.colorInfo,
    AGENT: token.colorWarning,
    OVERALL: token.colorSuccess,
  };

  return (
    <Row gutter={16} style={{ marginBottom: 24, alignItems: "stretch" }}>
      {/* Left: Chat Activity */}
      <Col span={16} style={{ display: "flex", flexDirection: "column" }}>
        <Card
          title={
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              Chat Activity
              <Segmented
                options={segmentedOptions}
                value={viewMode}
                onChange={val =>
                  setViewMode(val as "daily" | "weekly" | "monthly")
                }
              />
            </div>
          }
          loading={isLoading}
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            padding: 16,
          }}
        >
          <div style={{ flex: 1, display: "flex", alignItems: "center" }}>
            <Line
              data={lineData}
              xField="date"
              yField="value"
              seriesField="type"
              autoFit
              smooth
              point={{ size: 3, shape: "circle" }}
              theme={mode === "dark" ? "dark" : "light"}
            />
          </div>
        </Card>
      </Col>

      {/* Right: Containment Rate & Feedback */}
      <Col
        span={8}
        style={{ display: "flex", flexDirection: "column", gap: 16 }}
      >
        {/* Containment Rate */}
        <Card title="Containment Rate" style={{ textAlign: "center" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              gap: 24,
              marginBottom: 16,
            }}
          >
            <Progress
              type="circle"
              percent={aiResolvedRate}
              format={() => ""}
              width={140}
              strokeColor={token.colorSuccess}
              trailColor={token.colorInfo}
              strokeWidth={16}
            />
            <div style={{ textAlign: "left" }}>
              <Text strong style={{ color: token.colorSuccess, fontSize: 16 }}>
                AI Resolved: {aiResolvedRate}%
              </Text>
              <br />
              <Text strong style={{ color: token.colorInfo, fontSize: 16 }}>
                Agent Handoff: {handoffRate}%
              </Text>
            </div>
          </div>
        </Card>

        {/* Average Rating */}
        <Card title="Average Rating" style={{ textAlign: "center" }}>
          <Rate
            disabled
            allowHalf
            value={feedbackStats.avgRating}
            style={{ fontSize: 24 }}
          />
          <div style={{ marginTop: 8 }}>
            <Text type="secondary">
              Based on{" "}
              {Object.values(feedbackStats.countByPrefer).reduce(
                (s, v) => s + v,
                0
              )}{" "}
              feedback(s)
            </Text>
          </div>
        </Card>

        {/* User Preference as horizontal bars */}
        <Card title="User Preference" style={{ textAlign: "center" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {(() => {
              const counts = Object.values(feedbackStats.countByPrefer);
              const maxCount = Math.max(...counts, 1); // tránh chia cho 0
              return Object.entries(feedbackStats.countByPrefer).map(
                ([type, count]) => {
                  const percent = (count / maxCount) * 100;
                  return (
                    <Tooltip key={type} title={`${type}: ${count} feedback(s)`}>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 8,
                        }}
                      >
                        <Text style={{ width: 60, textAlign: "right" }}>
                          {type}
                        </Text>
                        <Progress
                          percent={percent}
                          strokeColor={preferColors[type]}
                          trailColor={token.colorBgContainer}
                          showInfo={false}
                          style={{ flex: 1 }}
                        />
                        <Text>{count}</Text>
                      </div>
                    </Tooltip>
                  );
                }
              );
            })()}
          </div>
        </Card>
      </Col>
    </Row>
  );
}
