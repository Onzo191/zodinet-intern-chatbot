"use client";

import { FileOutlined } from "@ant-design/icons";
import { useCreate, useList } from "@refinedev/core";
import { App, Button, Form, Modal, Select, Space, Typography, Upload } from "antd";
import { UploadFile } from "antd/lib";
import { useEffect, useState } from "react";
import { DocumentUploadModalProps, ISite } from "../../types";

const { Text } = Typography;

export function DocumentUploadModal({ open, onClose, selectedSite, onUploadSuccess }: DocumentUploadModalProps) {
    const { message } = App.useApp();
    const [currentSiteId, setCurrentSiteId] = useState<string | undefined>(selectedSite);
    const [selectedFiles, setSelectedFiles] = useState<UploadFile[]>([]);
    const [form] = Form.useForm();

    // Use Refine's useCreate hook
    const { mutate: uploadDocuments, isLoading: uploading } = useCreate();

    // Fetch sites for selection
    const { data: sitesData, isLoading: sitesLoading } = useList<ISite>({
        resource: "sites",
        pagination: { pageSize: 100 }
    });

    const sites = sitesData?.data || [];

    // Update current site when selectedSite prop changes
    useEffect(() => {
        setCurrentSiteId(selectedSite);
        form.setFieldValue('siteId', selectedSite);
    }, [selectedSite, form]);

    const handleClose = () => {
        form.resetFields();
        setCurrentSiteId(selectedSite);
        setSelectedFiles([]);
        onClose();
    };

    const handleUploadAll = async () => {
        if (!currentSiteId) {
            message.error('Please select a site');
            return;
        }

        if (selectedFiles.length === 0) {
            message.error('Please select files to upload');
            return;
        }

        // Create FormData matching backend expectations
        const formData = new FormData();
        formData.append('siteId', currentSiteId);

        // Add all files to form data (backend expects 'files' field)
        selectedFiles.forEach((uploadFile) => {
            const file = uploadFile.originFileObj as File;
            formData.append('files', file);
        });

        uploadDocuments(
            {
                resource: "documents/upload",
                values: formData,
                meta: {
                    headers: {
                        'Content-Type': 'multipart/form-data',
                    },
                },
            },
            {
                onSuccess: (data) => {
                    // Backend returns array of results: [{ documentId: string, filename: string }]
                    const results = data?.data || data;
                    const successCount = Array.isArray(results) ? results.length : 1;

                    message.success(`Successfully uploaded ${successCount} file(s). Processing will begin shortly.`);
                    onUploadSuccess();
                    handleClose();
                },
                onError: (error: any) => {
                    console.error('Upload error:', error);
                },
            }
        );
    };

    return (
        <Modal
            title="Upload Documents"
            open={open}
            onCancel={handleClose}
            footer={
                <div style={{ textAlign: 'right' }}>
                    <Button onClick={handleClose} style={{ marginRight: 8 }}>
                        Cancel
                    </Button>
                    <Button
                        type="primary"
                        onClick={handleUploadAll}
                        disabled={!currentSiteId || selectedFiles.length === 0}
                        loading={uploading}
                    >
                        Done ({selectedFiles.length} files)
                    </Button>
                </div>
            }
            width={600}
        >
            <div style={{ padding: '20px 0' }}>
                <Form form={form} layout="vertical" style={{ marginBottom: '24px' }}>
                    <Form.Item
                        label="Select Site"
                        name="siteId"
                        rules={[{ required: true, message: 'Please select a site' }]}
                    >
                        <Select
                            placeholder="Choose a site to upload documents to"
                            loading={sitesLoading}
                            value={currentSiteId}
                            onChange={(value) => setCurrentSiteId(value)}
                            showSearch
                            filterOption={(input, option) => {
                                const siteName = sites.find(site => site.id === option?.value)?.name || '';
                                const siteUrl = sites.find(site => site.id === option?.value)?.url || '';
                                return siteName.toLowerCase().includes(input.toLowerCase()) ||
                                    siteUrl.toLowerCase().includes(input.toLowerCase());
                            }}
                        >
                            {sites.map(site => (
                                <Select.Option key={site.id} value={site.id}>
                                    <Space>
                                        <Text strong>{site.name}</Text>
                                        <Text type="secondary" style={{ fontSize: '12px' }}>
                                            {site.url}
                                        </Text>
                                    </Space>
                                </Select.Option>
                            ))}
                        </Select>
                    </Form.Item>
                </Form>

                <Upload.Dragger
                    name="files"
                    multiple
                    accept=".pdf,.doc,.docx,.txt,.md"
                    fileList={selectedFiles}
                    showUploadList={{
                        showPreviewIcon: false,
                        showRemoveIcon: true,
                        showDownloadIcon: false
                    }}
                    beforeUpload={(file) => {

                        // Validate file type
                        const allowedTypes = [
                            'application/pdf',
                            'application/msword',
                            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                            'text/plain',
                            'text/markdown',
                            // Additional PDF MIME types
                            'application/x-pdf',
                            'application/acrobat',
                            'applications/vnd.pdf',
                            // Additional text types
                            'text/x-markdown'
                        ];

                        // Check MIME type first, then fallback to file extension
                        const isValidMimeType = allowedTypes.includes(file.type);
                        const fileExtension = file.name.toLowerCase().split('.').pop();
                        const allowedExtensions = ['pdf', 'doc', 'docx', 'txt', 'md'];
                        const isValidExtension = allowedExtensions.includes(fileExtension || '');

                        if (!isValidMimeType && !isValidExtension) {
                            message.error(`${file.name} is not a supported file type`);
                            return false;
                        }

                        // Validate file size (max 5MB to match backend)
                        const maxSize = 5 * 1024 * 1024; // 5MB
                        if (file.size > maxSize) {
                            message.error(`${file.name} is too large. Maximum size is 5MB`);
                            return false;
                        }

                        // Add file to selected files list
                        const uploadFile: UploadFile = {
                            uid: `${Date.now()}-${file.name}`,
                            name: file.name,
                            status: 'done',
                            originFileObj: file as any, // Cast to satisfy type requirements
                        };
                        setSelectedFiles(prev => [...prev, uploadFile]);
                        return false; // Prevent auto upload
                    }}
                    onRemove={(file) => {
                        setSelectedFiles(prev => prev.filter(f => f.uid !== file.uid));
                    }}
                    disabled={!currentSiteId}
                    style={{
                        backgroundColor: currentSiteId ? '#fafafa' : '#f5f5f5',
                        border: `2px dashed ${currentSiteId ? '#d9d9d9' : '#e8e8e8'}`,
                        borderRadius: '6px'
                    }}
                >
                    <p className="ant-upload-drag-icon">
                        <FileOutlined style={{ fontSize: '48px', color: currentSiteId ? '#1890ff' : '#d9d9d9' }} />
                    </p>
                    <p className="ant-upload-text" style={{ fontSize: '16px', marginBottom: '8px' }}>
                        {currentSiteId ? 'Click or drag files to select them' : 'Please select a site first'}
                    </p>
                    <p className="ant-upload-hint" style={{ color: '#8c8c8c' }}>
                        Support for PDF, DOC, DOCX, TXT, and MD files. Maximum file size: 5MB
                        <br />
                        {selectedFiles.length > 0 && (
                            <span style={{ color: '#1890ff', fontWeight: 'bold' }}>
                                {selectedFiles.length} file(s) selected
                            </span>
                        )}
                    </p>
                </Upload.Dragger>

            </div>
        </Modal>
    );
}

