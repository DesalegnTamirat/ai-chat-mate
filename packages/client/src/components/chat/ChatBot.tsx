import axios from 'axios';
import { useState, useRef, useEffect } from 'react';
import TypingIndicator from './TypingIndicator';
import ChatMessages, { type Convo } from './ChatMessages';
import ChatInput from './ChatInput';
import ChatError from './ChatError';

function ChatBot() {
  const [messages, setMessages] = useState<Convo[]>([]);
  const [isBotTyping, setIsBotTyping] = useState(false);
  const [error, setError] = useState('');

  // >=> Auto-scroll to bottom whenever messages change or typing status changes
  const scrollRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isBotTyping]);

  const onSubmit = async (prompt: string) => {
    // => update UI to include user prompt
    const newConvo = { human: prompt };
    setMessages((prev) => [...prev, newConvo]);
    setIsBotTyping(true);
    setError('');

    try {
      const { data } = await axios.post<{ message: string }>('/api/chat', {
        prompt,
        user: 'desalegn',
      });

      // >=> Update the last message with the model response
      setMessages((prev) => {
        const allButLast = prev.slice(0, -1);
        return [...allButLast, { human: prompt, model: data.message }];
      });
    } catch (error) {
      const errorMessage = (error as Error).message;
      console.error('Failed to fetch response', errorMessage);
      setError(errorMessage);
    } finally {
      setIsBotTyping(false);
    }
  };

  return (
    <div className="chat-container flex justify-center items-center min-h-[500px] w-full h-dvh bg-slate-950 p-4 text-slate-200">
      {/* >==> Main Card Container */}
      <div className="w-full max-w-md bg-slate-900 rounded-3xl overflow-hidden flex flex-col h-[90vh] max-h-[800px] border border-slate-800 shadow-2xl ring-1 ring-slate-800/50">
        {/* => ChatBot Header */}
        <div className="bg-slate-900/80 backdrop-blur-md border-b border-slate-800 p-4 flex items-center gap-3 sticky top-0 z-10">
          <div className="relative">
            <div className="w-3 h-3 rounded-full bg-indigo-500 animate-pulse shadow-[0_0_10px_rgba(99,102,241,0.5)]"></div>
            <div className="absolute top-0 left-0 w-3 h-3 rounded-full bg-indigo-500 animate-ping opacity-20"></div>
          </div>
          <div>
            <h2 className="font-semibold text-slate-200 text-sm tracking-wide">
              AI Assistant
            </h2>
            <p className="text-[10px] text-slate-500 font-medium">
              Always active
            </p>
          </div>
        </div>

        {/* ==> Chat Body */}
        <div
          ref={scrollRef}
          className="custom-scrollbar flex-1 overflow-y-auto p-4 space-y-6 scroll-smooth"
        >
          <ChatMessages messages={messages} />
          {error && <ChatError />}
          {isBotTyping && <TypingIndicator />}
        </div>

        {/* ==> Chat input form */}
        <ChatInput onSubmit={onSubmit} isBotTyping={isBotTyping} />
      </div>
    </div>
  );
}

export default ChatBot;
