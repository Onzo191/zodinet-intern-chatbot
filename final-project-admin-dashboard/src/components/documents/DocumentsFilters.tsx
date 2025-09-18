import { Card, Col, Input, Row, Select, Typography } from "antd";
import { DocumentsFiltersProps } from "../../types";

const { Text } = Typography;
const { Search } = Input;

type Props = Pick<
    DocumentsFiltersProps,
    "searchText" | "selectedSite" | "sites" | "onSearchChange" | "onSiteChange"
>;

export function DocumentsFilters({
    searchText,
    selectedSite,
    sites,
    onSearchChange,
    onSiteChange,
}: Props) {
    return (
        <Card style={{ marginBottom: "24px" }}>
            <Row gutter={[16, 16]}>
                {/* Search */}
                <Col xs={24} md={12}>
                    <div style={{ width: "100%" }}>
                        <Text strong>Search Documents:</Text>
                        <Search
                            placeholder="Search by title, type, or file path..."
                            allowClear
                            value={searchText}
                            onChange={(e) => onSearchChange(e.target.value)}
                            onSearch={onSearchChange}
                            style={{ marginTop: "8px", width: "100%" }}
                            size="large"
                        />
                    </div>
                </Col>

                {/* Site filter */}
                <Col xs={24} md={12}>
                    <div style={{ width: "100%" }}>
                        <Text strong>Filter by Site:</Text>
                        <Select
                            placeholder="Select site..."
                            allowClear
                            value={selectedSite}
                            onChange={onSiteChange}
                            style={{ marginTop: "8px", width: "100%" }}
                            size="large"
                            showSearch
                            optionFilterProp="children"
                            filterOption={(input, option) =>
                                String(option?.children || "")
                                    .toLowerCase()
                                    .includes(input.toLowerCase())
                            }
                            notFoundContent="No sites found"
                        >
                            {(sites || []).map((site: any) => (
                                <Select.Option key={site.id} value={site.id} title={site.name}>
                                    {site.name}
                                </Select.Option>
                            ))}
                        </Select>
                    </div>
                </Col>
            </Row>
        </Card>
    );
}
