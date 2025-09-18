"use client";

import { useOne, useUpdate } from "@refinedev/core";
import { Button, Drawer, Form, Input, message, Spin } from "antd";
import { useEffect } from "react";
import { getValidationRules } from "../../../lib/utils/validation";
import { IOrganization, OrganizationEditDrawerProps } from "../../types";

export function OrganizationEditDrawer({ selectedOrgId, open, onClose, onEditOrganization }: OrganizationEditDrawerProps) {
    const [form] = Form.useForm();
    const { mutate: updateOrganization, isLoading } = useUpdate();

    // Fetch organization data
    const { data: orgData, isLoading: isOrgLoading } = useOne<IOrganization>({
        resource: "organizations",
        id: selectedOrgId,
        queryOptions: {
            enabled: !!selectedOrgId && open,
        },
    });

    const organization = orgData?.data;

    // Set form values when organization data is loaded
    useEffect(() => {
        if (organization) {
            form.setFieldsValue({
                name: organization.name,
                slug: organization.slug,
            });
        }
    }, [organization, form]);

    const handleFinish = (values: any) => {
        updateOrganization(
            {
                resource: "organizations",
                id: selectedOrgId,
                values,
            },
            {
                onSuccess: () => {
                    message.success("Organization updated successfully!");
                    onEditOrganization(selectedOrgId);
                    onClose();
                },
                onError: (error: any) => {
                    message.error(error?.message || "Failed to update organization");
                },
            }
        );
    };

    const handleClose = () => {
        form.resetFields();
        onClose();
    };

    return (
        <Drawer
            title="Edit Organization"
            open={open}
            onClose={handleClose}
            width={400}
            destroyOnClose={false}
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
                        Update
                    </Button>
                </div>
            }
        >
            {isOrgLoading ? (
                <div style={{ textAlign: 'center', padding: '50px' }}>
                    <Spin size="large" />
                </div>
            ) : (
                <Form
                    form={form}
                    layout="vertical"
                    onFinish={handleFinish}
                    preserve={true}
                    scrollToFirstError={true}
                >
                    <Form.Item
                        label="Organization Name"
                        name="name"
                        rules={getValidationRules('name')}
                    >
                        <Input placeholder="Enter organization name" />
                    </Form.Item>

                    <Form.Item
                        label="Slug"
                        name="slug"
                        rules={getValidationRules('slug')}
                        help="URL-friendly identifier (e.g., my-company)"
                    >
                        <Input placeholder="Enter organization slug" />
                    </Form.Item>
                </Form>
            )}
        </Drawer>
    );
}
