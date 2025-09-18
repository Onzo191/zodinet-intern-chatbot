import { BankOutlined } from "@ant-design/icons";
import { Card, Col, Row, Statistic } from "antd";
import { OrganizationStatisticsProps } from "../../types";

export function OrganizationStatistics({ stats }: OrganizationStatisticsProps) {
    return (
        <Row gutter={16} style={{ marginBottom: '24px' }}>
            <Col span={6}>
                <Card>
                    <Statistic
                        title="Total Organizations"
                        value={stats.total}
                        prefix={<BankOutlined />}
                    />
                </Card>
            </Col>
            <Col span={6}>
                <Card>
                    <Statistic
                        title="With Sites"
                        value={stats.withSites}
                        valueStyle={{ color: '#1890ff' }}
                    />
                </Card>
            </Col>
            <Col span={6}>
                <Card>
                    <Statistic
                        title="Total Sites"
                        value={stats.totalSites}
                        valueStyle={{ color: '#52c41a' }}
                    />
                </Card>
            </Col>
            <Col span={6}>
                <Card>
                    <Statistic
                        title="With Users"
                        value={stats.withUsers}
                        valueStyle={{ color: '#722ed1' }}
                    />
                </Card>
            </Col>
        </Row>
    );
}
