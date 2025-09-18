import { Card } from "antd";
import { SiteCardProps } from "../../../types";

export function SiteCard({ title, children, loading }: SiteCardProps) {
    return (
        <Card title={title} loading={loading}>
            {children}
        </Card>
    );
}
