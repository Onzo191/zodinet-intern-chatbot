import { Card, Col, Input, Row, Select, Typography } from "antd";
import { SiteFiltersProps } from "../../../types";

const { Text } = Typography;
const { Search } = Input;

type Props = Pick<
    SiteFiltersProps,
    "searchText" | "selectedOrganization" | "organizations" | "onSearchChange" | "onOrganizationChange"
>;

export function SiteFilters({
    searchText,
    selectedOrganization,
    organizations,
    onSearchChange,
    onOrganizationChange,
}: Props) {
    return (
        <Card style={{ marginBottom: "24px" }}>
            <Row gutter={[16, 16]}>
                {/* Search */}
                <Col xs={24} md={12}>
                    <div style={{ width: "100%" }}>
                        <Text strong>Search Sites:</Text>
                        <Search
                            placeholder="Search by name, URL, or description..."
                            allowClear
                            value={searchText}
                            onChange={(e) => onSearchChange(e.target.value)}
                            onSearch={onSearchChange}
                            style={{ marginTop: "8px", width: "100%" }}
                            size="large"
                        />
                    </div>
                </Col>

                {/* Organization filter */}
                <Col xs={24} md={12}>
                    <div style={{ width: "100%" }}>
                        <Text strong>Filter by Organization:</Text>
                        <Select
                            placeholder="Select organization..."
                            allowClear
                            value={selectedOrganization}
                            onChange={onOrganizationChange}
                            style={{ marginTop: "8px", width: "100%" }}
                            size="large"
                            showSearch
                            optionFilterProp="children"
                            filterOption={(input, option) =>
                                String(option?.children || "")
                                    .toLowerCase()
                                    .includes(input.toLowerCase())
                            }
                            notFoundContent="No organizations found"
                        >
                            {(organizations || []).map((org: any) => (
                                <Select.Option key={org.id} value={org.id} title={org.name}>
                                    {org.name}
                                </Select.Option>
                            ))}
                        </Select>
                    </div>
                </Col>
            </Row>
        </Card>
    );
}
