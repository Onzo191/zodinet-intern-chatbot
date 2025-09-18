import { CheckCircleOutlined, ExclamationCircleOutlined, FileTextOutlined, LoadingOutlined } from "@ant-design/icons";
import { Card, Col, Row, Statistic } from "antd";

interface KnowledgeBaseStatisticsProps {
    stats: {
        totalDocuments: number;
        readyDocuments: number;
        processingDocuments: number;
        failedDocuments: number;
    };
}

export function KnowledgeBaseStatistics({
    stats
}: KnowledgeBaseStatisticsProps) {
    return (
        <Row gutter={16} style={{ marginBottom: '24px' }}>
            <Col span={6}>
                <Card>
                    <Statistic
                        title="Total Documents"
                        value={stats.totalDocuments}
                        prefix={<FileTextOutlined />}
                    />
                </Card>
            </Col>
            <Col span={6}>
                <Card>
                    <Statistic
                        title="Ready Documents"
                        value={stats.readyDocuments}
                        prefix={<CheckCircleOutlined />}
                        valueStyle={{ color: '#52c41a' }}
                    />
                </Card>
            </Col>
            <Col span={6}>
                <Card>
                    <Statistic
                        title="Processing Documents"
                        value={stats.processingDocuments}
                        prefix={<LoadingOutlined />}
                        valueStyle={{ color: '#1890ff' }}
                    />
                </Card>
            </Col>
            <Col span={6}>
                <Card>
                    <Statistic
                        title="Failed Documents"
                        value={stats.failedDocuments}
                        prefix={<ExclamationCircleOutlined />}
                        valueStyle={{ color: '#ff4d4f' }}
                    />
                </Card>
            </Col>
        </Row>
    );
}
