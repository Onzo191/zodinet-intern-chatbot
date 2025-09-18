import { useRefineCan } from "@/hooks/use-refine-can";
import {
  GlobalOutlined,
  PlusOutlined,
  ReloadOutlined,
} from "@ant-design/icons";
import { Button, Col, Row, Space, Typography } from "antd";

const { Title, Text } = Typography;

interface SiteListHeaderProps {
  onRefresh: () => void;
  isLoading: boolean;
  onAddSite: () => void;
}

export function SiteListHeader({
  onRefresh,
  isLoading,
  onAddSite,
}: SiteListHeaderProps) {
  const { data: canCreate } = useRefineCan({
    resource: "sites",
    action: "create",
  });
  return (
    <Row
      justify="space-between"
      align="middle"
      style={{ marginBottom: "24px" }}
    >
      <Col>
        <Title level={2} style={{ margin: 0 }}>
          <GlobalOutlined style={{ marginRight: "8px" }} />
          Sites
        </Title>
        <Text type="secondary">Manage your website integrations</Text>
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

          {canCreate?.can && (
            <Button type="primary" icon={<PlusOutlined />} onClick={onAddSite}>
              Add Site
            </Button>
          )}
        </Space>
      </Col>
    </Row>
  );
}
