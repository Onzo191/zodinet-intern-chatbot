"use client";

import { ChatbotColor, ChatbotPosition } from "@/types";
import { useCustomMutation } from "@refinedev/core";
import { Button, Col, Form, Row, Select, Typography, message } from "antd";
import { useParams } from "next/navigation";

const { Text, Title } = Typography;

interface ChatbotAppearanceConfig {
    color: ChatbotColor;
    position: ChatbotPosition;
}

export function AppearanceTab() {
    const params = useParams();
    const siteId = params?.siteId as string;
    const [form] = Form.useForm();

    const { mutate: updateAppearance, isLoading } = useCustomMutation();

    const handleSubmit = async (values: ChatbotAppearanceConfig) => {
        if (!siteId) {
            message.error("Site ID is required");
            return;
        }

        updateAppearance(
            {
                url: `sites/${siteId}/chatbot-appearance`,
                method: "post",
                values: {
                    color: values.color,
                    position: values.position,
                },
            },
            {
                onSuccess: (data: any) => {
                    message.success('Chatbot appearance updated successfully!');
                    console.log('Chatbot appearance uploaded:', data);
                },
                onError: (error: any) => {
                    console.error('Error updating chatbot appearance:', error);
                    message.error('Failed to update chatbot appearance');
                },
            }
        );
    };

    return (
        <div>
            <Title level={5}>Chatbot Appearance</Title>
            <Text type="secondary">Customize how your chatbot looks and feels</Text>

            <Form
                form={form}
                onFinish={handleSubmit}
                layout="vertical"
                initialValues={{
                    color: ChatbotColor.DEFAULT,
                    position: ChatbotPosition.DEFAULT,
                }}
                style={{ marginTop: '24px' }}
            >
                <Row gutter={16}>
                    <Col span={12}>
                        <Form.Item
                            name="color"
                            label={<Text strong>Theme Color</Text>}
                            rules={[{ required: true, message: 'Please select a theme color' }]}
                        >
                            <Select placeholder="Select theme color">
                                <Select.Option value={ChatbotColor.DEFAULT}>Default (No custom color)</Select.Option>
                                <Select.Option value={ChatbotColor.RED}>Red</Select.Option>
                                <Select.Option value={ChatbotColor.GREEN}>Green</Select.Option>
                                <Select.Option value={ChatbotColor.BLUE}>Blue</Select.Option>
                            </Select>
                        </Form.Item>
                    </Col>
                    <Col span={12}>
                        <Form.Item
                            name="position"
                            label={<Text strong>Position</Text>}
                            rules={[{ required: true, message: 'Please select a position' }]}
                        >
                            <Select placeholder="Select chatbot position">
                                <Select.Option value={ChatbotPosition.DEFAULT}>Default (No custom position)</Select.Option>
                                <Select.Option value={ChatbotPosition.BOTTOM_RIGHT}>Bottom Right</Select.Option>
                                <Select.Option value={ChatbotPosition.BOTTOM_LEFT}>Bottom Left</Select.Option>
                            </Select>
                        </Form.Item>
                    </Col>
                </Row>

                <Row>
                    <Col span={24}>
                        <Form.Item>
                            <Button
                                type="primary"
                                htmlType="submit"
                                loading={isLoading}
                                style={{ marginTop: '16px' }}
                            >
                                Update Chatbot Appearance
                            </Button>
                        </Form.Item>
                    </Col>
                </Row>
            </Form>
        </div>
    );
}
