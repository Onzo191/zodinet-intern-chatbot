"use client";

import { api } from "@/lib/axios";

import { DocumentInfo, SiteInfo } from "@/lib/utils/table";
import {
  CheckCircleOutlined,
  ClockCircleOutlined,
  DownloadOutlined,
  ExclamationCircleOutlined,
  FileOutlined,
  LoadingOutlined,
} from "@ant-design/icons";
import { DeleteButton } from "@refinedev/antd";
import {
  Button,
  Card,
  Space,
  Table,
  Tag,
  Tooltip,
  message
} from "antd";
import { useEffect, useState } from "react";
import {
  getDocumentStatusColor,
  getDocumentStatusLabel,
  getEmbeddingStatusColor,
  getEmbeddingStatusLabel,
} from "../../../lib/utils/status";
import { DocumentStatus, EmbeddingStatus, IDocument, ISite } from "../../types";
interface DocumentsTableProps {
  tableProps: any;
  sites: ISite[];
  isLoading: boolean;
  onViewDocument: (document: IDocument) => void;
}

export function DocumentsTable({
  tableProps,
  sites,
  isLoading,
  onViewDocument,
}: DocumentsTableProps) {
  const [currentPage, setCurrentPage] = useState(1);

  // Reset to page 1 when dataSource changes (indicating filters were applied)
  useEffect(() => {
    setCurrentPage(1);
  }, [tableProps.dataSource]);

  const getStatusIcon = (status: DocumentStatus) => {
    switch (status) {
      case DocumentStatus.READY:
        return <CheckCircleOutlined style={{ color: "#52c41a" }} />;
      case DocumentStatus.PROCESSING:
        return <LoadingOutlined style={{ color: "#1890ff" }} />;
      case DocumentStatus.FAILED:
        return <ExclamationCircleOutlined style={{ color: "#ff4d4f" }} />;
      case DocumentStatus.PENDING:
        return <ClockCircleOutlined style={{ color: "#faad14" }} />;
      default:
        return <FileOutlined />;
    }
  };

  const getEmbeddingIcon = (status: EmbeddingStatus) => {
    switch (status) {
      case EmbeddingStatus.COMPLETED:
        return <CheckCircleOutlined style={{ color: "#52c41a" }} />;
      case EmbeddingStatus.PROCESSING:
        return <LoadingOutlined style={{ color: "#1890ff" }} />;
      case EmbeddingStatus.FAILED:
        return <ExclamationCircleOutlined style={{ color: "#ff4d4f" }} />;
      case EmbeddingStatus.PENDING:
        return <ClockCircleOutlined style={{ color: "#faad14" }} />;
      default:
        return <FileOutlined />;
    }
  };

  const documentStatusOptions = [
    { text: "Pending", value: DocumentStatus.PENDING },
    { text: "Processing", value: DocumentStatus.PROCESSING },
    { text: "Ready", value: DocumentStatus.READY },
    { text: "Failed", value: DocumentStatus.FAILED },
  ];

  const embeddingStatusOptions = [
    { text: "Pending", value: EmbeddingStatus.PENDING },
    { text: "Processing", value: EmbeddingStatus.PROCESSING },
    { text: "Ready", value: EmbeddingStatus.COMPLETED },
    { text: "Failed", value: EmbeddingStatus.FAILED },
  ];

  return (
    <Card title="Documents" loading={isLoading}>
      <style jsx global>{`
        .documents-table,
        .documents-table *,
        .documents-table .ant-table,
        .documents-table .ant-table-container,
        .documents-table .ant-table-content,
        .documents-table .ant-table-thead,
        .documents-table .ant-table-thead th,
        .documents-table .ant-table-tbody,
        .documents-table .ant-table-tbody td,
        .documents-table .ant-table-header,
        .documents-table .ant-table-body,
        .documents-table .ant-table-sticky-holder,
        .documents-table .ant-table-cell,
        .documents-table .ant-table-column-title,
        .documents-table .ant-typography {
          z-index: 0 !important;
        }
      `}</style>
      <Table
        {...tableProps}
        rowKey="id"
        onRow={(record: IDocument) => ({
          onClick: () => onViewDocument(record),
          style: { cursor: "pointer" },
        })}
        pagination={{
          ...tableProps.pagination,
          current: currentPage,
          showSizeChanger: true,
          showQuickJumper: true,
          showTotal: (total: number, range: [number, number]) =>
            `${range[0]}-${range[1]} of ${total} documents`,
          onChange: page => setCurrentPage(page),
        }}
        scroll={{ x: 1200 }}
        className="documents-table"
      >
        <Table.Column
          title="Document"
          key="document"
          width={280}
          sorter={(a: IDocument, b: IDocument) =>
            a.title.localeCompare(b.title)
          }
          render={(_, record: IDocument) => (
            <DocumentInfo
              title={record.title}
              type={record.type}
              chunks={record.chunks?.length || 0}
              icon={<FileOutlined />}
              maxWidth="250px"
            />
          )}
        />

        <Table.Column
          title="Site"
          dataIndex="site"
          key="site"
          width={180}
          render={(site: ISite) => (
            <SiteInfo
              name={site?.name || "Unknown"}
              url={site?.url || "N/A"}
              maxWidth="160px"
            />
          )}
        />

        <Table.Column
          title="Status"
          dataIndex="status"
          key="status"
          width={120}
          filters={documentStatusOptions}
          onFilter={(value, record: IDocument) => record.status === value}
          render={(status: DocumentStatus) => (
            <div style={{ display: "flex", alignItems: "center" }}>
              {getStatusIcon(status)}
              <Tag
                color={getDocumentStatusColor(status)}
                style={{ marginLeft: "8px" }}
              >
                {getDocumentStatusLabel(status)}
              </Tag>
            </div>
          )}
        />

        <Table.Column
          title="Embedding"
          dataIndex="embeddingStatus"
          key="embeddingStatus"
          width={130}
          filters={embeddingStatusOptions}
          onFilter={(value, record: IDocument) =>
            record.embeddingStatus === value
          }
          render={(status: EmbeddingStatus) => (
            <div style={{ display: "flex", alignItems: "center" }}>
              {getEmbeddingIcon(status)}
              <Tag
                color={getEmbeddingStatusColor(status)}
                style={{ marginLeft: "8px" }}
              >
                {getEmbeddingStatusLabel(status)}
              </Tag>
            </div>
          )}
        />

        <Table.Column
          title="Type"
          dataIndex="type"
          key="type"
          width={100}
          filters={[
            { text: "PDF", value: "pdf" },
            { text: "DOC", value: "doc" },
            { text: "DOCX", value: "docx" },
            { text: "TXT", value: "txt" },
            { text: "MD", value: "md" },
          ]}
          onFilter={(value, record: IDocument) => record.type === value}
          render={(type: string) => <Tag>{type.toUpperCase()}</Tag>}
        />

        <Table.Column
          title="Actions"
          key="actions"
          width={120}
          fixed="right"
          render={(_, record: IDocument) => (
            <Space onClick={e => e.stopPropagation()}>
              <Tooltip title="Download">
                <Button
                  icon={<DownloadOutlined />}
                  size="small"
                  onClick={async e => {
                    e.stopPropagation();
                    try {
                      await api.forceDownloadDocument(record.id, record.title);
                    } catch (error) {
                      message.error("Download failed!");
                      console.error(error);
                    }
                  }}
                />
              </Tooltip>

              <Tooltip title="Delete">
                <DeleteButton
                  hideText
                  size="small"
                  recordItemId={record.id}
                  onSuccess={() => {
                    message.success("Document deleted successfully!");
                  }}
                />
              </Tooltip>
            </Space>
          )}
        />
      </Table>
    </Card>
  );
}
