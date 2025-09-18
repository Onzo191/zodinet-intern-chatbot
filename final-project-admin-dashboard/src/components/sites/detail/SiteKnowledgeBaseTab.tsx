import { formatDateLocal } from "@/lib/formatDate";
import { DatabaseOutlined, FileTextOutlined } from "@ant-design/icons";
import { Button, Card, Col, Row, Statistic, Tag, Typography } from "antd";
import { getDocumentStatusColor, getDocumentStatusLabel } from "../../../../lib/utils/status";
import { DocumentStatus, SiteKnowledgeBaseTabProps } from "../../../types";

const { Title, Text } = Typography;

export function SiteKnowledgeBaseTab({ siteId, documents, chunks, onNavigateToKB }: SiteKnowledgeBaseTabProps) {

    return (
        <div>
            <Row gutter={16} style={{ marginBottom: '16px' }}>
                <Col span={8}>
                    <Card>
                        <Statistic
                            title="Total Documents"
                            value={documents.length}
                            prefix={<FileTextOutlined />}
                        />
                    </Card>
                </Col>
                <Col span={8}>
                    <Card>
                        <Statistic
                            title="Knowledge Chunks"
                            value={chunks.length}
                            prefix={<DatabaseOutlined />}
                        />
                    </Card>
                </Col>
                <Col span={8}>
                    <Card>
                        <Statistic
                            title="Processed"
                            value={documents.filter(d => d.status === DocumentStatus.READY).length}
                            suffix={`/ ${documents.length}`}
                            valueStyle={{
                                color: documents.filter(d => d.status === DocumentStatus.READY).length === documents.length ? '#52c41a' : '#faad14'
                            }}
                        />
                    </Card>
                </Col>
            </Row>

            <Card
                title="Knowledge Base Management"
                extra={
                    <Button
                        type="primary"
                        onClick={onNavigateToKB}
                    >
                        Manage Knowledge Base
                    </Button>
                }
            >
                <Text type="secondary">
                    Upload and manage documents that will be used to train your chatbot.
                    Documents are automatically processed and converted into searchable knowledge chunks.
                </Text>

                {documents.length > 0 && (
                    <div style={{ marginTop: '16px' }}>
                        <Title level={5}>Recent Documents</Title>
                        {documents.slice(0, 3).map(doc => (
                            <div key={doc.id} style={{
                                padding: '12px',
                                border: '1px solid #f0f0f0',
                                borderRadius: '6px',
                                marginBottom: '8px',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center'
                            }}>
                                <div>
                                    <Text strong>{doc.title}</Text>
                                    <br />
                                    <Text type="secondary" style={{ fontSize: '12px' }}>
                                        {doc.type.toUpperCase()} • {formatDateLocal(doc.createdAt, "DD-MM HH:mm")}
                                    </Text>
                                </div>
                                <Tag color={getDocumentStatusColor(doc.status)}>
                                    {getDocumentStatusLabel(doc.status)}
                                </Tag>
                            </div>
                        ))}
                    </div>
                )}
            </Card>
        </div>
    );
}
