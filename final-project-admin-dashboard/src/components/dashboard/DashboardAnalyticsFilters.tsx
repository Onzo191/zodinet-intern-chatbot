// DashboardAnalyticsFilters.tsx
import { ColorModeContext } from "@/contexts/color-mode";
import { DashboardAnalyticsFiltersProps } from "@/types";
import { FilterOutlined, CalendarOutlined, GlobalOutlined } from "@ant-design/icons";
import { Card, Col, Row, Segmented, Select, Typography, Space } from "antd";
import { useContext } from "react";

const { Text, Title } = Typography;

export function DashboardAnalyticsFilters({
  sites,
  selectedSite,
  onSiteChange,
  period,
  onPeriodChange,
}: DashboardAnalyticsFiltersProps) {
  const { mode } = useContext(ColorModeContext);
  const isDark = mode === "dark";

  // CSS to ensure component renders below notification panel
  const componentStyle = {
    position: 'relative' as const,
  };

  return (
    <Card
      className={`mb-6 rounded-2xl border-none shadow-lg ${isDark
          ? 'bg-gradient-to-r from-gray-800 to-gray-750'
          : 'bg-gradient-to-r from-white to-gray-50/50'
        }`}
      style={{
        ...componentStyle,
        backgroundColor: isDark ? '#1f2937' : '#ffffff',
        borderColor: isDark ? '#374151' : '#e5e7eb',
      }}
    >
      <div className="p-2">
        <div className="flex items-center mb-6">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center mr-3">
            <FilterOutlined className="text-white text-lg" />
          </div>
          <Title level={4} className={`mb-0 ${isDark ? 'text-gray-100' : 'text-gray-800'}`}>
            Analytics Filters
          </Title>
        </div>

        <Row gutter={[24, 16]}>
          <Col xs={24} sm={12} lg={8}>
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <GlobalOutlined className="text-blue-500" />
                <Text className={`font-semibold ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Site Selection</Text>
              </div>
              <Select
                className="w-full"
                size="large"
                placeholder="All Sites"
                allowClear
                value={selectedSite}
                onChange={onSiteChange}
                style={{
                  borderRadius: '12px',
                }}
                dropdownStyle={{
                  backgroundColor: isDark ? '#374151' : '#ffffff',
                  borderColor: isDark ? '#4b5563' : '#e5e7eb',
                }}
              >
                {sites.map(site => (
                  <Select.Option key={site.id} value={site.id}>
                    <div className="flex items-center py-1">
                      <div className="w-2 h-2 rounded-full bg-blue-500 mr-3"></div>
                      {site.name}
                    </div>
                  </Select.Option>
                ))}
              </Select>
            </div>
          </Col>

          <Col xs={24} sm={12} lg={8}>
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <CalendarOutlined className="text-green-500" />
                <Text className={`font-semibold ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Time Period</Text>
              </div>
              <Segmented
                className="w-full"
                size="large"
                options={[
                  {
                    label: (
                      <div className="px-4 py-2 flex items-center justify-center">
                        <span className="font-medium">Daily</span>
                      </div>
                    ),
                    value: "daily"
                  },
                  {
                    label: (
                      <div className="px-4 py-2 flex items-center justify-center">
                        <span className="font-medium">Weekly</span>
                      </div>
                    ),
                    value: "weekly"
                  },
                  {
                    label: (
                      <div className="px-4 py-2 flex items-center justify-center">
                        <span className="font-medium">Monthly</span>
                      </div>
                    ),
                    value: "monthly"
                  },
                ]}
                value={period}
                onChange={val =>
                  onPeriodChange(val as "daily" | "weekly" | "monthly")
                }
              />
            </div>
          </Col>

          <Col xs={24} sm={24} lg={8}>
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <div className="w-4 h-4 rounded bg-gradient-to-r from-blue-500 to-purple-600"></div>
                <Text className={`font-semibold ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Quick Stats</Text>
              </div>
              <div className={`rounded-xl p-4 ${isDark
                  ? 'bg-gradient-to-r from-gray-700/50 to-gray-600/50'
                  : 'bg-gradient-to-r from-blue-50 to-purple-50'
                }`}>
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center">
                    <Text className={`text-2xl font-bold block ${isDark ? 'text-blue-400' : 'text-blue-600'
                      }`}>
                      {sites.length}
                    </Text>
                    <Text className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Active Sites</Text>
                  </div>
                  <div className="text-center">
                    <Text className={`text-2xl font-bold block ${isDark ? 'text-purple-400' : 'text-purple-600'
                      }`}>
                      {period === 'daily' ? '7D' : period === 'weekly' ? '4W' : '12M'}
                    </Text>
                    <Text className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Data Range</Text>
                  </div>
                </div>
              </div>
            </div>
          </Col>
        </Row>
      </div>
    </Card>
  );
}
