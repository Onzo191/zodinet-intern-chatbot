import { FaRobot } from 'react-icons/fa';
import React from 'react';

const ChatbotThinking: React.FC = () => (
  <div className='flex items-center gap-2 py-2 animate-pulse'>
    <FaRobot className='text-blue-500 text-xl animate-bounce' />
    <span className='text-sm text-gray-500 font-medium'>
      Chatbot is thinking...
    </span>
  </div>
);

export default ChatbotThinking;
