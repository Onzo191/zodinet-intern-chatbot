import { BankOutlined, PlusOutlined, ReloadOutlined } from "@ant-design/icons";
import { Button, Col, Row, Space, Typography } from "antd";

const { Title, Text } = Typography;

interface OrganizationListHeaderProps {
    onRefresh: () => void;
    isLoading: boolean;
    onAddOrganization: () => void;
}

export function OrganizationListHeader({ onRefresh, isLoading, onAddOrganization }: OrganizationListHeaderProps) {
    return (
        <Row justify="space-between" align="middle" style={{ marginBottom: '24px' }}>
            <Col>
                <Title level={2} style={{ margin: 0 }}>
                    <BankOutlined style={{ marginRight: '8px' }} />
                    Organizations
                </Title>
                <Text type="secondary">Manage your organizations and their settings</Text>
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
                        icon={<PlusOutlined />}
                        onClick={onAddOrganization}
                    >
                        Add Organization
                    </Button>
                </Space>
            </Col>
        </Row>
    );
}
