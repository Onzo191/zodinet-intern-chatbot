import { ColorModeContext } from "@/contexts/color-mode";
import { MessageResponse } from "@/hooks/socket/use-chat-socket";
import { useContext, useEffect, useMemo, useRef } from "react";
import { Message } from "./Message";

const MESSAGE_LIMIT = 50;
const SCROLL_BEHAVIOR: ScrollBehavior = "smooth";

interface ChatMessagesProps {
    messages: MessageResponse[];
    currentUserId?: string;
    isLoading: boolean;
}

export const ChatMessages = ({
    messages,
    currentUserId,
    isLoading,
}: ChatMessagesProps) => {
    const { mode } = useContext(ColorModeContext);
    const isDark = mode === 'dark';
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: SCROLL_BEHAVIOR });
    }, [messages]);

    const recentMessages = useMemo(
        () => messages.slice(-MESSAGE_LIMIT),
        [messages]
    );

    if (isLoading) {
        return (
            <div className={`h-full flex items-center justify-center rounded-xl ${isDark ? 'bg-gray-800' : 'bg-white'
                }`}>
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
            </div>
        );
    }

    const displayMessages = recentMessages;

    return (
        <div className={`h-full rounded-xl border overflow-hidden ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
            }`}>
            {/* Conversation Header */}
            <div className={`px-4 py-3 border-b flex items-center gap-3 ${isDark ? 'border-gray-700 bg-gray-750' : 'border-gray-200 bg-gray-50'
                }`}>
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                <span className={`text-sm font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>
                    Conversation
                </span>
                <div className="ml-auto">
                    <button className={`p-1 rounded hover:bg-gray-200 ${isDark ? 'hover:bg-gray-600' : ''}`}>
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
                        </svg>
                    </button>
                </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 h-[calc(100%-60px)]">
                {displayMessages.length === 0 ? (
                    <div className={`text-center py-8 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                        <div className="text-lg font-medium mb-2">No messages yet</div>
                        <div className="text-sm">Start the conversation!</div>
                    </div>
                ) : (
                    displayMessages.map((msg: any) => (
                        <Message
                            key={msg.id}
                            message={msg}
                            isCurrentUser={msg.senderId === currentUserId}
                        />
                    ))
                )}
                <div ref={messagesEndRef} />
            </div>
        </div>
    );
};
