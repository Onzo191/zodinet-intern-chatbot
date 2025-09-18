"use client";

import { publicEnv } from "@/config/env";
import { useRefineCan } from "@/hooks/use-refine-can";
import { formatDateLocal } from "@/lib/formatDate";
import { SiteInfo, TruncatedText } from "@/lib/utils/table";
import {
  CopyOutlined,
  DatabaseOutlined,
  GlobalOutlined,
} from "@ant-design/icons";
import { DeleteButton } from "@refinedev/antd";
import { BaseRecord } from "@refinedev/core";
import { Button, Card, Space, Table, Tag, Typography } from "antd";
import { message } from "antd/lib";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  formatBusinessHours,
  getBusinessHoursSummary,
} from "../../../../lib/utils";
import { BusinessHours, ISite } from "../../../types";

const { Text } = Typography;

interface SiteTableProps {
  tableProps: any;
  isLoading: boolean;
}

export function SiteTable({ tableProps, isLoading }: SiteTableProps) {
  const router = useRouter();
  const [currentPage, setCurrentPage] = useState(1);

  const { data: canDelete } = useRefineCan({
    resource: "sites",
    action: "delete",
  });

  const { data: canViewDocuments } = useRefineCan({
    resource: "documents",
    action: "list",
  });

  // Reset to page 1 when dataSource changes (indicating filters were applied)
  useEffect(() => {
    setCurrentPage(1);
  }, [tableProps.dataSource]);

  const handleView = (siteId: string) => {
    router.push(`/sites/${siteId}`);
  };

  const handleKnowledgeBase = (siteId: string) => {
    router.push(`/sites/${siteId}/kb`);
  };

  return (
    <Card title="Sites" loading={isLoading}>
      <style jsx global>{`
        .sites-table,
        .sites-table *,
        .sites-table .ant-table,
        .sites-table .ant-table-container,
        .sites-table .ant-table-content,
        .sites-table .ant-table-thead,
        .sites-table .ant-table-thead th,
        .sites-table .ant-table-tbody,
        .sites-table .ant-table-tbody td,
        .sites-table .ant-table-header,
        .sites-table .ant-table-body,
        .sites-table .ant-table-sticky-holder,
        .sites-table .ant-table-cell,
        .sites-table .ant-table-column-title,
        .sites-table .ant-typography {
          z-index: 0 !important;
        }
      `}</style>
      <Table
        {...tableProps}
        rowKey="id"
        onRow={(record: ISite) => ({
          onClick: () => handleView(record.id),
          style: { cursor: "pointer" },
        })}
        pagination={{
          pageSize: 10,
          current: currentPage,
          showSizeChanger: true,
          showQuickJumper: true,
          showTotal: (total, range) =>
            `${range[0]}-${range[1]} of ${total} sites`,
          onChange: page => setCurrentPage(page),
        }}
        scroll={{ x: 800 }}
        className="sites-table"
      >
        <Table.Column
          title="Site"
          key="site"
          width={280}
          sorter={(a: ISite, b: ISite) => a.name.localeCompare(b.name)}
          render={(_, record: ISite) => (
            <div style={{ display: "flex", alignItems: "center", minWidth: 0 }}>
              <GlobalOutlined
                style={{ marginRight: "8px", color: "#1890ff", flexShrink: 0 }}
              />
              <SiteInfo name={record.name} url={record.url} maxWidth="220px" />
            </div>
          )}
        />
        <Table.Column
          title="Status"
          key="status"
          width={100}
          filters={[
            { text: "Active", value: true },
            { text: "Inactive", value: false },
          ]}
          onFilter={(value, record: ISite) =>
            (record.isActive !== false) === value
          }
          render={(_, record: ISite) => (
            <Tag color={record.isActive !== false ? "green" : "red"}>
              {record.isActive !== false ? "Active" : "Inactive"}
            </Tag>
          )}
        />
        <Table.Column
          dataIndex="timezone"
          title="Timezone"
          width={150}
          sorter={(a: ISite, b: ISite) =>
            (a.timezone || "").localeCompare(b.timezone || "")
          }
          render={(timezone: string) => (
            <TruncatedText
              text={timezone || "Not set"}
              type={timezone ? undefined : "secondary"}
              maxWidth="130px"
            />
          )}
        />
        <Table.Column
          dataIndex="businessHours"
          title="Business Hours"
          width={160}
          sorter={(a: ISite, b: ISite) => {
            const aHours = getBusinessHoursSummary(a.businessHours);
            const bHours = getBusinessHoursSummary(b.businessHours);
            return aHours.localeCompare(bHours);
          }}
          render={(hours: BusinessHours) => (
            <TruncatedText
              text={formatBusinessHours(hours)}
              type={hours ? undefined : "secondary"}
              maxWidth="140px"
            />
          )}
        />
        <Table.Column
          title="Knowledge Base"
          key="knowledgeBase"
          width={120}
          sorter={(a: ISite, b: ISite) =>
            (a.knowledgeBaseStatus || "").localeCompare(
              b.knowledgeBaseStatus || ""
            )
          }
          filters={[
            { text: "Ready", value: "READY" },
            { text: "Processing", value: "PROCESSING" },
            { text: "Pending", value: "PENDING" },
            { text: "Failed", value: "FAILED" },
          ]}
          onFilter={(value, record: ISite) =>
            record.knowledgeBaseStatus === value
          }
          render={(_, record: ISite) => {
            const status = record.knowledgeBaseStatus || "PENDING";
            const getStatusColor = (status: string) => {
              switch (status) {
                case "READY":
                  return "green";
                case "PROCESSING":
                  return "orange";
                case "PENDING":
                  return "blue";
                case "FAILED":
                  return "red";
                default:
                  return "default";
              }
            };
            return (
              <Tag color={getStatusColor(status)}>
                {status.replace("_", " ")}
              </Tag>
            );
          }}
        />
        <Table.Column
          title="Created"
          dataIndex="createdAt"
          key="createdAt"
          width={120}
          sorter={(a: ISite, b: ISite) =>
            new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
          }
          render={(date: string) => formatDateLocal(date)}
        />
        {(canViewDocuments?.can || canDelete?.can) && (
          <Table.Column
            title="Actions"
            key="actions"
            width={150}
            fixed="right"
            render={(_, record: BaseRecord) => (
              <Space onClick={e => e.stopPropagation()}>
                {canViewDocuments?.can && (
                  <Button
                    icon={<DatabaseOutlined />}
                    size="small"
                    title="Knowledge Base & Documents"
                    onClick={e => {
                      e.stopPropagation();
                      handleKnowledgeBase(record.id as string);
                    }}
                  />
                )}

                <Button
                  icon={<CopyOutlined />}
                  size="small"
                  title="Copy Embed Script"
                  onClick={e => {
                    e.stopPropagation();
                    const script = `<script
  async
  src="${publicEnv.SOCKET_URL}/widget.js"
  data-client-key="${record.id}"
></script>`;
                    navigator.clipboard.writeText(script).then(() => {
                      message.success("Embed script copied to clipboard!");
                    });
                  }}
                />

                {canDelete?.can && (
                  <DeleteButton
                    hideText
                    size="small"
                    recordItemId={record.id}
                    onSuccess={() => {
                      message.success("Site deleted successfully!");
                    }}
                  />
                )}
              </Space>
            )}
          />
        )}
      </Table>
    </Card>
  );
}
