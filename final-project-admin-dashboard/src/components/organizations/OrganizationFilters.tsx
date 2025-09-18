import { Card, Input, Typography } from "antd";
import { OrganizationFiltersProps } from "../../types";

const { Text } = Typography;
const { Search } = Input;

type Props = Pick<
    OrganizationFiltersProps,
    "searchText" | "onSearchChange"
>;

export function OrganizationFilters({
    searchText,
    onSearchChange
}: Props) {
    return (
        <Card style={{ marginBottom: "24px" }}>
            <div style={{ width: "100%" }}>
                <Text strong>Search Organizations:</Text>
                <Search
                    placeholder="Search by name or slug..."
                    allowClear
                    value={searchText}
                    onChange={(e) => onSearchChange(e.target.value)}
                    onSearch={onSearchChange}
                    style={{ marginTop: "8px", width: "100%" }}
                    size="large"
                />
            </div>
        </Card>
    );
}
