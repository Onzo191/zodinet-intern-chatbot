import { useCreate } from "@refinedev/core";
import { Button, Drawer, Form, Input, message } from "antd";
import { getValidationRules } from "../../../lib/utils/validation";

interface OrganizationCreateDrawerProps {
    open: boolean;
    onClose: () => void;
}

export function OrganizationCreateDrawer({ open, onClose }: OrganizationCreateDrawerProps) {
    const [form] = Form.useForm();
    const { mutate: createOrganization, isLoading } = useCreate();

    const handleFinish = (values: any) => {
        createOrganization(
            {
                resource: "organizations",
                values,
            },
            {
                onSuccess: () => {
                    message.success("Organization created successfully!");
                    form.resetFields();
                    onClose();
                },
                onError: (error: any) => {
                    message.error(error?.message || "Failed to create organization");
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
            title="Create Organization"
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
        </Drawer>
    );
}
