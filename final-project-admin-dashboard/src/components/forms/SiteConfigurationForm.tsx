import { Card, Col, Row, Space } from "antd";
import { useState } from "react";
import { BusinessHours, ContactInfo } from "../../types";
import { BusinessHoursForm } from "./BusinessHoursForm";
import { ContactInfoForm } from "./ContactInfoForm";

interface SiteConfigurationFormProps {
    initialBusinessHours?: BusinessHours;
    initialContactInfo?: ContactInfo;
    onBusinessHoursChange?: (businessHours: BusinessHours) => void;
    onContactInfoChange?: (contactInfo: ContactInfo) => void;
}

export function SiteConfigurationForm({
    initialBusinessHours,
    initialContactInfo,
    onBusinessHoursChange,
    onContactInfoChange,
}: SiteConfigurationFormProps) {
    const [businessHours, setBusinessHours] = useState<BusinessHours>(
        initialBusinessHours || { timezone: 'UTC' }
    );
    const [contactInfo, setContactInfo] = useState<ContactInfo>(
        initialContactInfo || {}
    );

    const handleBusinessHoursChange = (value: BusinessHours) => {
        setBusinessHours(value);
        onBusinessHoursChange?.(value);
    };

    const handleContactInfoChange = (value: ContactInfo) => {
        setContactInfo(value);
        onContactInfoChange?.(value);
    };

    return (
        <Card title="Site Configuration" size="small">
            <Space direction="vertical" size="large" style={{ width: '100%' }}>
                <Row gutter={24}>
                    <Col xs={24} lg={12}>
                        <BusinessHoursForm
                            value={businessHours}
                            onChange={handleBusinessHoursChange}
                        />
                    </Col>
                    <Col xs={24} lg={12}>
                        <ContactInfoForm
                            value={contactInfo}
                            onChange={handleContactInfoChange}
                        />
                    </Col>
                </Row>
            </Space>
        </Card>
    );
}
