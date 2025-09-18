import { ColorModeContext } from "@/contexts/color-mode";
import { formatDateLocal } from "@/lib/formatDate";
import {
    CalendarOutlined,
    CheckCircleOutlined,
    ClockCircleOutlined,
    DatabaseOutlined,
    FileOutlined,
    GlobalOutlined,
    IdcardOutlined,
    LinkOutlined
} from "@ant-design/icons";
import { Drawer, Tag } from "antd";
import { useContext } from "react";
import {
    getDocumentStatusColor,
    getDocumentStatusLabel,
    getEmbeddingStatusColor,
    getEmbeddingStatusLabel,
    isDocumentReady
} from "../../../lib/utils/status";
import { IDocument } from "../../types";

interface DocumentDetailsDrawerProps {
    open: boolean;
    onClose: () => void;
    document: IDocument | null;
}

export function DocumentDetailsDrawer({ open, onClose, document }: DocumentDetailsDrawerProps) {
    const { mode } = useContext(ColorModeContext);
    const isDark = mode === 'dark';

    if (!document) return null;

    return (
        <Drawer
            title={
                <div className={`text-lg font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                    Document Details
                </div>
            }
            open={open}
            onClose={onClose}
            width={720}
            className={isDark ? 'dark-drawer' : ''}
            style={{
                background: isDark ? '#1f2937' : '#ffffff'
            }}
        >
            <DocumentDetailsContent document={document} />
        </Drawer>
    );
}

function DocumentDetailsContent({ document }: { document: IDocument }) {
    const { mode } = useContext(ColorModeContext);
    const isDark = mode === 'dark';
    return (
        <div className="space-y-6">
            {/* Basic Information */}
            <div className={`p-6 rounded-lg border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
                <div className="flex items-center gap-2 mb-4">
                    <IdcardOutlined className={isDark ? 'text-green-400' : 'text-green-600'} />
                    <span className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>Basic Information</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className={`block text-sm font-medium mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                            Document ID
                        </label>
                        <div className={`p-3 rounded border ${isDark ? 'bg-gray-900 border-gray-600 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'}`}>
                            {document.id}
                        </div>
                    </div>
                    <div>
                        <label className={`block text-sm font-medium mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                            Title
                        </label>
                        <div className={`p-3 rounded border ${isDark ? 'bg-gray-900 border-gray-600 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'}`}>
                            {document.title}
                        </div>
                    </div>
                    <div>
                        <label className={`block text-sm font-medium mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                            Type
                        </label>
                        <div className={`p-3 rounded border ${isDark ? 'bg-gray-900 border-gray-600 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'}`}>
                            <span className="uppercase font-medium">{document.type}</span>
                        </div>
                    </div>
                    <div>
                        <label className={`block text-sm font-medium mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                            Site
                        </label>
                        <div className={`p-3 rounded border ${isDark ? 'bg-gray-900 border-gray-600 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'}`}>
                            {document.site?.name || 'Unknown'}
                        </div>
                    </div>
                    <div className="md:col-span-2">
                        <label className={`block text-sm font-medium mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                            File Path
                        </label>
                        <div className={`p-3 rounded border ${isDark ? 'bg-gray-900 border-gray-600' : 'bg-gray-50 border-gray-200'}`}>
                            {document.filePath ? (
                                <a
                                    href={document.filePath}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className={`inline-flex items-center gap-2 px-3 py-1 rounded-lg border transition-colors ${isDark
                                        ? 'border-blue-600 text-blue-400 hover:bg-blue-600/10'
                                        : 'border-blue-600 text-blue-600 hover:bg-blue-50'
                                        }`}
                                >
                                    <FileOutlined />
                                    <LinkOutlined />
                                    View File
                                </a>
                            ) : (
                                <span className={isDark ? 'text-gray-400' : 'text-gray-500'}>N/A</span>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Status Information */}
            <div className={`p-6 rounded-lg border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
                <div className="flex items-center gap-2 mb-4">
                    <CheckCircleOutlined className={isDark ? 'text-purple-400' : 'text-purple-600'} />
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

            {/* Knowledge Base Chunks */}
            <div className={`p-6 rounded-lg border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
                <div className="flex items-center gap-2 mb-4">
                    <DatabaseOutlined className={isDark ? 'text-blue-400' : 'text-blue-600'} />
                    <span className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>Knowledge Base Chunks</span>
                </div>
                <div className={`p-4 rounded-lg ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`}>
                    <div className="flex items-center gap-3">
                        <div className={`p-3 rounded-full ${isDark ? 'bg-blue-900' : 'bg-blue-100'}`}>
                            <DatabaseOutlined className={`text-xl ${isDark ? 'text-blue-400' : 'text-blue-600'}`} />
                        </div>
                        <div>
                            <div className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                                {document.chunks?.length || 0}
                            </div>
                            <div className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                                Total Chunks
                            </div>
                        </div>
                    </div>
                    {document.chunks && document.chunks.length > 0 && (
                        <div className="mt-3">
                            <div className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                                This document has been processed into {document.chunks.length} searchable chunks for the knowledge base.
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Processing Information */}
            <div className={`p-6 rounded-lg border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
                <div className="flex items-center gap-2 mb-4">
                    <CalendarOutlined className={isDark ? 'text-indigo-400' : 'text-indigo-600'} />
                    <span className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>Processing Information</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className={`block text-sm font-medium mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                            Uploaded At
                        </label>
                        <div className={`p-3 rounded border ${isDark ? 'bg-gray-900 border-gray-600 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'}`}>
                            {document.uploadedAt ? formatDateLocal(document.uploadedAt, "YYYY-MM-DD HH:mm:ss") : 'N/A'}
                        </div>
                    </div>
                    <div>
                        <label className={`block text-sm font-medium mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                            Processed At
                        </label>
                        <div className={`p-3 rounded border ${isDark ? 'bg-gray-900 border-gray-600 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'}`}>
                            {document.processedAt ? formatDateLocal(document.processedAt, "YYYY-MM-DD HH:mm:ss") : 'Not processed yet'}
                        </div>
                    </div>
                    <div>
                        <label className={`block text-sm font-medium mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                            Created At
                        </label>
                        <div className={`p-3 rounded border ${isDark ? 'bg-gray-900 border-gray-600 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'}`}>
                            {document.createdAt ? formatDateLocal(document.createdAt, "YYYY-MM-DD HH:mm:ss") : 'N/A'}
                        </div>
                    </div>
                    <div>
                        <label className={`block text-sm font-medium mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                            Updated At
                        </label>
                        <div className={`p-3 rounded border ${isDark ? 'bg-gray-900 border-gray-600 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'}`}>
                            {document.updatedAt ? formatDateLocal(document.updatedAt, "YYYY-MM-DD HH:mm:ss") : 'N/A'}
                        </div>
                    </div>
                </div>
            </div>

            {/* Status Summary */}
            <div className={`p-6 rounded-lg border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
                <div className="flex items-center gap-2 mb-4">
                    <GlobalOutlined className={isDark ? 'text-orange-400' : 'text-orange-600'} />
                    <span className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>Status Summary</span>
                </div>
                <div className={`p-4 rounded-lg ${isDocumentReady(document.status, document.embeddingStatus)
                    ? (isDark ? 'bg-green-900/20 border border-green-700' : 'bg-green-50 border border-green-200')
                    : (isDark ? 'bg-yellow-900/20 border border-yellow-700' : 'bg-yellow-50 border border-yellow-200')
                    }`}>
                    {isDocumentReady(document.status, document.embeddingStatus) ? (
                        <div className="flex items-center gap-3">
                            <CheckCircleOutlined className={`text-xl ${isDark ? 'text-green-400' : 'text-green-600'}`} />
                            <div>
                                <div className={`font-semibold ${isDark ? 'text-green-400' : 'text-green-600'}`}>
                                    Document is ready
                                </div>
                                <div className={`text-sm ${isDark ? 'text-green-300' : 'text-green-700'}`}>
                                    Available for search and knowledge base queries
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="flex items-center gap-3">
                            <ClockCircleOutlined className={`text-xl ${isDark ? 'text-yellow-400' : 'text-yellow-600'}`} />
                            <div>
                                <div className={`font-semibold ${isDark ? 'text-yellow-400' : 'text-yellow-600'}`}>
                                    Document is processing
                                </div>
                                <div className={`text-sm ${isDark ? 'text-yellow-300' : 'text-yellow-700'}`}>
                                    Still being processed for knowledge base integration
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
