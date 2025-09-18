import { formatDateLocal } from "@/lib/formatDate";
import { MessageListProps } from "../../types";

export function MessageList({ messages, typingUsers, messagesEndRef, session }: MessageListProps) {
    return (
        <div style={{
            flex: 1,
            overflowY: 'auto',
            padding: '24px',
            background: 'transparent'
        }}>
            {messages.map((message) => {
                const isCurrentUser = message.senderId === session?.user?.id || message.senderId === 'user';
                return (
                    <div
                        key={message.id}
                        style={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: isCurrentUser ? 'flex-end' : 'flex-start',
                            marginBottom: '16px'
                        }}
                    >
                        {/* Sender Name */}
                        <div style={{
                            fontSize: '12px',
                            color: isCurrentUser ? '#007bff' : '#28a745',
                            marginBottom: '4px',
                            paddingLeft: isCurrentUser ? '0' : '4px',
                            paddingRight: isCurrentUser ? '4px' : '0',
                            fontWeight: '700',
                            textShadow: '0 1px 2px rgba(0, 0, 0, 0.1)',
                            textTransform: 'uppercase',
                            letterSpacing: '0.5px'
                        }}>
                            {message.senderName}
                        </div>

                        {/* Message Bubble */}
                        <div style={{
                            background: isCurrentUser
                                ? 'rgba(255, 255, 255, 0.95)'
                                : 'rgba(255, 255, 255, 0.92)',
                            color: isCurrentUser ? '#1a1a1a' : '#2d2d2d',
                            padding: '14px 18px',
                            borderRadius: isCurrentUser ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                            maxWidth: '75%',
                            wordBreak: 'break-word',
                            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.25)',
                            backdropFilter: 'blur(20px)',
                            border: '1px solid rgba(255, 255, 255, 0.6)',
                            position: 'relative'
                        }}>
                            <div style={{
                                lineHeight: '1.5',
                                fontSize: '15px',
                                fontWeight: '500'
                            }}>{message.content}</div>
                            <div style={{
                                fontSize: '11px',
                                opacity: 0.7,
                                marginTop: '8px',
                                textAlign: 'right',
                                fontWeight: '500'
                            }}>
                                {formatDateLocal(message.timestamp, "DD-MM HH:mm")}
                            </div>
                        </div>
                    </div>
                );
            })}

            {/* Typing Indicator */}
            {typingUsers.length > 0 && (
                <div style={{
                    display: 'flex',
                    justifyContent: 'flex-start',
                    marginBottom: '12px'
                }}>
                    <div style={{
                        background: 'rgba(255,255,255,0.92)',
                        padding: '12px 18px',
                        borderRadius: '20px 20px 20px 6px',
                        fontSize: '13px',
                        fontStyle: 'italic',
                        color: '#2d2d2d',
                        fontWeight: '500',
                        boxShadow: '0 4px 15px rgba(0,0,0,0.2)',
                        backdropFilter: 'blur(10px)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        border: '1px solid rgba(255,255,255,0.6)'
                    }}>
                        <div style={{
                            display: 'flex',
                            gap: '2px'
                        }}>
                            <div style={{
                                width: '4px',
                                height: '4px',
                                borderRadius: '50%',
                                backgroundColor: '#999',
                                animation: 'typing 1.4s infinite ease-in-out'
                            }}></div>
                            <div style={{
                                width: '4px',
                                height: '4px',
                                borderRadius: '50%',
                                backgroundColor: '#999',
                                animation: 'typing 1.4s infinite ease-in-out 0.2s'
                            }}></div>
                            <div style={{
                                width: '4px',
                                height: '4px',
                                borderRadius: '50%',
                                backgroundColor: '#999',
                                animation: 'typing 1.4s infinite ease-in-out 0.4s'
                            }}></div>
                        </div>
                        Đang nhập...
                    </div>
                </div>
            )}

            <div ref={messagesEndRef} />
        </div>
    );
}
