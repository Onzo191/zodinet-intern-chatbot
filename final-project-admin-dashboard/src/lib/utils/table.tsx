import { Tooltip, Typography } from "antd";
import { CSSProperties } from "react";

const { Text } = Typography;

// Commos for table cells with text overflow
export const getTextOverflowStyle = (maxWidth?: string): CSSProperties => ({
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    display: 'block',
    minWidth: 0,
    maxWidth: maxWidth || '100%'
});

// Common styles for table cell containers
export const getCellContainerStyle = (): CSSProperties => ({
    minWidth: 0,
    display: 'flex',
    flexDirection: 'column'
});

// Common styles for flex containers with icons
export const getFlexContainerStyle = (): CSSProperties => ({
    display: 'flex',
    alignItems: 'center',
    minWidth: 0
});

// Common styles for icons that shouldn't shrink
export const getIconStyle = (color?: string): CSSProperties => ({
    marginRight: '8px',
    flexShrink: 0,
    color: color || '#1890ff'
});

// Reusable component for truncated text with tooltip
interface TruncatedTextProps {
    text: string;
    maxWidth?: string;
    strong?: boolean;
    type?: "secondary" | "success" | "warning" | "danger";
    fontSize?: string;
    title?: string;
}

export function TruncatedText({
    text,
    maxWidth,
    strong,
    type,
    fontSize = '14px',
    title
}: TruncatedTextProps) {
    return (
        <Tooltip title={title || text} placement="topLeft">
            <Text
                strong={strong}
                type={type}
                style={{
                    ...getTextOverflowStyle(maxWidth),
                    fontSize
                }}
            >
                {text}
            </Text>
        </Tooltip>
    );
}

// Reusable component for site info display
interface SiteInfoProps {
    name: string;
    url: string;
    maxWidth?: string;
}

export function SiteInfo({ name, url, maxWidth = "150px" }: SiteInfoProps) {
    return (
        <div style={getCellContainerStyle()}>
            <TruncatedText
                text={name}
                strong
                maxWidth={maxWidth}
            />
            <TruncatedText
                text={url}
                type="secondary"
                fontSize="12px"
                maxWidth={maxWidth}
            />
        </div>
    );
}

// Reusable component for user info display
interface UserInfoProps {
    name: string;
    email: string;
    avatar?: React.ReactNode;
    maxWidth?: string;
}

export function UserInfo({ name, email, avatar, maxWidth = "150px" }: UserInfoProps) {
    return (
        <div style={getFlexContainerStyle()}>
            {avatar && <div style={{ marginRight: '8px', flexShrink: 0 }}>{avatar}</div>}
            <div style={getCellContainerStyle()}>
                <TruncatedText
                    text={name}
                    strong
                    maxWidth={maxWidth}
                />
                <TruncatedText
                    text={email}
                    type="secondary"
                    fontSize="12px"
                    maxWidth={maxWidth}
                />
            </div>
        </div>
    );
}

// Reusable component for document info display
interface DocumentInfoProps {
    title: string;
    type: string;
    chunks?: number;
    icon?: React.ReactNode;
    maxWidth?: string;
}

export function DocumentInfo({ title, type, chunks, icon, maxWidth = "200px" }: DocumentInfoProps) {
    return (
        <div style={getCellContainerStyle()}>
            <div style={getFlexContainerStyle()}>
                {icon && <div style={getIconStyle()}>{icon}</div>}
                <TruncatedText
                    text={title}
                    strong
                    maxWidth={maxWidth}
                />
            </div>
            <Text type="secondary" style={{ fontSize: '12px' }}>
                {type.toUpperCase()}{chunks !== undefined && ` • ${chunks} chunks`}
            </Text>
        </div>
    );
}

// Reusable component for content preview with line clamp
interface ContentPreviewProps {
    content: string;
    maxLines?: number;
    maxWidth?: string;
    title?: string;
}

export function ContentPreview({
    content,
    maxLines = 3,
    maxWidth = "300px",
    title
}: ContentPreviewProps) {
    return (
        <div style={{ minWidth: 0, maxWidth }}>
            <Tooltip title={title || content} placement="topLeft">
                <Text
                    style={{
                        fontSize: '12px',
                        color: '#666',
                        display: '-webkit-box',
                        WebkitLineClamp: maxLines,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                        lineHeight: '1.4',
                        wordBreak: 'break-word'
                    }}
                >
                    {content}
                </Text>
            </Tooltip>
        </div>
    );
}

// Utility function to prevent event bubbling for table actions
export const stopPropagation = (e?: React.MouseEvent) => {
    e?.stopPropagation();
};
