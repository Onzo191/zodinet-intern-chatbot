import { FileTextOutlined } from "@ant-design/icons";
import { Col, Row, Typography } from "antd";

const { Title, Text } = Typography;

interface KnowledgeBaseHeaderProps {
    siteName?: string;
}

export function KnowledgeBaseHeader({ siteName }: KnowledgeBaseHeaderProps) {
    return (
        <Row justify="space-between" align="middle" style={{ marginBottom: '24px' }}>
            <Col>
                <Title level={2} style={{ margin: 0 }}>
                    <FileTextOutlined style={{ marginRight: '8px' }} />
                    Documents & Status
                </Title>
                <Text type="secondary">
                    {siteName} - View document status and processing information
                </Text>
            </Col>
        </Row>
    );
}
