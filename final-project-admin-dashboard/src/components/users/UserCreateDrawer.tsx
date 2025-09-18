import { useCreate, useList } from "@refinedev/core";
import { Button, Drawer, Form, Input, Select, message } from "antd";
import { getValidationRules } from "../../../lib/utils/validation";
import { USER_ROLE_OPTIONS } from "../../types";

interface UserCreateDrawerProps {
    open: boolean;
    onClose: () => void;
}

export function UserCreateDrawer({ open, onClose }: UserCreateDrawerProps) {
    const [form] = Form.useForm();
    const { mutate: createUser, isLoading } = useCreate();

    // Fetch organizations for selection
    const { data: organizationsData, isLoading: isLoadingOrganizations } = useList({
        resource: "organizations",
        pagination: {
            mode: "off",
        },
    });

    const handleFinish = (values: any) => {
        console.log("Creating user with values:", values);
        createUser(
            {
                resource: "users",
                values,
            },
            {
                onSuccess: () => {
                    message.success("User created successfully!");
                    form.resetFields();
                    onClose();
                },
                onError: (error: any) => {
                    message.error(error?.message || "Failed to create user");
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
            title="Create User"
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
                    label="Name"
                    name="name"
                    rules={getValidationRules('name')}
                >
                    <Input placeholder="Enter user name" />
                </Form.Item>

                <Form.Item
                    label="Email"
                    name="email"
                    rules={getValidationRules('email')}
                >
                    <Input placeholder="Enter email address" />
                </Form.Item>

                <Form.Item
                    label="Password"
                    name="password"
                    rules={getValidationRules('password')}
                >
                    <Input.Password placeholder="Enter password" />
                </Form.Item>

                <Form.Item
                    label="Role"
                    name="role"
                    rules={[{ required: true, message: "Please select a role!" }]}
                >
                    <Select placeholder="Select user role">
                        {USER_ROLE_OPTIONS.map(option => (
                            <Select.Option key={option.value} value={option.value}>
                                {option.label}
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
                        loading={isLoadingOrganizations}
                        showSearch
                        filterOption={(input, option) =>
                            String(option?.children)?.toLowerCase().includes(input.toLowerCase())
                        }
                    >
                        {organizationsData?.data?.map((org: any) => (
                            <Select.Option key={org.id} value={org.id}>
                                {org.name}
                            </Select.Option>
                        ))}
                    </Select>
                </Form.Item>

                {/* <Form.Item label="Bio" name="bio">
                        <Input.TextArea rows={4} placeholder="Enter user bio (optional)" />
                    </Form.Item> */}
            </Form>
        </Drawer>
    );
}
