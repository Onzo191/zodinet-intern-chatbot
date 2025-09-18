import { Card, Col, Row, Select, Typography } from "antd";
import { AnalyticsFiltersProps } from "../../types";

const { Text } = Typography;

export function AnalyticsFilters({
  sites,
  selectedSite,
  onSiteChange,
  onDateRangeChange,
}: AnalyticsFiltersProps) {
  return (
    <Card style={{ marginBottom: "24px" }}>
      <Row gutter={16}>
        <Col span={8}>
          <Text strong>Site:</Text>
          <Select
            style={{ width: "100%", marginTop: "8px" }}
            placeholder="All Sites"
            allowClear
            value={selectedSite}
            onChange={onSiteChange}
          >
            {sites.map(site => (
              <Select.Option key={site.id} value={site.id}>
                {site.name}
              </Select.Option>
            ))}
          </Select>
        </Col>
        <Col span={8}>
          <Text strong>Latest Days:</Text>
          <Select
            style={{ width: "100%", marginTop: "8px" }}
            placeholder="Select number of days"
            defaultValue={7}
            onChange={value => {
              onDateRangeChange(String(value));
            }}
          >
            <Select.Option value={7}>Last 7 days</Select.Option>
            <Select.Option value={14}>Last 14 days</Select.Option>
            <Select.Option value={30}>Last 30 days</Select.Option>
            <Select.Option value={90}>Last 90 days</Select.Option>
          </Select>
        </Col>
      </Row>
    </Card>
  );
}
