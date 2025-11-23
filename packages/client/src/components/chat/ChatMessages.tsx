import ReactMarkdown from 'react-markdown';
import { Bot, User } from 'lucide-react';

export type Convo = {
  human: string;
  model?: string;
};

interface MessageItemProps {
  content: string;
  role: 'user' | 'model';
}

function ChatMessages({ messages }: { messages: Convo[] }) {
  if (messages.length === 0) return <LandingScreen />;

  return (
    <>
      {messages.map(({ human, model }, index) => (
        <div key={index} className="flex flex-col gap-4">
          <MessageItem role="user" content={human} />
          {model && <MessageItem role="model" content={model} />}
        </div>
      ))}
    </>
  );
}

function MessageItem({ content, role }: MessageItemProps) {
  const isUser = role === 'user';

  return (
    <div
      className={`flex gap-3 items-end group ${
        isUser
          ? 'flex-row-reverse'
          : 'animate-in slide-in-from-bottom-2 duration-300'
      }`}
    >
      {/* Avatar Container */}
      <div
        className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border ${
          isUser
            ? 'bg-indigo-600/20 border-indigo-500/30'
            : 'bg-slate-800 border-slate-700'
        }`}
      >
        {isUser ? (
          <User size={16} className="text-indigo-400" />
        ) : (
          <Bot size={16} className="text-slate-400" />
        )}
      </div>

      {/* Message Bubble */}
      <div
        className={`py-2.5 px-4 rounded-2xl max-w-[80%] text-sm leading-relaxed shadow-md prose prose-invert prose-sm overflow-auto custom-scrollbar ${
          isUser
            ? 'bg-indigo-600 text-white rounded-tr-sm shadow-indigo-900/20 selection:bg-indigo-800'
            : 'bg-slate-800 text-slate-200 rounded-tl-sm border border-slate-700/50 shadow-sm'
        }`}
      >
        <ReactMarkdown>{content}</ReactMarkdown>
      </div>
    </div>
  );
}

function LandingScreen() {
  return (
    <div className="h-full flex flex-col items-center justify-center text-slate-600 text-sm space-y-4 opacity-60 animate-in fade-in duration-700">
      <div className="bg-slate-800 p-4 rounded-full border border-slate-700">
        <Bot size={32} className="text-indigo-500" />
      </div>
      <p>How can I help you today?</p>
    </div>
  );
}

export default ChatMessages;
