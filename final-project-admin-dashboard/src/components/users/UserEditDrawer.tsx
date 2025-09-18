"use client";

import { useList, useOne, useUpdate } from "@refinedev/core";
import { Button, Drawer, Form, Input, message, Select, Spin } from "antd";
import { useEffect } from "react";
import { getValidationRules } from "../../../lib/utils/validation";
import { IUser, USER_ROLE_OPTIONS, UserEditDrawerProps } from "../../types";

export function UserEditDrawer({
  selectedUserId,
  open,
  onClose,
  onEditUser,
}: UserEditDrawerProps) {
  const [form] = Form.useForm();
  const { mutate: updateUser, isLoading } = useUpdate();

  // Fetch user data
  const { data: userData, isLoading: isUserLoading } = useOne<IUser>({
    resource: "users",
    id: selectedUserId,
    queryOptions: {
      enabled: !!selectedUserId && open,
    },
  });

  // Fetch organizations for selection
  const { data: organizationsData, isLoading: isLoadingOrganizations } =
    useList({
      resource: "organizations",
      pagination: {
        mode: "off",
      },
    });

  const user = userData?.data;

  // Set form values when user data is loaded
  useEffect(() => {
    if (user) {
      form.setFieldsValue({
        name: user.name,
        email: user.email,
        role: user.role,
        bio: user.bio,
        organizationId: user.organization?.id,
      });
    }
  }, [user, form]);

  const handleFinish = (values: any) => {
    console.log("Updating user with values:", values);
    updateUser(
      {
        resource: "users",
        id: selectedUserId,
        values,
      },
      {
        onSuccess: () => {
          message.success("User updated successfully!");
          onEditUser(selectedUserId);
          onClose();
        },
        onError: (error: any) => {
          message.error(error?.message || "Failed to update user");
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
      title="Edit User"
      open={open}
      onClose={handleClose}
      width={400}
      destroyOnClose={false}
      footer={
        <div
          style={{
            textAlign: "right",
            padding: "10px 16px",
            borderTop: "1px solid #f0f0f0",
          }}
        >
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
      {isUserLoading ? (
        <div style={{ textAlign: "center", padding: "50px" }}>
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
            label="Name"
            name="name"
            rules={getValidationRules("name")}
          >
            <Input placeholder="Enter user name" />
          </Form.Item>

          <Form.Item
            label="Email"
            name="email"
            rules={getValidationRules("email")}
          >
            <Input placeholder="Enter email address" />
          </Form.Item>

          <Form.Item
            label="Role"
            name="role"
            rules={[{ required: true, message: "Please select a role!" }]}
          >
            <Select placeholder="Select user role" disabled>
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
            rules={[
              { required: true, message: "Please select an organization!" },
            ]}
          >
            <Select
              placeholder="Select organization"
              loading={isLoadingOrganizations}
              showSearch
              filterOption={(input, option) =>
                String(option?.children)
                  ?.toLowerCase()
                  .includes(input.toLowerCase())
              }
            >
              {organizationsData?.data?.map((org: any) => (
                <Select.Option key={org.id} value={org.id}>
                  {org.name}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item label="Bio" name="bio">
            <Input.TextArea rows={4} placeholder="Enter user bio (optional)" />
          </Form.Item>
        </Form>
      )}
    </Drawer>
  );
}
