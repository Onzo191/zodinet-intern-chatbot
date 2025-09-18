"use client";

import { useRefineCan } from "@/hooks/use-refine-can";
import { UserInfo } from "@/lib/utils/table";
import { EditOutlined, UserOutlined } from "@ant-design/icons";
import { DeleteButton } from "@refinedev/antd";
import { BaseRecord } from "@refinedev/core";
import { Avatar, Button, Card, Space, Table, Tag } from "antd";
import { message } from "antd/lib";
import { useState } from "react";
import { getUserRoleColor, getUserRoleLabel } from "../../../lib/utils/status";
import { IUser, USER_ROLE_OPTIONS, UserTableProps } from "../../types";

export function UserTable({
  tableProps,
  isLoading,
  onEditUser,
  onViewUser,
}: UserTableProps) {
  const [currentPage, setCurrentPage] = useState(1);

  const { data: canEdit } = useRefineCan({
    resource: "users",
    action: "edit",
  });

  const activeRoleFilter = tableProps.filterForm?.getFieldValue?.("role");
  const activeStatusFilter =
    tableProps.filterForm?.getFieldValue?.("isOnBreak");
  const activeTwoFactorFilter =
    tableProps.filterForm?.getFieldValue?.("twoFactorEnabled");

  return (
    <Card title="Team Members" loading={isLoading}>
      <style jsx global>{`
        .users-table,
        .users-table *,
        .users-table .ant-table,
        .users-table .ant-table-container,
        .users-table .ant-table-content,
        .users-table .ant-table-thead,
        .users-table .ant-table-thead th,
        .users-table .ant-table-tbody,
        .users-table .ant-table-tbody td,
        .users-table .ant-table-header,
        .users-table .ant-table-body,
        .users-table .ant-table-sticky-holder,
        .users-table .ant-table-cell,
        .users-table .ant-table-column-title,
        .users-table .ant-typography {
          z-index: 0 !important;
        }
      `}</style>
      <Table
        {...tableProps}
        key={`user-table-${tableProps.dataSource?.length || 0}`}
        rowKey="id"
        onRow={(record: IUser) => ({
          onClick: () => onViewUser(record.id),
          style: { cursor: "pointer" },
        })}
        pagination={{
          ...tableProps.pagination,
          current: currentPage,
          showSizeChanger: true,
          showTotal: (total, range) =>
            `${range[0]}-${range[1]} of ${total} users`,
          onChange: page => setCurrentPage(page),
        }}
        scroll={{ x: 800 }}
        className="users-table"
      >
        <Table.Column
          title="User"
          key="user"
          width={250}
          sorter={(a: IUser, b: IUser) => a.name.localeCompare(b.name)}
          render={(_, record: IUser) => (
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <UserInfo
                name={record.name}
                email={record.email}
                avatar={<Avatar src={record.avatar} icon={<UserOutlined />} />}
                maxWidth="150px"
              />
              <div
                style={{ display: "flex", flexDirection: "column", gap: "2px" }}
              >
                {record.isOnBreak && (
                  <Tag
                    color="orange"
                    style={{ fontSize: "11px", padding: "1px 6px" }}
                  >
                    On Break
                  </Tag>
                )}
                {record.twoFactorEnabled && (
                  <Tag
                    color="green"
                    style={{ fontSize: "11px", padding: "1px 6px" }}
                  >
                    2FA
                  </Tag>
                )}
              </div>
            </div>
          )}
        />
        <Table.Column
          title="Role"
          dataIndex="role"
          key="role"
          width={120}
          filters={USER_ROLE_OPTIONS.map(role => ({
            text: role.label,
            value: role.value,
          }))}
          filteredValue={activeRoleFilter ? [activeRoleFilter] : undefined}
          filterMultiple={false}
          onFilter={() => true}
          sorter={(a: IUser, b: IUser) => a.role.localeCompare(b.role)}
          render={(role: string) => (
            <Tag color={getUserRoleColor(role as any)}>
              {getUserRoleLabel(role as any)}
            </Tag>
          )}
        />
        <Table.Column
          title="Status"
          key="status"
          width={100}
          filters={[
            { text: "Available", value: false },
            { text: "On Break", value: true },
          ]}
          filteredValue={
            activeStatusFilter !== undefined ? [activeStatusFilter] : undefined
          }
          filterMultiple={false}
          onFilter={() => true}
          render={(_, record: IUser) => (
            <Tag color={record.isOnBreak ? "orange" : "green"}>
              {record.isOnBreak ? "On Break" : "Available"}
            </Tag>
          )}
        />
        <Table.Column
          title="2FA"
          key="twoFactor"
          width={80}
          filters={[
            { text: "Enabled", value: true },
            { text: "Disabled", value: false },
          ]}
          filteredValue={
            activeTwoFactorFilter !== undefined
              ? [activeTwoFactorFilter]
              : undefined
          }
          filterMultiple={false}
          onFilter={() => true}
          render={(_, record: IUser) => (
            <Tag color={record.twoFactorEnabled ? "green" : "default"}>
              {record.twoFactorEnabled ? "Yes" : "No"}
            </Tag>
          )}
        />
        {canEdit?.can && (
          <Table.Column
            title="Actions"
            key="actions"
            width={150}
            fixed="right"
            render={(_, record: BaseRecord) => (
              <Space onClick={e => e.stopPropagation()}>
                <Button
                  type="primary"
                  icon={<EditOutlined />}
                  size="small"
                  onClick={e => {
                    e.stopPropagation();
                    onEditUser(record.id as string);
                  }}
                />
                <DeleteButton
                  hideText
                  size="small"
                  recordItemId={record.id}
                  onSuccess={() => {
                    message.success("User deleted successfully!");
                  }}
                />
              </Space>
            )}
          />
        )}
      </Table>
    </Card>
  );
}
