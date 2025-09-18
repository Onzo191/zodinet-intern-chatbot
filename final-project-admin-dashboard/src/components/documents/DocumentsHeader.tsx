import { FileOutlined, ReloadOutlined, UploadOutlined } from "@ant-design/icons";
import { Button, Col, Row, Space, Typography } from "antd";

const { Title, Text } = Typography;

interface DocumentsHeaderProps {
    onRefresh: () => void;
    onUpload: () => void;
    isLoading: boolean;
}

export function DocumentsHeader({ onRefresh, onUpload, isLoading }: DocumentsHeaderProps) {
    return (
        <Row justify="space-between" align="middle" style={{ marginBottom: '24px' }}>
            <Col>
                <Title level={2} style={{ margin: 0 }}>
                    <FileOutlined style={{ marginRight: '8px' }} />
                    Documents
                </Title>
                <Text type="secondary">Manage and monitor all knowledge base documents</Text>
            </Col>
            <Col>
                <Space>
                    <Button
                        icon={<ReloadOutlined />}
                        onClick={onRefresh}
                        loading={isLoading}
                    >
                        Refresh
                    </Button>
                    <Button
                        type="primary"
                        icon={<UploadOutlined />}
                        onClick={onUpload}
                    >
                        Upload Document
                    </Button>
                </Space>
            </Col>
        </Row>
    );
}
