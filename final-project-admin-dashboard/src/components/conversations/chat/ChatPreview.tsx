"use client";

import { SOCKET_EVENTS } from "@/constants/socket-events";
import { MessageResponse, useChatSocket } from "@/hooks/socket/use-chat-socket";
import { useSocket } from "@/hooks/socket/use-socket";
import { useChatStore } from "@/store/chat.store";
import { Alert, Badge, Card, Typography } from "antd";
import { useSession } from "next-auth/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { MessageList } from "../MessageList";
import { ChatInput } from "./ChatInput";
import { ChatHeader } from "./ChatHeader";

const { Text } = Typography;

interface ChatPreviewProps {
    siteId?: string;
    onFilePreview?: (file: File) => void;
}

export function ChatPreview({
    siteId,
    onFilePreview,
}: ChatPreviewProps) {
    const [inputValue, setInputValue] = useState("");
    const [isTyping, setIsTyping] = useState(false);
    const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
    const [clearFiles, setClearFiles] = useState(false);

    // Sử dụng siteId để tạo conversation với site cụ thể
    const conversationId = siteId || `preview-site-${Date.now()}`;

    const messagesEndRef = useRef<HTMLDivElement>(null);
    const { data: session } = useSession();

    const {
        messages,
        typingUsers,
        addMessage,
        setTypingUsers,
        setCurrentRoom,
    } = useChatStore();

    const { isConnected, subscribe, emit } = useSocket();

    const currentMessages = messages[conversationId] || [];
    const currentTypingUsers = typingUsers[conversationId] || [];

    // Memoize onMessage callback để tránh infinite re-renders
    const handleSocketMessage = useCallback((msg: MessageResponse) => {
        console.log("🤖 ChatPreview received message:", msg);
        const newMessage = {
            id: msg.id,
            content: msg.content,
            senderId: msg.senderId,
            senderName: msg.senderType === "AGENT" ? "Agent" : msg.senderType === "BOT" ? "AI Assistant" : "Visitor",
            conversationId: msg.conversationId,
            timestamp: new Date(),
            type: "text",
            senderType: msg.senderType,
        };
        addMessage(conversationId, newMessage);
    }, [conversationId, addMessage]);

    // Socket integration với senderType = VISITOR để test bot behavior
    const { handleJoinRoom, handleSendMessage: socketSendMessage } = useChatSocket({
        conversationId: conversationId,
        currentUser: session?.user || { id: "visitor", name: "Visitor" },
        onMessage: handleSocketMessage,
        senderType: "VISITOR", // Quan trọng: dùng VISITOR để test bot
    });

    // Set current room
    useEffect(() => {
        setCurrentRoom(conversationId);
    }, [conversationId, setCurrentRoom]);

    // Handle socket connection và join room
    useEffect(() => {
        if (isConnected) {
            console.log("🔗 ChatPreview connecting to room:", conversationId, "for site:", siteId);
            handleJoinRoom();
        }

        return () => {
            if (isConnected) {
                console.log("👋 ChatPreview leaving room:", conversationId);
                emit(SOCKET_EVENTS.CONVERSATION.LEAVE, conversationId);
            }
        };
    }, [conversationId, isConnected, handleJoinRoom, emit, siteId]);

    // Handle typing events
    useEffect(() => {
        const unsubscribeTypingStart = subscribe(
            SOCKET_EVENTS.TYPING.START,
            (data: any) => {
                if (data.conversationId === conversationId) {
                    const currentUsers = typingUsers[conversationId] || [];
                    if (!currentUsers.includes(data.userId)) {
                        setTypingUsers(conversationId, [...currentUsers, data.userId]);
                    }
                }
            }
        );

        const unsubscribeTypingStop = subscribe(
            SOCKET_EVENTS.TYPING.STOP,
            (data: any) => {
                if (data.conversationId === conversationId) {
                    const currentUsers = typingUsers[conversationId] || [];
                    setTypingUsers(conversationId, currentUsers.filter(id => id !== data.userId));
                }
            }
        );

        return () => {
            unsubscribeTypingStart();
            unsubscribeTypingStop();
        };
    }, [conversationId, subscribe, typingUsers, setTypingUsers]);

    // Auto-scroll when messages update
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [currentMessages]);

    // Add initial greeting
    useEffect(() => {
        if (currentMessages.length === 0) {
            const initialMessage: any = {
                id: `initial-${conversationId}-${Date.now()}`,
                content: `👋 Hello! I'm testing the chatbot for ${siteId ? `site: ${siteId}` : 'this preview'}. Messages will be sent as VISITOR to test bot behavior.`,
                senderId: "system",
                senderName: "System",
                conversationId: conversationId,
                timestamp: new Date(),
                type: "text",
                senderType: "SYSTEM",
            };
            addMessage(conversationId, initialMessage);
        }
    }, [conversationId, currentMessages.length, addMessage, siteId]);

    // Handle sending message
    const handleSendMessage = () => {
        if (!inputValue.trim() && selectedFiles.length === 0) return;

        if (inputValue.trim()) {
            console.log("📤 Sending message as VISITOR:", inputValue, "to room:", conversationId);

            // Send through socket
            socketSendMessage(inputValue);

            // Add to local store for immediate UI feedback
            const newMessage: any = {
                id: `msg-${Date.now()}`,
                content: inputValue,
                senderId: session?.user?.id || "visitor",
                senderName: session?.user?.name || "Visitor",
                conversationId: conversationId,
                timestamp: new Date(),
                type: "text",
                senderType: "VISITOR",
            };
            addMessage(conversationId, newMessage);
        }

        // Handle files
        selectedFiles.forEach((file, index) => {
            const fileMessage: any = {
                id: `file-${Date.now()}-${index}`,
                content: `📎 ${file.name} (${formatFileSize(file.size)})`,
                senderId: session?.user?.id || "visitor",
                senderName: session?.user?.name || "Visitor",
                conversationId: conversationId,
                timestamp: new Date(),
                type: "file",
                senderType: "VISITOR",
            };
            addMessage(conversationId, fileMessage);
        });

        // Reset input
        setInputValue("");
        setSelectedFiles([]);
        setClearFiles(true);
        setTimeout(() => setClearFiles(false), 100);
    };

    // Handle typing
    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setInputValue(e.target.value);

        if (!isTyping && e.target.value) {
            setIsTyping(true);
            emit(SOCKET_EVENTS.TYPING.START, {
                userId: session?.user?.id || "visitor",
                conversationId: conversationId,
                isTyping: true,
            });
        } else if (isTyping && !e.target.value) {
            setIsTyping(false);
            emit(SOCKET_EVENTS.TYPING.STOP, {
                userId: session?.user?.id || "visitor",
                conversationId: conversationId,
                isTyping: false,
            });
        }
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === "Enter") {
            handleSendMessage();
        }
    };

    const handleFileSelect = (files: File[]) => {
        setSelectedFiles(prev => [...prev, ...files]);
    };

    const formatFileSize = (bytes: number) => {
        if (bytes === 0) return "0 Bytes";
        const k = 1024;
        const sizes = ["Bytes", "KB", "MB", "GB"];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
    };

    return (
        <div>
            <Alert
                message="Bot Testing Mode"
                description={
                    <div>
                        Testing chatbot behavior for {siteId ? `Site ID: ${siteId}` : 'preview mode'}.
                        <div style={{ marginTop: "8px" }}>
                            <Badge
                                status={isConnected ? "success" : "error"}
                                text={isConnected ? "Connected" : "Disconnected"}
                            />
                            <Text style={{ marginLeft: "16px", fontSize: "12px", color: "#666" }}>
                                Room: {conversationId}
                            </Text>
                            <Text style={{ marginLeft: "16px", fontSize: "12px", color: "#666" }}>
                                Mode: VISITOR
                            </Text>
                        </div>
                    </div>
                }
                type="info"
                style={{ marginBottom: "16px" }}
            />

            <Card
                style={{
                    maxWidth: "400px",
                    margin: "0 auto",
                    borderRadius: "24px",
                    overflow: "hidden",
                    border: "1px solid rgba(255, 255, 255, 0.3)",
                    background: "rgba(255, 255, 255, 0.1)",
                    backdropFilter: "blur(30px)",
                    boxShadow:
                        "0 25px 50px rgba(0, 0, 0, 0.15), inset 0 1px 0 rgba(255, 255, 255, 0.4)",
                    position: "relative",
                }}
                styles={{ body: { padding: "0" } }}
            >
                <div
                    style={{
                        height: "480px",
                        background:
                            "linear-gradient(135deg, #ff9a9e 0%, #fecfef 25%, #fecfef 50%, #c3f0ca 75%, #a8e6cf 100%)",
                        display: "flex",
                        flexDirection: "column",
                        position: "relative",
                        overflow: "hidden",
                    }}
                >
                    <ChatHeader
                        isConnected={isConnected}
                        previewMode={true}
                        previewTitle={`Bot Test Chat - ${siteId ? `Site: ${siteId}` : 'Preview'}`}
                    />
                    <MessageList
                        messages={currentMessages}
                        typingUsers={currentTypingUsers}
                        messagesEndRef={messagesEndRef}
                        session={session}
                    />
                    <ChatInput
                        inputValue={inputValue}
                        onInputChange={handleInputChange}
                        onKeyPress={handleKeyPress}
                        onSendMessage={handleSendMessage}
                        onFileSelect={handleFileSelect}
                        onFilePreview={onFilePreview}
                        clearFiles={clearFiles}
                    />
                </div>
            </Card>

            <style jsx>{`
        @keyframes pulse {
          0%,
          100% {
            opacity: 1;
          }
          50% {
            opacity: 0.5;
          }
        }

        @keyframes typing {
          0%,
          60%,
          100% {
            transform: translateY(0);
          }
          30% {
            transform: translateY(-10px);
          }
        }

        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes hologramShift {
          0% {
            background-position: 0% 50%;
          }
          50% {
            background-position: 100% 50%;
          }
          100% {
            background-position: 0% 50%;
          }
        }
      `}</style>
        </div>
    );
}
