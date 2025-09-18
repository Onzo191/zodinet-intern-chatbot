import { formatDateLocal } from "@/lib/formatDate";
import { Card, Col, Row, Typography } from "antd";
import { formatBusinessHours, formatContactInfo } from "../../../../lib/utils";
import { formatTimezone } from "../../../../lib/utils/status";
import { ISite } from "../../../types";

const { Text } = Typography;

interface SiteDetailsTabProps {
    site: ISite;
}

const DescriptionItem = ({ label, children }: { label: string; children: React.ReactNode }) => (
    <div style={{ marginBottom: '12px', display: 'flex', justifyContent: 'space-between' }}>
        <Text strong style={{ minWidth: '120px' }}>{label}:</Text>
        <Text style={{ textAlign: 'right', flex: 1 }}>{children}</Text>
    </div>
);

export function SiteDetailsTab({ site }: SiteDetailsTabProps) {
    return (
        <div>
            <Row gutter={16}>
                <Col span={12}>
                    <Card title="Site Information" style={{ marginBottom: '16px' }}>
                        <DescriptionItem label="Site ID">{site.id}</DescriptionItem>
                        <DescriptionItem label="Name">{site.name}</DescriptionItem>
                        <DescriptionItem label="URL">
                            <a href={site.url} target="_blank" rel="noopener noreferrer">
                                {site.url}
                            </a>
                        </DescriptionItem>
                        <DescriptionItem label="Timezone">
                            {formatTimezone(site.timezone)}
                        </DescriptionItem>
                        <DescriptionItem label="Business Hours">
                            {formatBusinessHours(site.businessHours)}
                        </DescriptionItem>
                        <DescriptionItem label="Contact Info">
                            {formatContactInfo(site.contactInfo)}
                        </DescriptionItem>
                        <DescriptionItem label="Description">
                            {site.description || 'No description'}
                        </DescriptionItem>
                    </Card>

                    <Card title="Owner & Organization">
                        <DescriptionItem label="Owner">
                            {site.owner?.name || 'Unknown'}
                        </DescriptionItem>
                        <DescriptionItem label="Owner Email">
                            {site.owner?.email || 'Not available'}
                        </DescriptionItem>
                        <DescriptionItem label="Organization">
                            {site.organization?.name || 'No organization'}
                        </DescriptionItem>
                        <DescriptionItem label="Organization Slug">
                            {site.organization?.slug || 'N/A'}
                        </DescriptionItem>
                    </Card>
                </Col>

                <Col span={12}>
                    <Card title="Technical Details" style={{ marginBottom: '16px' }}>
                        <DescriptionItem label="Created At">
                            {formatDateLocal(site.createdAt)}
                        </DescriptionItem>
                        <DescriptionItem label="Updated At">
                            {formatDateLocal(site.updatedAt)}
                        </DescriptionItem>
                    </Card>

                    <Card title="Chatbot Configuration">
                        <DescriptionItem label="Instructions">
                            {site.chatbotInstructions || 'No specific instructions'}
                        </DescriptionItem>
                        <DescriptionItem label="Status">
                            Active
                        </DescriptionItem>
                    </Card>
                </Col>
            </Row>
        </div>
    );
}
