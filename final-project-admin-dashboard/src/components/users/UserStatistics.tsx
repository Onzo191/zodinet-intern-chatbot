import { TeamOutlined } from "@ant-design/icons";
import { Card, Col, Row, Statistic } from "antd";
import { useSession } from "next-auth/react";
import { UserRole, UserStatisticsProps } from "../../types";

export function UserStatistics({ stats }: UserStatisticsProps) {
  const { data: session } = useSession();
  const isSuperAdmin = session?.user?.role === UserRole.SUPER_ADMIN;

  return (
    <Row gutter={16} style={{ marginBottom: "24px" }}>
      <Col span={8}>
        <Card>
          <Statistic
            title="Total Users"
            value={stats.total}
            prefix={<TeamOutlined />}
          />
        </Card>
      </Col>
      {isSuperAdmin && (
        <Col span={4}>
          <Card>
            <Statistic
              title="Super Admins"
              value={stats.superAdmins}
              valueStyle={{ color: "#f5222d" }}
            />
          </Card>
        </Col>
      )}
      <Col span={4}>
        <Card>
          <Statistic
            title="Admins"
            value={stats.admins}
            valueStyle={{ color: "#722ed1" }}
          />
        </Card>
      </Col>
      <Col span={4}>
        <Card>
          <Statistic
            title="Agents"
            value={stats.agents}
            valueStyle={{ color: "#1890ff" }}
          />
        </Card>
      </Col>
      {/* <Col span={4}>
                <Card>
                    <Statistic
                        title="Employees"
                        value={stats.employees}
                        valueStyle={{ color: '#52c41a' }}
                    />
                </Card>
            </Col> */}
      <Col span={4}>
        <Card>
          <Statistic
            title="Customers"
            value={stats.customers}
            valueStyle={{ color: "#faad14" }}
          />
        </Card>
      </Col>
    </Row>
  );
}
