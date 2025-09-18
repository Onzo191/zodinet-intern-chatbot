import { DocumentStatus } from "@/types/enums";
import { Card, Col, Input, Row, Select, Typography } from "antd";

const { Text } = Typography;
const { Search } = Input;

interface KnowledgeBaseFiltersProps {
    searchText: string;
    statusFilter: string | undefined;
    onSearchChange: (value: string) => void;
    onStatusChange: (value: string | undefined) => void;
}

export function KnowledgeBaseFilters({
    searchText,
    statusFilter,
    onSearchChange,
    onStatusChange
}: KnowledgeBaseFiltersProps) {
    const statusOptions = [
        { label: 'Pending', value: DocumentStatus.PENDING },
        { label: 'Processing', value: DocumentStatus.PROCESSING },
        { label: 'Ready', value: DocumentStatus.READY },
        { label: 'Failed', value: DocumentStatus.FAILED },
    ];

    return (
        <Card style={{ marginBottom: '24px' }}>
            <Row gutter={16}>
                <Col span={12}>
                    <Text strong>Search Documents:</Text>
                    <Search
                        placeholder="Search by document title..."
                        allowClear
                        value={searchText}
                        onChange={(e) => onSearchChange(e.target.value)}
                        onSearch={onSearchChange}
                        style={{ marginTop: '8px' }}
                    />
                </Col>
                <Col span={12}>
                    <Text strong>Filter by Status:</Text>
                    <Select
                        style={{ width: '100%', marginTop: '8px' }}
                        placeholder="All Statuses"
                        allowClear
                        value={statusFilter}
                        onChange={onStatusChange}
                        options={statusOptions}
                    />
                </Col>
            </Row>
        </Card>
    );
}
