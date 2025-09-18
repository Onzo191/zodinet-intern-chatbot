"use client";

import { useCreate, useList } from "@refinedev/core";
import { Button, Drawer, Form, Input, Select, message } from "antd";
import { useState } from "react";
import { getValidationRules } from "../../../../lib/utils/validation";
import { BusinessHours, ContactInfo, IOrganization, IUser, SiteCreateDrawerProps, TIMEZONE_OPTIONS } from "../../../types";
import { BusinessHoursForm } from "../../forms/BusinessHoursForm";
import { ContactInfoForm } from "../../forms/ContactInfoForm";

export function SiteCreateDrawer({ open, onClose }: SiteCreateDrawerProps) {
    const [form] = Form.useForm();
    const { mutate: createSite, isLoading } = useCreate();
    const [businessHours, setBusinessHours] = useState<BusinessHours>();
    const [contactInfo, setContactInfo] = useState<ContactInfo>();
    const [selectedTimezone, setSelectedTimezone] = useState<string>("Asia/Ho_Chi_Minh");

    // Fetch users and organizations
    const { data: usersData, isLoading: usersLoading } = useList<IUser>({
        resource: "users",
        pagination: { mode: "off" },
    });

    const { data: organizationsData, isLoading: organizationsLoading } = useList<IOrganization>({
        resource: "organizations",
        pagination: { mode: "off" },
    });

    const users = usersData?.data || [];
    const organizations = organizationsData?.data || [];

    const handleFinish = (values: any) => {
        // Use timezone from form values, fallback to selectedTimezone or default
        const timezone = values.timezone || selectedTimezone || "Asia/Ho_Chi_Minh";

        // Prepare business hours with timezone
        let finalBusinessHours = undefined;
        if (businessHours && Object.keys(businessHours).length > 1) {
            finalBusinessHours = {
                ...businessHours,
                timezone: timezone
            };
        }

        const submitData = {
            ...values,
            timezone: timezone, // Ensure timezone is always included
            businessHours: finalBusinessHours,
            contactInfo: contactInfo && Object.keys(contactInfo).length > 0 ? contactInfo : undefined,
            ownerId: values.ownerId,
            organizationId: values.organizationId,
        };

        createSite(
            {
                resource: "sites",
                values: submitData,
            },
            {
                onSuccess: () => {
                    message.success("Site created successfully!");
                    form.resetFields();
                    setBusinessHours(undefined);
                    setContactInfo(undefined);
                    setSelectedTimezone("Asia/Ho_Chi_Minh");
                    onClose();
                },
                onError: (error: any) => {
                    message.error(error?.message || "Failed to create site");
                },
            }
        );
    };

    const handleClose = () => {
        // Không reset form khi đóng, chỉ reset khi tạo thành công
        onClose();
    };

    return (
        <Drawer
            title="Create Site"
            open={open}
            onClose={handleClose}
            width={600}
            destroyOnClose
            footer={
                <div style={{ textAlign: 'right', padding: '10px 16px', borderTop: '1px solid #f0f0f0' }}>
                    <Button onClick={handleClose} style={{ marginRight: 8 }}>
                        Cancel
                    </Button>
                    <Button
                        type="primary"
                        loading={isLoading}
                        onClick={() => form.submit()}
                    >
                        Create
                    </Button>
                </div>
            }
        >
            <Form
                form={form}
                layout="vertical"
                onFinish={handleFinish}
                preserve={true}
                scrollToFirstError={true}
                initialValues={{
                    timezone: "Asia/Ho_Chi_Minh"
                }}
            >
                <Form.Item
                    label="Site Name"
                    name="name"
                    rules={getValidationRules('name')}
                >
                    <Input placeholder="Enter site name" size="large" />
                </Form.Item>

                <Form.Item
                    label="URL"
                    name="url"
                    rules={getValidationRules('url')}
                >
                    <Input placeholder="https://example.com" size="large" />
                </Form.Item>

                <Form.Item
                    label="Owner"
                    name="ownerId"
                    rules={[{ required: true, message: "Please select an owner!" }]}
                >
                    <Select
                        placeholder="Select site owner"
                        size="large"
                        loading={usersLoading}
                        showSearch
                        filterOption={(input, option) =>
                            option?.label?.toString().toLowerCase().includes(input.toLowerCase()) ?? false
                        }
                    >
                        {users.map(user => (
                            <Select.Option key={user.id} value={user.id}>
                                {user.name} ({user.email})
                            </Select.Option>
                        ))}
                    </Select>
                </Form.Item>

                <Form.Item
                    label="Organization"
                    name="organizationId"
                    rules={[{ required: true, message: "Please select an organization!" }]}
                >
                    <Select
                        placeholder="Select organization"
                        size="large"
                        loading={organizationsLoading}
                        showSearch
                        filterOption={(input, option) =>
                            option?.label?.toString().toLowerCase().includes(input.toLowerCase()) ?? false
                        }
                    >
                        {organizations.map(org => (
                            <Select.Option key={org.id} value={org.id}>
                                {org.name}
                            </Select.Option>
                        ))}
                    </Select>
                </Form.Item>

                <Form.Item
                    label="Timezone"
                    name="timezone"
                    rules={[{ required: true, message: "Please select a timezone!" }]}
                >
                    <Select
                        placeholder="Select timezone"
                        size="large"
                        onChange={(value) => {
                            setSelectedTimezone(value);
                            form.setFieldValue('timezone', value);
                        }}
                    >
                        {TIMEZONE_OPTIONS.map(option => (
                            <Select.Option key={option.value} value={option.value}>
                                {option.label}
                            </Select.Option>
                        ))}
                    </Select>
                </Form.Item>

                <BusinessHoursForm
                    value={businessHours}
                    onChange={setBusinessHours}
                    hideTimezone={true}
                    timezone={selectedTimezone}
                />

                <ContactInfoForm
                    value={contactInfo}
                    onChange={setContactInfo}
                />

                <Form.Item label="Description" name="description">
                    <Input.TextArea rows={3} placeholder="Site description (optional)" />
                </Form.Item>

                <Form.Item label="Chatbot Instructions" name="chatbotInstructions">
                    <Input.TextArea rows={4} placeholder="Instructions for the chatbot (optional)" />
                </Form.Item>
            </Form>
        </Drawer>
    );
}
