import { Typography } from "antd";
import { SiteHeaderProps } from "../../../types";

const { Title } = Typography;

export function SiteHeader({ title, subtitle }: SiteHeaderProps) {
    return (
        <div style={{ marginBottom: '24px' }}>
            <Title level={2} style={{ margin: 0 }}>
                {title}
            </Title>
            {subtitle && (
                <Typography.Text type="secondary">{subtitle}</Typography.Text>
            )}
        </div>
    );
}
