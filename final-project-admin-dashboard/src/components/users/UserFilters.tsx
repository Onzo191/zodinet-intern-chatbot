import { Card, Input, Typography } from "antd";
import { UserFiltersProps } from "../../types";

const { Text } = Typography;
const { Search } = Input;

type Props = Pick<
    UserFiltersProps,
    "searchText" | "onSearchChange"
>;

export function UserFilters({
    searchText,
    onSearchChange
}: Props) {
    return (
        <Card style={{ marginBottom: "24px" }}>
            <div style={{ width: "100%" }}>
                <Text strong>Search Users:</Text>
                <Search
                    placeholder="Search by name or email..."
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
