// DashboardAnalyticsSummary.tsx
import { ColorModeContext } from "@/contexts/color-mode";
import { AnalyticsSummaryProps } from "@/types";
import { ArrowUpOutlined, ArrowDownOutlined, MessageOutlined, RobotOutlined, CommentOutlined, BarChartOutlined } from "@ant-design/icons";
import { Card, Col, Row, Statistic, Typography, Progress } from "antd";
import React, { useContext } from "react";

const { Text } = Typography;

export function DashboardAnalyticsSummary({ stats }: AnalyticsSummaryProps) {
  const { mode } = useContext(ColorModeContext);
  const isDark = mode === "dark";

  if (!stats) return null;

  const {
    totalConversations,
    totalTokenUsage,
    avgTokenPerMessage,
    avgTokensPerConversation,
    conversationGrowth,
  } = stats;

  // CSS to ensure components render below notification panel
  const componentStyle = {
    position: 'relative' as const,
  };

  const statisticCards = [
    {
      title: "Total Conversations",
      value: totalConversations,
      icon: <CommentOutlined className="text-2xl text-blue-500" />,
      growth: conversationGrowth,
      color: 'blue',
      bgGradient: 'from-blue-500 to-blue-400',
      shadowColor: 'shadow-blue-500/30',
    },
    {
      title: "Total Token Usage",
      value: totalTokenUsage ?? 0,
      icon: <RobotOutlined className="text-2xl text-green-500" />,
      color: 'green',
      bgGradient: 'from-green-500 to-green-400',
      shadowColor: 'shadow-green-500/30',
    },
    {
      title: "Avg. Tokens per Message",
      value: avgTokenPerMessage?.toFixed(1) ?? 0,
      icon: <MessageOutlined className="text-2xl text-yellow-500" />,
      color: 'yellow',
      bgGradient: 'from-yellow-500 to-yellow-400',
      shadowColor: 'shadow-yellow-500/30',
    },
    {
      title: "Avg. Tokens per Conversation",
      value: avgTokensPerConversation?.toFixed(1) ?? 0,
      icon: <BarChartOutlined className="text-2xl text-pink-500" />,
      color: 'pink',
      bgGradient: 'from-pink-500 to-pink-400',
      shadowColor: 'shadow-pink-500/30',
    },
  ];

  return (
    <Row gutter={[24, 24]} className="mb-8" style={componentStyle}>
      {statisticCards.map((card, index) => (
        <Col key={index} xs={24} sm={12} lg={6}>
          <Card
            className={`rounded-2xl border-none shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all duration-300 h-36 overflow-hidden ${isDark ? 'bg-gray-800 hover:bg-gray-750' : 'bg-white'
              }`}
            style={{
              ...componentStyle,
              backgroundColor: isDark ? '#1f2937' : '#ffffff',
              borderColor: isDark ? '#374151' : '#e5e7eb',
            }}
            bodyStyle={{
              padding: '24px',
              height: '100%',
            }}
          >
            <div className={`relative h-full flex flex-col justify-between ${isDark ? 'bg-gradient-to-br from-gray-800 to-gray-900' : 'bg-gradient-to-br from-white to-gray-50'
              }`}>
              {/* Decorative Background Element */}
              <div className={`absolute -top-2 -right-2 w-20 h-20 bg-gradient-to-br ${card.bgGradient} rounded-full opacity-10 transform -rotate-12`} />

              {/* Content */}
              <div className="relative">
                <div className="flex items-center justify-between mb-4">
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${card.bgGradient} flex items-center justify-center ${card.shadowColor} shadow-lg`}>
                    {React.cloneElement(card.icon, { className: 'text-2xl text-white' })}
                  </div>

                  {card.growth !== undefined && (
                    <div className={`flex items-center px-2 py-1 rounded-full text-xs font-semibold ${card.growth >= 0
                      ? isDark
                        ? 'bg-green-900/50 text-green-400 border border-green-600/30'
                        : 'bg-green-50 text-green-600 border border-green-200'
                      : isDark
                        ? 'bg-red-900/50 text-red-400 border border-red-600/30'
                        : 'bg-red-50 text-red-600 border border-red-200'
                      }`}>
                      {card.growth >= 0 ? (
                        <ArrowUpOutlined className="text-xs mr-1" />
                      ) : (
                        <ArrowDownOutlined className="text-xs mr-1" />
                      )}
                      {Math.abs(card.growth).toFixed(1)}%
                    </div>
                  )}
                </div>

                <Text className={`text-sm font-medium mb-2 block ${isDark ? 'text-gray-400' : 'text-gray-500'
                  }`}>
                  {card.title}
                </Text>

                <Text className={`text-3xl font-bold leading-none ${isDark ? 'text-gray-100' : 'text-gray-800'
                  }`}>
                  {typeof card.value === 'string' ? card.value : (card.value ?? 0).toLocaleString()}
                </Text>
              </div>
            </div>
          </Card>
        </Col>
      ))}
    </Row>
  );
}
