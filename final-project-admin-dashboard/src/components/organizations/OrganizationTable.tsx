"use client";

import { BankOutlined, EditOutlined } from "@ant-design/icons";
import { DeleteButton } from "@refinedev/antd";
import { BaseRecord } from "@refinedev/core";
import { Button, Card, Space, Table, Typography } from "antd";
import { message } from "antd/lib";
import { useEffect, useState } from "react";
import { getFlexContainerStyle, getIconStyle, TruncatedText } from "../../lib/utils/table";
import { IOrganization } from "../../types";

const { Text } = Typography;

interface OrganizationTableProps {
    tableProps: any;
    isLoading: boolean;
    onEdit: (orgId: string) => void;
    onView: (orgId: string) => void;
}

export function OrganizationTable({ tableProps, isLoading, onEdit, onView }: OrganizationTableProps) {
    const [currentPage, setCurrentPage] = useState(1);

    // Reset to page 1 when dataSource changes (indicating filters were applied)
    useEffect(() => {
        setCurrentPage(1);
    }, [tableProps.dataSource]);

    return (
        <Card title="Organizations" loading={isLoading}>
            <style jsx global>{`
        .organizations-table,
        .organizations-table *,
        .organizations-table .ant-table,
        .organizations-table .ant-table-container,
        .organizations-table .ant-table-content,
        .organizations-table .ant-table-thead,
        .organizations-table .ant-table-thead th,
        .organizations-table .ant-table-tbody,
        .organizations-table .ant-table-tbody td,
        .organizations-table .ant-table-header,
        .organizations-table .ant-table-body,
        .organizations-table .ant-table-sticky-holder,
        .organizations-table .ant-table-cell,
        .organizations-table .ant-table-column-title,
        .organizations-table .ant-typography {
          z-index: 0 !important;
        }
      `}</style>
            <Table
                {...tableProps}
                rowKey="id"
                onRow={(record: IOrganization) => ({
                    onClick: () => onView(record.id),
                    style: { cursor: 'pointer' }
                })}
                pagination={{
                    pageSize: 10,
                    current: currentPage,
                    showSizeChanger: true,
                    showQuickJumper: true,
                    showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} organizations`,
                    onChange: (page) => setCurrentPage(page)
                }}
                scroll={{ x: 800 }}
                className="organizations-table"
            >
                <Table.Column
                    title="Organization"
                    key="organization"
                    width={250}
                    sorter={(a: IOrganization, b: IOrganization) => a.name.localeCompare(b.name)}
                    render={(_, record: IOrganization) => (
                        <div style={getFlexContainerStyle()}>
                            <BankOutlined style={getIconStyle()} />
                            <div>
                                <TruncatedText
                                    text={record.name}
                                    strong
                                    maxWidth="180px"
                                />
                                <TruncatedText
                                    text={record.slug}
                                    type="secondary"
                                    fontSize="12px"
                                    maxWidth="180px"
                                />
                            </div>
                        </div>
                    )}
                />
                <Table.Column
                    title="Sites"
                    key="sites"
                    width={100}
                    sorter={(a: IOrganization, b: IOrganization) => (a.sites?.length || 0) - (b.sites?.length || 0)}
                    filters={[
                        { text: 'Has Sites', value: 'has' },
                        { text: 'No Sites', value: 'none' }
                    ]}
                    onFilter={(value, record: IOrganization) => {
                        const hasSites = (record.sites?.length || 0) > 0;
                        return value === 'has' ? hasSites : !hasSites;
                    }}
                    render={(_, record: IOrganization) => (
                        <Text strong>{record.sites?.length || 0}</Text>
                    )}
                />
                <Table.Column
                    title="Users"
                    key="users"
                    width={100}
                    sorter={(a: IOrganization, b: IOrganization) => (a.users?.length || 0) - (b.users?.length || 0)}
                    filters={[
                        { text: 'Has Users', value: 'has' },
                        { text: 'No Users', value: 'none' }
                    ]}
                    onFilter={(value, record: IOrganization) => {
                        const hasUsers = (record.users?.length || 0) > 0;
                        return value === 'has' ? hasUsers : !hasUsers;
                    }}
                    render={(_, record: IOrganization) => (
                        <Text strong>{record.users?.length || 0}</Text>
                    )}
                />
                <Table.Column
                    title="Actions"
                    key="actions"
                    width={150}
                    fixed="right"
                    render={(_, record: BaseRecord) => (
                        <Space onClick={(e) => e.stopPropagation()}>
                            <Button
                                type="primary"
                                icon={<EditOutlined />}
                                size="small"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onEdit(record.id as string);
                                }}
                            />
                            <DeleteButton
                                hideText
                                size="small"
                                recordItemId={record.id}
                                onSuccess={() => {
                                    message.success('Organization deleted successfully!');
                                }}
                            />
                        </Space>
                    )}
                />
            </Table>
        </Card>
    );
}
