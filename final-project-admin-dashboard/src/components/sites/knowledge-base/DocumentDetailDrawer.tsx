"use client";

import { ColorModeContext } from "@/contexts/color-mode";
import { formatDateLocal } from "@/lib/formatDate";
import { CalendarOutlined, CloseOutlined, CloudOutlined, FileOutlined, InfoCircleOutlined, SettingOutlined } from "@ant-design/icons";
import { Drawer, Tag } from "antd";
import { useContext } from "react";
import { getDocumentStatusColor, getDocumentStatusLabel, getEmbeddingStatusColor, getEmbeddingStatusLabel } from "../../../../lib/utils/status";
import { IDocument } from "../../../types";

interface DocumentDetailDrawerProps {
    document: IDocument | null;
    visible: boolean;
    onClose: () => void;
}

export function DocumentDetailDrawer({
    document,
    visible,
    onClose,
}: DocumentDetailDrawerProps) {
    const { mode } = useContext(ColorModeContext);
    const isDark = mode === 'dark';

    if (!document) return null;

    return (
        <Drawer
            title={
                <div className="flex items-center gap-2">
                    <FileOutlined className={isDark ? 'text-blue-400' : 'text-blue-600'} />
                    <span className={isDark ? 'text-white' : 'text-gray-900'}>Document Details</span>
                </div>
            }
            placement="right"
            width={720}
            onClose={onClose}
            open={visible}
            className={isDark ? 'dark-drawer' : ''}
            styles={{
                body: {
                    backgroundColor: isDark ? '#1f2937' : '#ffffff',
                    color: isDark ? '#ffffff' : '#000000'
                }
            }}
            closeIcon={<CloseOutlined className={isDark ? 'text-white' : 'text-gray-900'} />}
        >
            <div className="space-y-6">
                {/* Document Header */}
                <div className={`p-6 rounded-lg border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
                    <h2 className={`text-xl font-semibold mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                        {document.title}
                    </h2>
                    <span className={`text-sm font-medium px-2 py-1 rounded ${isDark ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'}`}>
                        {document.type?.toUpperCase()}
                    </span>
                </div>

                {/* Status Information */}
                <div className={`p-6 rounded-lg border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
                    <div className="flex items-center gap-2 mb-4">
                        <SettingOutlined className={isDark ? 'text-green-400' : 'text-green-600'} />
                        <span className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>Status Information</span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className={`block text-sm font-medium mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                                Document Status
                            </label>
                            <div className="p-3">
                                <Tag color={getDocumentStatusColor(document.status)} className="text-sm font-medium">
                                    {getDocumentStatusLabel(document.status)}
                                </Tag>
                            </div>
                        </div>
                        <div>
                            <label className={`block text-sm font-medium mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                                Embedding Status
                            </label>
                            <div className="p-3">
                                <Tag color={getEmbeddingStatusColor(document.embeddingStatus)} className="text-sm font-medium">
                                    {getEmbeddingStatusLabel(document.embeddingStatus)}
                                </Tag>
                            </div>
                        </div>
                    </div>
                </div>

                {/* File Information */}
                <div className={`p-6 rounded-lg border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
                    <div className="flex items-center gap-2 mb-4">
                        <CloudOutlined className={isDark ? 'text-purple-400' : 'text-purple-600'} />
                        <span className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>File Information</span>
                    </div>
                    <div>
                        <label className={`block text-sm font-medium mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                            File Path
                        </label>
                        <div className={`p-3 rounded border font-mono text-sm ${isDark ? 'bg-gray-900 border-gray-600 text-green-400' : 'bg-gray-50 border-gray-200 text-gray-800'}`}>
                            {document.filePath}
                        </div>
                    </div>
                    {document.chunks && document.chunks.length > 0 && (
                        <div className="mt-4">
                            <label className={`block text-sm font-medium mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                                Chunks Generated
                            </label>
                            <div className="flex items-center gap-2 p-3">
                                <InfoCircleOutlined className={isDark ? 'text-blue-400' : 'text-blue-600'} />
                                <span className={isDark ? 'text-white' : 'text-gray-900'}>
                                    {document.chunks.length} chunk(s) generated
                                </span>
                            </div>
                        </div>
                    )}
                </div>

                {/* Timeline Information */}
                <div className={`p-6 rounded-lg border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
                    <div className="flex items-center gap-2 mb-4">
                        <CalendarOutlined className={isDark ? 'text-indigo-400' : 'text-indigo-600'} />
                        <span className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>Timeline</span>
                    </div>
                    <div className="space-y-4">
                        <div>
                            <label className={`block text-sm font-medium mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                                Uploaded At
                            </label>
                            <div className={`p-3 rounded border ${isDark ? 'bg-gray-900 border-gray-600 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'}`}>
                                {document.uploadedAt ? formatDateLocal(document.uploadedAt) : 'N/A'}
                            </div>
                        </div>
                        {document.processedAt && (
                            <div>
                                <label className={`block text-sm font-medium mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                                    Processed At
                                </label>
                                <div className={`p-3 rounded border ${isDark ? 'bg-gray-900 border-gray-600 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'}`}>
                                    {formatDateLocal(document.processedAt)}
                                </div>
                            </div>
                        )}
                        <div>
                            <label className={`block text-sm font-medium mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                                Created At
                            </label>
                            <div className={`p-3 rounded border ${isDark ? 'bg-gray-900 border-gray-600 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'}`}>
                                {document.createdAt ? formatDateLocal(document.createdAt) : 'N/A'}
                            </div>
                        </div>
                        <div>
                            <label className={`block text-sm font-medium mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                                Last Updated
                            </label>
                            <div className={`p-3 rounded border ${isDark ? 'bg-gray-900 border-gray-600 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'}`}>
                                {document.updatedAt ? formatDateLocal(document.updatedAt) : 'N/A'}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </Drawer>
    );
}
