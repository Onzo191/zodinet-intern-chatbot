import { Tag } from "antd";
import { SiteStatusTagProps } from "../../../types";

export function SiteStatusTag({ status }: SiteStatusTagProps) {
    return (
        <Tag color={status === 'active' ? 'green' : 'red'}>
            {status === 'active' ? 'Active' : 'Inactive'}
        </Tag>
    );
}
