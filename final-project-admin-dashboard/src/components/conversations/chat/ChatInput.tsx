"use client";

import { CloseOutlined, EyeOutlined, PaperClipOutlined } from "@ant-design/icons";
import { Button, Input, message } from "antd";
import { useEffect, useRef, useState } from "react";
import { ChatInputProps } from "../../../types";

export function ChatInput({
    inputValue,
    onInputChange,
    onKeyPress,
    onSendMessage,
    onFileSelect,
    onFilePreview,
    clearFiles
}: ChatInputProps) {
    const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
    const [isDragOver, setIsDragOver] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (clearFiles) {
            setSelectedFiles([]);
        }
    }, [clearFiles]);

    const handleFileSelect = (files: FileList | null) => {
        if (!files) return;

        const fileArray = Array.from(files);
        const validFiles = fileArray.filter(file => {
            const maxSize = 10 * 1024 * 1024; // 10MB
            if (file.size > maxSize) {
                message.error(`File ${file.name} is too large. Maximum size is 10MB.`);
                return false;
            }
            return true;
        });

        setSelectedFiles(prev => [...prev, ...validFiles]);
        onFileSelect?.(validFiles);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragOver(false);
        handleFileSelect(e.dataTransfer.files);
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragOver(true);
    };

    const handleDragLeave = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragOver(false);
    };

    const removeFile = (index: number) => {
        setSelectedFiles(prev => prev.filter((_, i) => i !== index));
    };

    const formatFileSize = (bytes: number) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    const getFileIcon = (fileName: string) => {
        const ext = fileName.split('.').pop()?.toLowerCase();
        switch (ext) {
            case 'pdf': return '📄';
            case 'doc':
            case 'docx': return '📝';
            case 'xls':
            case 'xlsx': return '📊';
            case 'ppt':
            case 'pptx': return '📋';
            case 'jpg':
            case 'jpeg':
            case 'png':
            case 'gif': return '🖼️';
            case 'mp4':
            case 'avi':
            case 'mov': return '🎥';
            case 'mp3':
            case 'wav': return '🎵';
            case 'zip':
            case 'rar': return '📦';
            default: return '📎';
        }
    };

    const handleFilePreview = (file: File) => {
        onFilePreview?.(file);
    };

    return (
        <div style={{
            padding: '16px 20px',
            background: 'rgba(255, 255, 255, 0.2)',
            backdropFilter: 'blur(20px)',
            borderTop: '1px solid rgba(255, 255, 255, 0.2)'
        }}>
            {/* File Preview */}
            {selectedFiles.length > 0 && (
                <div style={{
                    marginBottom: '12px',
                    padding: '12px',
                    background: 'rgba(255, 255, 255, 0.9)',
                    borderRadius: '12px',
                    border: '1px solid rgba(255, 255, 255, 0.6)',
                    backdropFilter: 'blur(20px)'
                }}>
                    <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '8px', fontWeight: '500' }}>
                        Selected files ({selectedFiles.length})
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        {selectedFiles.map((file, index) => (
                            <div key={index} style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                padding: '8px 10px',
                                background: 'rgba(255, 255, 255, 0.7)',
                                borderRadius: '8px',
                                border: '1px solid rgba(0, 0, 0, 0.05)'
                            }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1 }}>
                                    <span style={{ fontSize: '16px' }}>{getFileIcon(file.name)}</span>
                                    <div style={{ flex: 1, minWidth: 0 }}>
                                        <div style={{
                                            fontSize: '12px',
                                            fontWeight: '500',
                                            color: '#374151',
                                            overflow: 'hidden',
                                            textOverflow: 'ellipsis',
                                            whiteSpace: 'nowrap'
                                        }}>
                                            {file.name}
                                        </div>
                                        <div style={{ fontSize: '10px', color: '#6b7280' }}>
                                            {formatFileSize(file.size)}
                                        </div>
                                    </div>
                                </div>
                                <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                                    {/* Preview Button */}
                                    <button
                                        onClick={() => handleFilePreview(file)}
                                        title="Preview file"
                                        style={{
                                            background: 'rgba(59, 130, 246, 0.1)',
                                            border: '1px solid rgba(59, 130, 246, 0.2)',
                                            cursor: 'pointer',
                                            padding: '6px',
                                            borderRadius: '6px',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            color: '#3b82f6',
                                            transition: 'all 0.2s ease',
                                            minWidth: '28px',
                                            height: '28px'
                                        }}
                                        onMouseEnter={(e) => {
                                            e.currentTarget.style.background = 'rgba(59, 130, 246, 0.2)';
                                            e.currentTarget.style.transform = 'scale(1.05)';
                                        }}
                                        onMouseLeave={(e) => {
                                            e.currentTarget.style.background = 'rgba(59, 130, 246, 0.1)';
                                            e.currentTarget.style.transform = 'scale(1)';
                                        }}
                                    >
                                        <EyeOutlined style={{ fontSize: '14px' }} />
                                    </button>

                                    {/* Remove Button */}
                                    <button
                                        onClick={() => removeFile(index)}
                                        title="Remove file"
                                        style={{
                                            background: 'rgba(239, 68, 68, 0.1)',
                                            border: '1px solid rgba(239, 68, 68, 0.2)',
                                            cursor: 'pointer',
                                            padding: '6px',
                                            borderRadius: '6px',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            color: '#ef4444',
                                            transition: 'all 0.2s ease',
                                            minWidth: '28px',
                                            height: '28px'
                                        }}
                                        onMouseEnter={(e) => {
                                            e.currentTarget.style.background = 'rgba(239, 68, 68, 0.2)';
                                            e.currentTarget.style.transform = 'scale(1.05)';
                                        }}
                                        onMouseLeave={(e) => {
                                            e.currentTarget.style.background = 'rgba(239, 68, 68, 0.1)';
                                            e.currentTarget.style.transform = 'scale(1)';
                                        }}
                                    >
                                        <CloseOutlined style={{ fontSize: '14px' }} />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Input Area */}
            <div
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    padding: '8px 14px',
                    background: isDragOver ? 'rgba(99, 102, 241, 0.1)' : 'rgba(255, 255, 255, 0.8)',
                    borderRadius: '20px',
                    border: isDragOver ? '2px dashed #6366f1' : '1px solid rgba(255, 255, 255, 0.6)',
                    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)',
                    backdropFilter: 'blur(30px)',
                    transition: 'all 0.2s ease'
                }}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
            >
                {/* File Upload Button */}
                <button
                    onClick={() => fileInputRef.current?.click()}
                    style={{
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        padding: '6px',
                        borderRadius: '8px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#6b7280',
                        marginRight: '8px',
                        transition: 'all 0.2s ease'
                    }}
                    onMouseEnter={(e) => {
                        e.currentTarget.style.background = 'rgba(99, 102, 241, 0.1)';
                        e.currentTarget.style.color = '#6366f1';
                    }}
                    onMouseLeave={(e) => {
                        e.currentTarget.style.background = 'none';
                        e.currentTarget.style.color = '#6b7280';
                    }}
                >
                    <PaperClipOutlined style={{ fontSize: '18px' }} />
                </button>

                <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    style={{ display: 'none' }}
                    onChange={(e) => handleFileSelect(e.target.files)}
                    accept="image/*,video/*,audio/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.zip,.rar"
                />

                <Input
                    value={inputValue}
                    onChange={onInputChange}
                    onKeyDown={onKeyPress}
                    placeholder={isDragOver ? "Drop files here..." : "Type your message..."}
                    style={{
                        border: 'none',
                        boxShadow: 'none',
                        fontSize: '13px',
                        backgroundColor: 'transparent',
                        color: '#374151'
                    }}
                    suffix={
                        <Button
                            type="primary"
                            size="small"
                            onClick={onSendMessage}
                            disabled={!inputValue.trim() && selectedFiles.length === 0}
                            style={{
                                background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
                                border: 'none',
                                borderRadius: '16px',
                                height: '32px',
                                paddingLeft: '16px',
                                paddingRight: '16px',
                                fontWeight: '500',
                                fontSize: '13px',
                                color: 'white',
                                boxShadow: '0 4px 15px rgba(99, 102, 241, 0.3)',
                                transition: 'all 0.2s ease'
                            }}
                        >
                            Send
                        </Button>
                    }
                />
            </div>
        </div>
    );
}
