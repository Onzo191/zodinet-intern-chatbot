"use client";

import { useRefineCan } from "@/hooks/use-refine-can";
import { formatDateLocal } from "@/lib/formatDate";
import { DeleteOutlined, EyeOutlined } from "@ant-design/icons";
import {
  Button,
  Card,
  Modal,
  Space,
  Table,
  Tag,
  Tooltip,
  Typography,
} from "antd";
import { useEffect, useState } from "react";
import {
  getDocumentStatusColor,
  getDocumentStatusLabel,
  getEmbeddingStatusColor,
  getEmbeddingStatusLabel
} from "../../../../lib/utils/status";
import { IDocument } from "../../../types";
import { DocumentStatus, EmbeddingStatus } from "../../../types/enums";

const { Text } = Typography;

interface KnowledgeBaseTableProps {
  documents: IDocument[];
  isLoading: boolean;
  onViewDocument: (document: IDocument) => void;
}

export function KnowledgeBaseTable({
  documents,
  isLoading,
  onViewDocument,
}: KnowledgeBaseTableProps) {
  const [currentPage, setCurrentPage] = useState(1);

  const { data: canDelete } = useRefineCan({
    resource: "documents",
    action: "delete",
  });

  useEffect(() => {
    setCurrentPage(1);
  }, [documents]);

  const truncateText = (text: string, maxLength: number = 100) => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + "...";
  };

  return (
    <Card title="Documents" loading={isLoading}>
      <Table
        dataSource={documents}
        rowKey="id"
        onRow={(record: IDocument) => ({
          onClick: () => onViewDocument(record),
          style: { cursor: "pointer" },
        })}
        pagination={{
          pageSize: 20,
          current: currentPage,
          showSizeChanger: true,
          showQuickJumper: true,
          showTotal: (total, range) =>
            `${range[0]}-${range[1]} of ${total} documents`,
          onChange: page => setCurrentPage(page),
        }}
        scroll={{ x: 1200 }}
      >
        <Table.Column
          title="Title"
          dataIndex="title"
          key="title"
          width={250}
          render={(title: string, record: IDocument) => (
            <div>
              <Text strong>{title}</Text>
              <br />
              <Text type="secondary" style={{ fontSize: "12px" }}>
                {record.type?.toUpperCase()}
              </Text>
            </div>
          )}
        />
        <Table.Column
          title="Description"
          dataIndex="description"
          key="description"
          width={300}
          render={(description: string) => (
            <Tooltip title={description}>
              <Text>
                {truncateText(description || "No description", 150)}
              </Text>
            </Tooltip>
          )}
        />
        <Table.Column
          title="Status"
          dataIndex="status"
          key="status"
          width={120}
          filters={[
            { text: "Pending", value: "PENDING" },
            { text: "Processing", value: "PROCESSING" },
            { text: "Ready", value: "READY" },
            { text: "Failed", value: "FAILED" },
          ]}
          onFilter={(value, record: IDocument) => record.status === value}
          render={(status: DocumentStatus) => (
            <Tag color={getDocumentStatusColor(status)}>
              {getDocumentStatusLabel(status)}
            </Tag>
          )}
        />
        <Table.Column
          title="Embedding Status"
          dataIndex="embeddingStatus"
          key="embeddingStatus"
          width={150}
          filters={[
            { text: "Pending", value: "PENDING" },
            { text: "Processing", value: "PROCESSING" },
            { text: "Completed", value: "COMPLETED" },
            { text: "Failed", value: "FAILED" },
          ]}
          onFilter={(value, record: IDocument) => record.embeddingStatus === value}
          render={(embeddingStatus: EmbeddingStatus) => (
            <Tag color={getEmbeddingStatusColor(embeddingStatus)}>
              {getEmbeddingStatusLabel(embeddingStatus)}
            </Tag>
          )}
        />
        <Table.Column
          title="File Size"
          dataIndex="filePath"
          key="fileSize"
          width={100}
          render={(filePath: string) => (
            <Text type="secondary">-</Text>
          )}
        />
        <Table.Column
          title="Created"
          dataIndex="createdAt"
          key="createdAt"
          width={120}
          sorter={(a: IDocument, b: IDocument) =>
            new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
          }
          render={(date: string) => (
            <Tooltip title={formatDateLocal(date)}>
              <Text>{formatDateLocal(date, "DD-MM HH:mm")}</Text>
            </Tooltip>
          )}
        />
        <Table.Column
          title="Actions"
          key="actions"
          width={120}
          render={(_, record: IDocument) => (
            <Space>
              <Tooltip title="View Document">
                <Button
                  icon={<EyeOutlined />}
                  size="small"
                  onClick={e => {
                    e.stopPropagation();
                    onViewDocument(record);
                  }}
                />
              </Tooltip>
              {canDelete?.can && (
                <Tooltip title="Delete Document">
                  <Button
                    danger
                    icon={<DeleteOutlined />}
                    size="small"
                    onClick={e => {
                      e.stopPropagation();
                      Modal.confirm({
                        title: "Delete Document",
                        content:
                          "Are you sure you want to delete this document?",
                        okText: "Delete",
                        okType: "danger",
                        onOk: () => {
                          console.log("Delete document:", record.id);
                        },
                      });
                    }}
                  />
                </Tooltip>
              )}
            </Space>
          )}
        />
      </Table>
    </Card>
  );
}
