import { BarChartOutlined, CalendarOutlined, DownloadOutlined } from "@ant-design/icons";
import { Button, Col, Row, Space, Typography } from "antd";

const { Title, Text } = Typography;

interface AnalyticsHeaderProps {
    onExport: () => void;
}

export function AnalyticsHeader({ onExport }: AnalyticsHeaderProps) {
    return (
        <Row justify="space-between" align="middle" style={{ marginBottom: '24px' }}>
            <Col>
                <Title level={2} style={{ margin: 0 }}>
                    <BarChartOutlined style={{ marginRight: '8px' }} />
                    Analytics
                </Title>
                <Text type="secondary">Insights and performance metrics</Text>
            </Col>
            <Col>
                <Space>
                    <Button icon={<CalendarOutlined />}>
                        Last 7 Days
                    </Button>
                    <Button icon={<DownloadOutlined />} onClick={onExport}>
                        Export
                    </Button>
                </Space>
            </Col>
        </Row>
    );
}
