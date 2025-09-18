import { CheckCircleOutlined, ExclamationCircleOutlined, FileOutlined, LoadingOutlined } from "@ant-design/icons";
import { Card, Col, Row, Statistic } from "antd";
import { DocumentsStatsProps } from "../../types";

export function DocumentsStats({ stats }: DocumentsStatsProps) {
    return (
        <Row gutter={16} style={{ marginBottom: '24px' }}>
            <Col span={6}>
                <Card>
                    <Statistic
                        title="Total Documents"
                        value={stats.total}
                        prefix={<FileOutlined />}
                    />
                </Card>
            </Col>
            <Col span={6}>
                <Card>
                    <Statistic
                        title="Ready"
                        value={stats.ready}
                        valueStyle={{ color: '#52c41a' }}
                        prefix={<CheckCircleOutlined />}
                    />
                </Card>
            </Col>
            <Col span={6}>
                <Card>
                    <Statistic
                        title="Processing"
                        value={stats.processing}
                        valueStyle={{ color: '#1890ff' }}
                        prefix={<LoadingOutlined />}
                    />
                </Card>
            </Col>
            <Col span={6}>
                <Card>
                    <Statistic
                        title="Failed"
                        value={stats.failed}
                        valueStyle={{ color: '#ff4d4f' }}
                        prefix={<ExclamationCircleOutlined />}
                    />
                </Card>
            </Col>
        </Row>
    );
}
