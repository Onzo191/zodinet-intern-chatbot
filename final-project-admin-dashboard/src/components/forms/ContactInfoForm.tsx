import { Card, Col, Form, Input, Row } from "antd";
import { ContactInfo } from "../../types";

interface ContactInfoFormProps {
    value?: ContactInfo;
    onChange?: (value: ContactInfo) => void;
}

export function ContactInfoForm({ value, onChange }: ContactInfoFormProps) {
    const handleFieldChange = (field: keyof ContactInfo, fieldValue: string) => {
        if (!onChange) return;

        const newValue = { ...value };
        if (fieldValue.trim()) {
            newValue[field] = fieldValue;
        } else {
            delete newValue[field];
        }

        onChange(newValue);
    };

    const handleSocialMediaChange = (platform: string, platformValue: string) => {
        if (!onChange) return;

        const newValue = { ...value };
        if (!newValue.socialMedia) {
            newValue.socialMedia = {};
        }

        if (platformValue.trim()) {
            newValue.socialMedia[platform as keyof typeof newValue.socialMedia] = platformValue;
        } else {
            delete newValue.socialMedia[platform as keyof typeof newValue.socialMedia];

            // Remove socialMedia object if empty
            if (Object.keys(newValue.socialMedia).length === 0) {
                delete newValue.socialMedia;
            }
        }

        onChange(newValue);
    };

    return (
        <Card title="Contact Information" size="small">
            <Row gutter={16}>
                <Col span={12}>
                    <Form.Item label="Email">
                        <Input
                            value={value?.email || ''}
                            onChange={(e) => handleFieldChange('email', e.target.value)}
                            placeholder="contact@example.com"
                            type="email"
                        />
                    </Form.Item>
                </Col>
                <Col span={12}>
                    <Form.Item label="Phone">
                        <Input
                            value={value?.phone || ''}
                            onChange={(e) => handleFieldChange('phone', e.target.value)}
                            placeholder="+1 (555) 123-4567"
                        />
                    </Form.Item>
                </Col>
            </Row>

            <Form.Item label="Address">
                <Input.TextArea
                    value={value?.address || ''}
                    onChange={(e) => handleFieldChange('address', e.target.value)}
                    placeholder="123 Main St, City, State, ZIP"
                    rows={2}
                />
            </Form.Item>

            <Row gutter={16}>
                <Col span={12}>
                    <Form.Item label="Facebook">
                        <Input
                            value={value?.socialMedia?.facebook || ''}
                            onChange={(e) => handleSocialMediaChange('facebook', e.target.value)}
                            placeholder="https://facebook.com/yourpage"
                        />
                    </Form.Item>
                </Col>
                <Col span={12}>
                    <Form.Item label="Twitter">
                        <Input
                            value={value?.socialMedia?.twitter || ''}
                            onChange={(e) => handleSocialMediaChange('twitter', e.target.value)}
                            placeholder="https://twitter.com/youraccount"
                        />
                    </Form.Item>
                </Col>
            </Row>

            <Row gutter={16}>
                <Col span={12}>
                    <Form.Item label="Instagram">
                        <Input
                            value={value?.socialMedia?.instagram || ''}
                            onChange={(e) => handleSocialMediaChange('instagram', e.target.value)}
                            placeholder="https://instagram.com/youraccount"
                        />
                    </Form.Item>
                </Col>
                <Col span={12}>
                    <Form.Item label="LinkedIn">
                        <Input
                            value={value?.socialMedia?.linkedin || ''}
                            onChange={(e) => handleSocialMediaChange('linkedin', e.target.value)}
                            placeholder="https://linkedin.com/company/yourcompany"
                        />
                    </Form.Item>
                </Col>
            </Row>
        </Card>
    );
}
