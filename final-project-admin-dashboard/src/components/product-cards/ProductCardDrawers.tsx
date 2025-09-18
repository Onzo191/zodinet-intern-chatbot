"use client";

import { UploadOutlined } from "@ant-design/icons";
import { useForm, useSelect } from "@refinedev/antd";
import { useCreate, useUpdate } from "@refinedev/core";
import {
  Button,
  Drawer,
  Form,
  Input,
  InputNumber,
  message,
  Select,
  Switch,
  Upload,
  UploadFile,
} from "antd";
import { useState } from "react";
import {
  IOrganization,
  IProductCard,
  IProductCardCreate,
  ISite,
  IUser,
} from "../../types";

interface ProductCardDrawersProps {
  product?: IProductCard;
  editDrawerOpen: boolean;
  createDrawerOpen: boolean;
  onEditDrawerClose: () => void;
  onCreateDrawerClose: () => void;
}

export function ProductCardDrawers({
  product,
  editDrawerOpen,
  createDrawerOpen,
  onEditDrawerClose,
  onCreateDrawerClose,
}: ProductCardDrawersProps) {
  // separate file states for create & edit
  const [createFiles, setCreateFiles] = useState<UploadFile[]>([]);
  const [editFiles, setEditFiles] = useState<UploadFile[]>([]);

  // ---------------- CREATE ----------------
  const { formProps: createFormProps, form: createForm } =
    useForm<IProductCardCreate>({
      resource: "product-cards",
      action: "create",
      redirect: false,
      meta: { headers: { "Content-Type": "multipart/form-data" } },
    });

  const { mutate: createProduct, isLoading: isCreating } =
    useCreate<IProductCardCreate>();

  const handleCreate = () => {
    createForm.validateFields().then((values: any) => {
      if (createFiles.length === 0) {
        message.error("Please select an image");
        return;
      }

      const formData = new FormData();
      formData.append("imageFile", createFiles[0].originFileObj as File);
      Object.entries(values).forEach(([key, val]) => {
        if (val !== undefined && val !== null) {
          formData.append(key, String(val));
        }
      });
      formData.append("isActive", values.isActive ? "true" : "false");

      createProduct(
        {
          resource: "product-cards",
          values: formData,
          meta: { headers: { "Content-Type": "multipart/form-data" } },
        },
        {
          onSuccess: () => {
            message.success("Product created successfully");
            setCreateFiles([]);
            createForm.resetFields();
            onCreateDrawerClose();
          },
          onError: error => {
            console.error(error);
            message.error("Error creating product");
          },
        }
      );
    });
  };

  // ---------------- EDIT ----------------
  const { formProps: editFormProps } = useForm<IProductCard>({
    resource: "product-cards",
    action: "edit",
    id: product?.id,
    redirect: false,
    meta: { method: "patch" },
  });

  const { mutate: updateProduct, isLoading: isUpdating } =
    useUpdate<IProductCard>();

  const handleEdit = () => {
    editFormProps.form?.validateFields().then((values: any) => {
      const formData = new FormData();

      if (editFiles.length > 0) {
        formData.append("imageFile", editFiles[0].originFileObj as File);
      }

      Object.entries(values).forEach(([key, val]) => {
        if (val !== undefined && val !== null) {
          formData.append(key, String(val));
        }
      });

      updateProduct(
        {
          resource: "product-cards",
          id: product?.id ?? "",
          values: formData,
          meta: { headers: { "Content-Type": "multipart/form-data" } },
        },
        {
          onSuccess: () => {
            message.success("Product updated successfully");
            setEditFiles([]);
            onEditDrawerClose();
          },
          onError: () => {
            message.error("Error updating product");
          },
        }
      );
    });
  };

  // ---------------- SELECTS ----------------
  const { selectProps: orgSelectProps } = useSelect<IOrganization>({
    resource: "organizations",
    optionLabel: "name",
    optionValue: "id",
  });

  const { selectProps: siteSelectProps } = useSelect<ISite>({
    resource: "sites",
    optionLabel: "name",
    optionValue: "id",
  });

  const { selectProps: userSelectProps } = useSelect<IUser>({
    resource: "users",
    optionLabel: item => `${item.name}`,
    optionValue: "id",
  });

  // ---------------- RENDER ----------------
  return (
    <>
      {/* Edit Drawer */}
      <Drawer
        title="Edit Product"
        open={editDrawerOpen}
        onClose={onEditDrawerClose}
        width={600}
      >
        <Form
          {...editFormProps}
          form={editFormProps.form}
          layout="vertical"
          initialValues={{
            name: product?.name,
            description: product?.description,
            price: product?.price,
            currency: product?.currency,
            productUrl: product?.productUrl,
            organizationId: product?.organizationId,
            siteId: product?.siteId,
            createdById: product?.createdById,
            isActive: product?.isActive,
          }}
        >
          <Form.Item label="Name" name="name" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item label="Description" name="description">
            <Input.TextArea rows={4} />
          </Form.Item>
          <Form.Item label="Price" name="price">
            <InputNumber style={{ width: "100%" }} />
          </Form.Item>
          <Form.Item label="Currency" name="currency">
            <Input />
          </Form.Item>
          <Form.Item label="Product URL" name="productUrl">
            <Input />
          </Form.Item>

          {/* Image Upload */}
          <Form.Item label="Product Image">
            <Upload.Dragger
              name="imageFile"
              multiple={false}
              fileList={
                editFiles.length
                  ? editFiles
                  : product?.s3Key
                  ? [
                      {
                        uid: "-1",
                        name: product.s3Key.split("/").pop() || "current-image",
                        status: "done",
                        url: product.s3Key,
                      },
                    ]
                  : []
              }
              showUploadList={{
                showPreviewIcon: true,
                showRemoveIcon: true,
                showDownloadIcon: false,
              }}
              accept=".png,.jpg,.jpeg,.gif,.webp"
              beforeUpload={file => {
                const allowedTypes = [
                  "image/png",
                  "image/jpeg",
                  "image/jpg",
                  "image/gif",
                  "image/webp",
                ];
                if (!allowedTypes.includes(file.type)) {
                  message.error(`${file.name} is not a supported image type`);
                  return Upload.LIST_IGNORE;
                }
                const maxSize = 5 * 1024 * 1024;
                if (file.size > maxSize) {
                  message.error(`${file.name} is too large. Max 5MB`);
                  return Upload.LIST_IGNORE;
                }
                setEditFiles([
                  {
                    uid: file.uid,
                    name: file.name,
                    status: "done",
                    originFileObj: file,
                  },
                ]);
                return false;
              }}
              onRemove={() => setEditFiles([])}
              style={{
                backgroundColor: "#fafafa",
                border: "2px dashed #d9d9d9",
                borderRadius: 6,
              }}
            >
              <p className="ant-upload-drag-icon">
                <UploadOutlined style={{ fontSize: 48, color: "#1890ff" }} />
              </p>
              <p className="ant-upload-text">Click or drag image to upload</p>
              <p className="ant-upload-hint">
                Support PNG, JPG, JPEG, GIF, WEBP. Max 5MB
              </p>
            </Upload.Dragger>
          </Form.Item>

          <Form.Item label="Organization" name="organizationId">
            <Select {...orgSelectProps} />
          </Form.Item>
          <Form.Item label="Site" name="siteId">
            <Select {...siteSelectProps} />
          </Form.Item>
          <Form.Item label="Created By" name="createdById">
            <Select {...userSelectProps} />
          </Form.Item>
          <Form.Item label="Active" name="isActive" valuePropName="checked">
            <Switch />
          </Form.Item>

          <Button type="primary" loading={isUpdating} onClick={handleEdit}>
            Save
          </Button>
        </Form>
      </Drawer>

      {/* Create Drawer */}
      <Drawer
        title="Create Product"
        open={createDrawerOpen}
        onClose={onCreateDrawerClose}
        width={600}
      >
        <Form
          {...createFormProps}
          layout="vertical"
          initialValues={{ currency: "USD" }}
        >
          <Form.Item label="Name" name="name" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item
            label="Description"
            name="description"
            rules={[{ required: true }]}
          >
            <Input.TextArea rows={4} />
          </Form.Item>
          <Form.Item label="Price" name="price" rules={[{ required: true }]}>
            <InputNumber style={{ width: "100%" }} />
          </Form.Item>
          <Form.Item
            label="Currency"
            name="currency"
            rules={[{ required: true }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            label="Product URL"
            name="productUrl"
            rules={[{ required: true }]}
          >
            <Input />
          </Form.Item>

          {/* Image Upload */}
          <Form.Item
            label="Product Image"
            rules={[{ required: true, message: "Product image is required" }]}
          >
            <Upload.Dragger
              name="imageFile"
              multiple={false}
              fileList={createFiles}
              showUploadList={{
                showPreviewIcon: true,
                showRemoveIcon: true,
                showDownloadIcon: false,
              }}
              accept=".png,.jpg,.jpeg,.gif,.webp"
              beforeUpload={file => {
                const allowedTypes = [
                  "image/png",
                  "image/jpeg",
                  "image/jpg",
                  "image/gif",
                  "image/webp",
                ];
                if (!allowedTypes.includes(file.type)) {
                  message.error(`${file.name} is not a supported image type`);
                  return Upload.LIST_IGNORE;
                }
                const maxSize = 5 * 1024 * 1024;
                if (file.size > maxSize) {
                  message.error(`${file.name} is too large. Max 5MB`);
                  return Upload.LIST_IGNORE;
                }
                setCreateFiles([
                  {
                    uid: file.uid,
                    name: file.name,
                    status: "done",
                    originFileObj: file,
                  },
                ]);
                return false;
              }}
              onRemove={() => setCreateFiles([])}
              style={{
                backgroundColor: "#fafafa",
                border: "2px dashed #d9d9d9",
                borderRadius: 6,
              }}
            >
              <p className="ant-upload-drag-icon">
                <UploadOutlined style={{ fontSize: 48, color: "#1890ff" }} />
              </p>
              <p className="ant-upload-text">Click or drag image to upload</p>
              <p className="ant-upload-hint">
                Support PNG, JPG, JPEG, GIF, WEBP. Max 5MB
              </p>
            </Upload.Dragger>
          </Form.Item>

          <Form.Item
            label="Organization"
            name="organizationId"
            rules={[{ required: true }]}
          >
            <Select {...orgSelectProps} />
          </Form.Item>
          <Form.Item label="Site" name="siteId" rules={[{ required: true }]}>
            <Select {...siteSelectProps} />
          </Form.Item>
          <Form.Item label="Created By" name="createdById">
            <Select {...userSelectProps} />
          </Form.Item>
          <Form.Item label="Active" name="isActive" valuePropName="checked">
            <Switch defaultChecked />
          </Form.Item>

          <Button type="primary" onClick={handleCreate} loading={isCreating}>
            Create
          </Button>
        </Form>
      </Drawer>
    </>
  );
}
