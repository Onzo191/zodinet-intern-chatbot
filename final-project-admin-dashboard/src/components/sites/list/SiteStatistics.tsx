import { DatabaseOutlined, GlobalOutlined } from "@ant-design/icons";
import { Card, Col, Row, Statistic } from "antd";
import { SiteStatisticsProps } from "../../../types";

export function SiteStatistics({ stats }: SiteStatisticsProps) {
    return (
        <Row gutter={16} style={{ marginBottom: '24px' }}>
            <Col span={6}>
                <Card>
                    <Statistic
                        title="Total Sites"
                        value={stats.total}
                        prefix={<GlobalOutlined />}
                    />
                </Card>
            </Col>
            <Col span={6}>
                <Card>
                    <Statistic
                        title="Active Sites"
                        value={stats.active}
                        valueStyle={{ color: '#52c41a' }}
                    />
                </Card>
            </Col>
            <Col span={6}>
                <Card>
                    <Statistic
                        title="With Knowledge Base"
                        value={stats.withKB}
                        valueStyle={{ color: '#1890ff' }}
                        prefix={<DatabaseOutlined />}
                    />
                </Card>
            </Col>
            <Col span={6}>
                <Card>
                    <Statistic
                        title="Setup Completion"
                        value={stats.total > 0 ? Math.round((stats.withKB / stats.total) * 100) : 0}
                        suffix="%"
                        valueStyle={{ color: '#722ed1' }}
                    />
                </Card>
            </Col>
        </Row>
    );
}
