import { ColorModeContext } from "@/contexts/color-mode";
import { MessageResponse } from "@/hooks/socket/use-chat-socket";
import { formatDateLocal } from "@/lib/formatDate";
import api from "@/services/chatbot-behavior/api";
import { useContext, useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import rehypeRaw from "rehype-raw";
import remarkGfm from "remark-gfm";

interface MessageProps {
  message: MessageResponse;
  isCurrentUser: boolean;
}

const formatTimestamp = (timestamp?: string) => {
  if (!timestamp) return "";
  return formatDateLocal(timestamp, "HH:mm");
};

async function getPresignedURL(key: string): Promise<string | null> {
  try {
    const response = await api.get('/s3/preview', {
      params: { key },
    });
    if (response.data?.url) {
      return response.data?.url;
    }
    return null;
  } catch (error) {
    console.error('Failed to get presigned URL:', error);
    return null;
  }
}

async function replaceImageKeysWithPresignedUrls(content: string): Promise<string> {
  const regex = /\{\{imageKey:(.+?)\}\}/g;
  let match;
  let result = content;
  while ((match = regex.exec(content)) !== null) {
    const imageKey = match[1];
    const presignedUrl = await getPresignedURL(imageKey);
    if (presignedUrl) {
      result = result.replace(match[0], `![Product Image](${presignedUrl})`);
    }
  }
  return result;
}

export const Message = ({ message, isCurrentUser }: MessageProps) => {
  const { mode } = useContext(ColorModeContext);
  const isDark = mode === "dark";

  const [hydratedContent, setHydratedContent] = useState(message.content);
  const [imageUrl, setImageUrl] = useState<string | null>(null);

  // Hydrate images in content
  useEffect(() => {
    async function hydrateImages() {
      const replaced = await replaceImageKeysWithPresignedUrls(message.content);
      setHydratedContent(replaced);
    }
    hydrateImages();
  }, [message.content]);

  // Handle metadata image
  useEffect(() => {
    async function fetchImageUrl() {
      if (message.metadata?.image?.key) {
        const url = await getPresignedURL(message.metadata.image.key);
        setImageUrl(url);
      } else {
        setImageUrl(null);
      }
    }
    fetchImageUrl();
  }, [message.metadata?.image?.key]);

  // Determine sender type
  const senderType = message.senderType?.toLowerCase() || "";
  const isBot = senderType.includes("bot");
  const isVisitor =
    senderType.includes("visitor") || message.senderId === "visitor";
  const isAgent = senderType.includes("agent") || isCurrentUser;

  // Get sender display info
  const getSenderInfo = () => {
    if (isBot) {
      return { label: "Bot", color: "bg-green-500", initial: "B" };
    } else if (isVisitor) {
      return { label: "Visitor", color: "bg-gray-400", initial: "V" };
    } else if (isAgent) {
      return { label: "Agent", color: "bg-blue-500", initial: "A" };
    }
    return { label: "Unknown", color: "bg-gray-500", initial: "?" };
  };

  const senderInfo = getSenderInfo();
  const isRightAligned = isAgent || isCurrentUser;

  return (
    <div
      className={`flex ${isRightAligned ? "justify-end" : "justify-start"
        } mb-3`}
    >
      <div className={`max-w-[70%] ${isRightAligned ? "order-2" : "order-1"}`}>
        {/* Sender info */}
        <div
          className={`flex items-center gap-2 mb-1 ${isRightAligned ? "justify-end" : "justify-start"
            }`}
        >
          {!isRightAligned && (
            <div
              className={`w-6 h-6 ${senderInfo.color} rounded-full flex items-center justify-center text-white text-xs font-medium`}
            >
              {senderInfo.initial}
            </div>
          )}
          <span
            className={`text-xs font-medium ${isDark ? "text-gray-400" : "text-gray-600"
              }`}
          >
            {senderInfo.label}
          </span>
        </div>

        {/* Message bubble */}
        <div
          className={`px-4 py-2 rounded-2xl shadow-sm break-words ${isBot
            ? "bg-green-500 text-white rounded-bl-md rounded-tr-2xl"
            : isAgent || isCurrentUser
              ? "bg-blue-500 text-white rounded-br-md rounded-tl-2xl"
              : isDark
                ? "bg-gray-700 text-white rounded-bl-md rounded-tr-2xl"
                : "bg-gray-200 text-gray-900 rounded-bl-md rounded-tr-2xl"
            }`}
        >
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            rehypePlugins={[rehypeRaw as any]}
            components={{
              img: ({ node, ...props }) => (
                <img {...props} className="rounded-lg max-w-full h-auto my-2" />
              ),
              a: ({ node, ...props }) => (
                <a
                  {...props}
                  className="underline text-blue-200 hover:text-blue-300"
                  target="_blank"
                  rel="noopener noreferrer"
                />
              ),
              h3: ({ node, ...props }) => (
                <h3 {...props} className="font-semibold text-lg mt-2 mb-1" />
              ),
              li: ({ node, ...props }) => (
                <li {...props} className="ml-4 list-disc" />
              ),
            }}
          >
            {hydratedContent}
          </ReactMarkdown>
          {/* Display metadata image if exists */}
          {message.metadata?.image?.key &&
            (imageUrl ? (
              <img
                className="rounded-lg max-w-full h-auto my-2 cursor-pointer"
                src={imageUrl}
                alt={message.metadata?.image?.filename || 'Uploaded image'}
                title="Click to view full size"
                onClick={() => window.open(imageUrl, '_blank')}
                loading="lazy"
              />
            ) : (
              <div className="bg-gray-200 rounded-lg p-4 my-2 text-center text-gray-500">
                <span>Loading image...</span>
              </div>
            ))}
        </div>

        {/* Timestamp and Token Usage */}
        <div
          className={`text-[12px] mt-1 flex ${isRightAligned ? "justify-end" : "justify-start"
            } gap-2 ${isDark ? "text-gray-500" : "text-gray-500"}`}
        >
          <span>{formatTimestamp(message.createdAt || message.timestamp)}</span>
          {isBot && message.metadata?.totalTokenUsage && (
            <>
              <span>•</span>
              <span className="text-gray-500">
                {message.metadata.totalTokenUsage} tokens used
              </span>
              <span>•</span>
              <span>Estimate cost: {((message.metadata?.totalTokenUsage || 0) * 0.45 / 1000000).toFixed(5)} USD</span>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
