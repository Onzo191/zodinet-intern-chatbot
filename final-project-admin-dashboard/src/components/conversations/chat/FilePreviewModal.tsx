"use client";

import { CloseOutlined } from "@ant-design/icons";
import { useEffect, useState } from "react";

// Component to preview text files
function FileTextPreview({ file }: { file: File }) {
    const [content, setContent] = useState<string>('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const reader = new FileReader();
        reader.onload = (e) => {
            setContent(e.target?.result as string || '');
            setLoading(false);
        };
        reader.onerror = () => {
            setContent('Unable to read file content');
            setLoading(false);
        };
        reader.readAsText(file);
    }, [file]);

    if (loading) {
        return <div style={{ padding: '20px' }}>Loading...</div>;
    }

    return (
        <div style={{
            textAlign: 'left',
            backgroundColor: '#f5f5f5',
            padding: '16px',
            borderRadius: '8px',
            maxHeight: '400px',
            overflow: 'auto',
            fontFamily: 'monospace',
            fontSize: '14px',
            lineHeight: '1.5',
            whiteSpace: 'pre-wrap'
        }}>
            {content}
        </div>
    );
}

interface FilePreviewModalProps {
    file: File | null;
    onClose: () => void;
}

export function FilePreviewModal({ file, onClose }: FilePreviewModalProps) {
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
        return () => setMounted(false);
    }, []);

    if (!file || !mounted) return null;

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

    const isImageFile = (file: File) => {
        return file.type.startsWith('image/');
    };

    const isTextFile = (file: File) => {
        return file.type.startsWith('text/') ||
            file.name.endsWith('.txt') ||
            file.name.endsWith('.md') ||
            file.name.endsWith('.json') ||
            file.name.endsWith('.csv') ||
            file.name.endsWith('.xml') ||
            file.name.endsWith('.html') ||
            file.name.endsWith('.css') ||
            file.name.endsWith('.js') ||
            file.name.endsWith('.ts') ||
            file.name.endsWith('.jsx') ||
            file.name.endsWith('.tsx');
    };

    const isPDFFile = (file: File) => {
        return file.type === 'application/pdf' || file.name.endsWith('.pdf');
    };

    const isVideoFile = (file: File) => {
        return file.type.startsWith('video/');
    };

    const isAudioFile = (file: File) => {
        return file.type.startsWith('audio/');
    };

    const isOfficeFile = (file: File) => {
        const officeTypes = [
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // docx
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // xlsx
            'application/vnd.openxmlformats-officedocument.presentationml.presentation', // pptx
            'application/msword', // doc
            'application/vnd.ms-excel', // xls
            'application/vnd.ms-powerpoint' // ppt
        ];
        return officeTypes.includes(file.type) ||
            file.name.endsWith('.doc') ||
            file.name.endsWith('.docx') ||
            file.name.endsWith('.xls') ||
            file.name.endsWith('.xlsx') ||
            file.name.endsWith('.ppt') ||
            file.name.endsWith('.pptx');
    };

    const modalContent = (
        <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.85)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            backdropFilter: 'blur(15px)',
            padding: '20px'
        }} onClick={onClose}>
            <div style={{
                width: '95vw',
                height: '95vh',
                maxWidth: '1200px',
                maxHeight: '900px',
                backgroundColor: 'white',
                borderRadius: '16px',
                padding: '24px',
                position: 'relative',
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                boxShadow: '0 25px 50px rgba(0, 0, 0, 0.25)'
            }} onClick={(e) => e.stopPropagation()}>
                {/* Close Button */}
                <button
                    onClick={onClose}
                    style={{
                        position: 'absolute',
                        top: '10px',
                        right: '10px',
                        background: 'rgba(0, 0, 0, 0.1)',
                        border: 'none',
                        borderRadius: '50%',
                        width: '32px',
                        height: '32px',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        transition: 'all 0.2s ease'
                    }}
                    onMouseEnter={(e) => {
                        e.currentTarget.style.background = 'rgba(0, 0, 0, 0.2)';
                    }}
                    onMouseLeave={(e) => {
                        e.currentTarget.style.background = 'rgba(0, 0, 0, 0.1)';
                    }}
                >
                    <CloseOutlined />
                </button>

                {/* File Info */}
                <div style={{
                    marginBottom: '20px',
                    paddingRight: '50px',
                    borderBottom: '1px solid #f0f0f0',
                    paddingBottom: '16px'
                }}>
                    <h3 style={{ margin: '0 0 8px 0', fontSize: '20px', fontWeight: '600' }}>
                        {file.name}
                    </h3>
                    <p style={{ margin: 0, color: '#666', fontSize: '14px' }}>
                        {formatFileSize(file.size)} • {file.type || 'Unknown type'}
                    </p>
                </div>

                {/* Preview Content */}
                <div style={{
                    flex: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    overflow: 'auto'
                }}>
                    {isImageFile(file) ? (
                        <img
                            src={URL.createObjectURL(file)}
                            alt={file.name}
                            style={{
                                maxWidth: '100%',
                                maxHeight: '60vh',
                                objectFit: 'contain',
                                borderRadius: '8px',
                                boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)'
                            }}
                        />
                    ) : isTextFile(file) ? (
                        <FileTextPreview file={file} />
                    ) : isPDFFile(file) ? (
                        <iframe
                            src={URL.createObjectURL(file)}
                            style={{
                                width: '100%',
                                height: '100%',
                                border: 'none',
                                borderRadius: '8px',
                                minHeight: '600px'
                            }}
                            title={`Preview of ${file.name}`}
                        />
                    ) : isVideoFile(file) ? (
                        <video
                            controls
                            style={{
                                maxWidth: '100%',
                                maxHeight: '60vh',
                                borderRadius: '8px'
                            }}
                        >
                            <source src={URL.createObjectURL(file)} type={file.type} />
                            Your browser does not support this video.
                        </video>
                    ) : isAudioFile(file) ? (
                        <div style={{ padding: '40px', textAlign: 'center' }}>
                            <div style={{ fontSize: '48px', marginBottom: '20px' }}>🎵</div>
                            <audio
                                controls
                                style={{
                                    width: '100%',
                                    maxWidth: '400px'
                                }}
                            >
                                <source src={URL.createObjectURL(file)} type={file.type} />
                                Your browser does not support this audio.
                            </audio>
                        </div>
                    ) : isOfficeFile(file) ? (
                        <div style={{
                            padding: '40px',
                            textAlign: 'center',
                            color: '#666'
                        }}>
                            <div style={{ fontSize: '48px', marginBottom: '16px' }}>
                                {getFileIcon(file.name)}
                            </div>
                            <p style={{ fontSize: '16px', marginBottom: '8px' }}>
                                Office File ({file.name.split('.').pop()?.toUpperCase()})
                            </p>
                            <p style={{ fontSize: '14px', marginBottom: '16px' }}>
                                Use Office Online to view this file
                            </p>
                            <button
                                onClick={() => {
                                    const url = URL.createObjectURL(file);
                                    const officeUrl = `https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(url)}`;
                                    window.open(officeUrl, '_blank');
                                }}
                                style={{
                                    background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
                                    color: 'white',
                                    border: 'none',
                                    padding: '10px 20px',
                                    borderRadius: '8px',
                                    cursor: 'pointer',
                                    fontSize: '14px',
                                    fontWeight: '500'
                                }}
                            >
                                View with Office Online
                            </button>
                        </div>
                    ) : (
                        <div style={{
                            padding: '40px',
                            textAlign: 'center',
                            color: '#666'
                        }}>
                            <div style={{ fontSize: '48px', marginBottom: '16px' }}>
                                {getFileIcon(file.name)}
                            </div>
                            <p style={{ fontSize: '16px', marginBottom: '8px' }}>
                                Cannot preview this file type
                            </p>
                            <p style={{ fontSize: '14px' }}>
                                You can download it to view the content
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );

    return modalContent;
}
