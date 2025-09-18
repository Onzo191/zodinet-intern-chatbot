"use client";

import { ColorModeContext } from "@/contexts/color-mode";
import { AnalyticsChartsProps } from "@/types";
import { Line } from "@ant-design/plots";
import { BarChartOutlined, LineChartOutlined } from "@ant-design/icons";
import { Card, Col, Row, Typography, Space, Divider } from "antd";
import { useContext, useMemo } from "react";

const { Title, Text } = Typography;

export function DashboardAnalyticsCharts({
  chartData,
  summaryStats,
  isLoading,
  viewMode, // daily | weekly | monthly
}: AnalyticsChartsProps & { viewMode: "daily" | "weekly" | "monthly" }) {
  const { mode } = useContext(ColorModeContext);
  const isDark = mode === "dark";

  // CSS to ensure component renders below notification panel
  const componentStyle = {
    position: 'relative' as const,
  };

  const aggregatedData = useMemo(() => {
    if (!chartData?.length) return [];

    const groupByKey: Record<string, typeof chartData> = {};

    chartData.forEach(m => {
      const date = new Date(m.date);
      date.setDate(date.getDate() + 1);
      let key: string;

      if (viewMode === "weekly") {
        const weekStart = new Date(date);
        weekStart.setDate(date.getDate() - date.getDay());
        key = weekStart.toISOString().slice(0, 10);
      } else if (viewMode === "monthly") {
        key = `${date.getFullYear()}-${(date.getMonth() + 1)
          .toString()
          .padStart(2, "0")}`;
      } else {
        // key = m.date.slice(0, 10);
        key = date.toISOString().slice(0, 10);
      }

      if (!groupByKey[key]) groupByKey[key] = [];
      groupByKey[key].push(m);
    });

    return Object.entries(groupByKey).map(([key, items]) => ({
      date: key,
      conversationCount: items.reduce(
        (sum, i) => sum + (i.conversationCount ?? 0),
        0
      ),
      messageCount: items.reduce((sum, i) => sum + (i.messageCount ?? 0), 0),
      totalTokenUsage: items.reduce(
        (sum, i) => sum + (i.totalTokenUsage ?? 0),
        0
      ),
      aiResolvedCount: items.reduce(
        (sum, i) => sum + (i.aiResolvedCount ?? 0),
        0
      ),
      handoffCount: items.reduce((sum, i) => sum + (i.handoffCount ?? 0), 0),
    }));
  }, [chartData, viewMode]);

  const lineData = aggregatedData.flatMap(m => [
    { date: m.date, type: "Total Conversations", value: m.conversationCount },
    { date: m.date, type: "Total Messages", value: m.messageCount },
    { date: m.date, type: "Token Usage", value: m.totalTokenUsage },
  ]);

  const seriesColors: Record<string, string> = {
    "Total Conversations": "#1890ff",
    "Total Messages": "#52c41a",
    "Token Usage": "#faad14",
  };

  return (
    <Row gutter={[24, 24]} className="mb-6" style={componentStyle}>
      <Col span={24}>
        <Card
          className={`rounded-2xl border-none shadow-lg overflow-hidden ${isDark
              ? 'bg-gradient-to-br from-gray-800 to-gray-900/30'
              : 'bg-gradient-to-br from-white to-gray-50/30'
            }`}
          style={{
            ...componentStyle,
            backgroundColor: isDark ? '#1f2937' : '#ffffff',
            borderColor: isDark ? '#374151' : '#e5e7eb',
          }}
          bodyStyle={{ padding: 0 }}
        >
          {/* Card Header */}
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6 text-white">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                  <LineChartOutlined className="text-2xl text-white" />
                </div>
                <div>
                  <Title level={3} className="text-white mb-0">
                    Chat & Token Metrics
                  </Title>
                  <Text className="text-blue-100">
                    Performance insights over time
                  </Text>
                </div>
              </div>
              <div className="text-right">
                <Text className="text-blue-100 text-sm block">
                  View Mode: {viewMode.charAt(0).toUpperCase() + viewMode.slice(1)}
                </Text>
                <Text className="text-white font-semibold">
                  {aggregatedData.length} data points
                </Text>
              </div>
            </div>
          </div>

          {/* Chart Content */}
          <div className={`p-6 ${isDark ? 'bg-gray-800' : 'bg-white'}`}>
            {isLoading ? (
              <div className="flex items-center justify-center h-96">
                <div className="text-center space-y-4">
                  <div className={`w-12 h-12 border-4 rounded-full animate-spin mx-auto ${isDark
                      ? 'border-gray-600 border-t-blue-400'
                      : 'border-blue-200 border-t-blue-600'
                    }`}></div>
                  <Text className={isDark ? 'text-gray-400' : 'text-gray-500'}>Loading analytics data...</Text>
                </div>
              </div>
            ) : aggregatedData.length === 0 ? (
              <div className="flex items-center justify-center h-96">
                <div className="text-center space-y-4">
                  <BarChartOutlined className={`text-6xl ${isDark ? 'text-gray-600' : 'text-gray-300'}`} />
                  <div>
                    <Title level={4} className={`mb-2 ${isDark ? 'text-gray-400' : 'text-gray-400'}`}>No Data Available</Title>
                    <Text className={isDark ? 'text-gray-500' : 'text-gray-500'}>
                      No analytics data found for the selected period
                    </Text>
                  </div>
                </div>
              </div>
            ) : (
              <Line
                data={lineData}
                xField="date"
                yField="value"
                seriesField="type"
                color={(series: { type: string }) => seriesColors[series.type]}
                autoFit
                smooth
                point={{ size: 4, shape: "circle" }}
                legend={{ position: "top-left" }}
                theme={mode === "dark" ? "dark" : "light"}
              />
            )}
          </div>
        </Card>
      </Col>
    </Row>
  );
}
