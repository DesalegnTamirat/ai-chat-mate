import { useState, useCallback } from 'react';
import axios from 'axios';
import { type Convo } from '../components/chat/ChatMessages';
import popSound from '@/assets/sounds/pop.mp3';
import notificationSound from '@/assets/sounds/notification.mp3';

const popAudio = new Audio(popSound);
popAudio.volume = 0.2;

const notificationAudio = new Audio(notificationSound);
notificationAudio.volume = 0.2;

type Error = {
  response: {
    data?: {
      message?: string;
    };
  };
  message?: string;
};

export const useChat = (user: string) => {
  const [messages, setMessages] = useState<Convo[]>([]);
  const [isBotTyping, setIsBotTyping] = useState(false);
  const [error, setError] = useState('');

  const sendMessage = useCallback(
    async (prompt: string) => {
      // => Optimistic UI Update: Add user message immediately
      setMessages((prev) => [...prev, { human: prompt }]);
      setIsBotTyping(true);
      setError('');
      popAudio.play();
      try {
        const { data } = await axios.post<{ message: string }>('/api/chat', {
          prompt,
          user,
        });
        notificationAudio.play();

        // => Success: Update the specific message with the AI response
        setMessages((prev) => {
          // Clone the array to avoid mutation
          const newMessages = [...prev];
          const lastIndex = newMessages.length - 1;

          // => Safety check to ensure we are updating the correct message
          if (lastIndex >= 0) {
            newMessages[lastIndex] = {
              ...newMessages[lastIndex],
              model: data.message,
            };
          }
          return newMessages;
        });
      } catch (error) {
        const err = error as Error;
        const errorMessage =
          err.response?.data?.message || err.message || 'Something went wrong';
        console.error('Chat Error:', errorMessage);
        console.log(err);
        setError(errorMessage);
      } finally {
        setIsBotTyping(false);
      }
    },
    [user]
  );

  const retryLastMessage = useCallback(() => {
    if (messages.length === 0) return;

    // => Get the last prompt
    const lastPrompt = messages[messages.length - 1].human;
    setMessages((prev) => prev.slice(0, -1));

    sendMessage(lastPrompt);
  }, [messages, sendMessage]);

  return {
    messages,
    isBotTyping,
    error,
    sendMessage,
    retryLastMessage,
  };
};
