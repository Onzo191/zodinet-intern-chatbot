import { SOCKET_EVENTS } from "@/constants/socket-events";
import { mapMessageDtoToMessage } from "@/mappers/message.mapper";
import { useChatStore } from "@/store/chatbot-behavior/useChatStore";
import { ChatbotStreamingChunk } from "@/types/chatbot-behavior/chat.types";
import { MessageDto } from "@/types/chatbot-behavior/dto.types";
import { useEffect } from "react";

const useChatbotStatusSocket = (socket: any) => {
  const {
    setChatbotThinkingStatus,
    setChatbotStreamingStatus,
    addChunkToStreamingMessage,
    clearStreamingMessage,
    addMessage,
  } = useChatStore();

  useEffect(() => {
    // Thinking events
    const handleStartThinking = () => {
      setChatbotThinkingStatus(true);
    };
    const handleStopThinking = () => {
      setChatbotThinkingStatus(false);
    };

    // Streaming events
    const handleStreamStart = () => {
      setChatbotStreamingStatus(true);
    };
    const handleStreaming = (chunk: ChatbotStreamingChunk) => {
      addChunkToStreamingMessage(chunk.chunk);
    };
    const handleStreamEnd = (msg: MessageDto) => {
      const message = mapMessageDtoToMessage(msg);
      setChatbotStreamingStatus(false);
      addMessage(message);
      clearStreamingMessage();
    };

    socket.on(SOCKET_EVENTS.CHATBOT.START_THINKING, handleStartThinking);
    socket.on(SOCKET_EVENTS.CHATBOT.STOP_THINKING, handleStopThinking);
    socket.on(SOCKET_EVENTS.CHATBOT.START_STREAMING, handleStreamStart);
    socket.on(SOCKET_EVENTS.CHATBOT.STREAMING, handleStreaming);
    socket.on(SOCKET_EVENTS.CHATBOT.STOP_STREAMING, handleStreamEnd);

    return () => {
      socket.off(SOCKET_EVENTS.CHATBOT.START_THINKING, handleStartThinking);
      socket.off(SOCKET_EVENTS.CHATBOT.STOP_THINKING, handleStopThinking);
      socket.off(SOCKET_EVENTS.CHATBOT.START_STREAMING, handleStreamStart);
      socket.off(SOCKET_EVENTS.CHATBOT.STREAMING, handleStreaming);
      socket.off(SOCKET_EVENTS.CHATBOT.STOP_STREAMING, handleStreamEnd);
    };
  }, [
    socket,
    setChatbotThinkingStatus,
    setChatbotStreamingStatus,
    addChunkToStreamingMessage,
    clearStreamingMessage,
    addMessage,
  ]);
};

export default useChatbotStatusSocket;
