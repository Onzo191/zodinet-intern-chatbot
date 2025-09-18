import { useRefineCan } from "@/hooks/use-refine-can";
import { PlusOutlined, ReloadOutlined, TeamOutlined } from "@ant-design/icons";
import { Button, Col, Row, Space, Typography } from "antd";

const { Title, Text } = Typography;

interface UserListHeaderProps {
  onRefresh: () => void;
  isLoading: boolean;
  onAddUser: () => void;
}

export function UserListHeader({
  onRefresh,
  isLoading,
  onAddUser,
}: UserListHeaderProps) {
  const { data: canCreate } = useRefineCan({
    resource: "users",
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
          <TeamOutlined style={{ marginRight: "8px" }} />
          Users
        </Title>
        <Text type="secondary">Manage team members and their permissions</Text>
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
            <Button type="primary" icon={<PlusOutlined />} onClick={onAddUser}>
              Add User
            </Button>
          )}
        </Space>
      </Col>
    </Row>
  );
}
