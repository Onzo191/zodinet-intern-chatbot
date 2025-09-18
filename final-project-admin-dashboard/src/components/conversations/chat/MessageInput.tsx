import { ColorModeContext } from "@/contexts/color-mode";
import { SendOutlined } from "@ant-design/icons";
import { useContext } from "react";

interface MessageInputProps {
    input: string;
    setInput: (value: string) => void;
    onSubmit: (e: React.FormEvent) => void;
    disabled: boolean;
}

export const MessageInput = ({
    input,
    setInput,
    onSubmit,
    disabled,
}: MessageInputProps) => {
    const { mode } = useContext(ColorModeContext);
    const isDark = mode === 'dark';

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            onSubmit(e as any);
        }
    };

    return (
        <form onSubmit={onSubmit} className="flex gap-3">
            <div className="flex-1 relative">
                <input
                    type="text"
                    placeholder="Type your message..."
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyPress={handleKeyPress}
                    disabled={disabled}
                    className={`w-full px-4 py-3 pr-12 rounded-full border focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors ${isDark
                        ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400'
                        : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                        } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
                />
            </div>

            <button
                type="submit"
                disabled={disabled || !input.trim()}
                className={`px-6 py-3 bg-blue-600 text-white rounded-full hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors flex items-center gap-2 font-medium ${disabled || !input.trim() ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
                    }`}
            >
                <SendOutlined />
            </button>
        </form>
    );
};
