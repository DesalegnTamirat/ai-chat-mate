import { useRef, useEffect } from 'react';
import TypingIndicator from './TypingIndicator';
import ChatMessages from './ChatMessages';
import ChatInput from './ChatInput';
import ChatError from './ChatError';
import ChatHeader from './ChatHeader';
import { useChat } from '@/hooks/useChat';

function ChatBot() {
  const { messages, isBotTyping, error, sendMessage, retryLastMessage } =
    useChat('desalegn');

  // >=> Auto-scroll to bottom whenever messages change or typing status changes
  const scrollRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isBotTyping]);

  return (
    <div className="chat-container flex justify-center items-center min-h-[500px] w-full h-dvh bg-slate-950 p-4 text-slate-200">
      {/* >==> Main Card Container */}
      <div className="w-full max-w-md bg-slate-900 rounded-3xl overflow-hidden flex flex-col h-[90vh] max-h-[800px] border border-slate-800 shadow-2xl ring-1 ring-slate-800/50">
        <ChatHeader />
        {/* ==> Chat Body */}
        <div
          ref={scrollRef}
          className="custom-scrollbar flex-1 overflow-y-auto p-4 space-y-6 scroll-smooth"
        >
          <ChatMessages messages={messages} />
          {error && <ChatError onRetry={retryLastMessage} />}
          {isBotTyping && <TypingIndicator />}
        </div>
        <ChatInput onSubmit={sendMessage} isBotTyping={isBotTyping} />
      </div>
    </div>
  );
}

export default ChatBot;
