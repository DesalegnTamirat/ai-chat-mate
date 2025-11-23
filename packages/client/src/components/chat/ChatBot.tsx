import axios from 'axios';
import { ArrowUp } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useState, useRef, useEffect } from 'react';
import TypingIndicator from './TypingIndicator';
import ChatMessages from './ChatMessages';

type FormData = {
  prompt: string;
};

type ChatResponse = {
  message: string;
};

export type Convo = {
  human: string;
  model?: string;
};

function ChatBot() {
  const [messages, setMessages] = useState<Convo[]>([]);
  const [isBotTyping, setIsBotTyping] = useState(false);
  const [error, setError] = useState('');

  const { register, handleSubmit, reset, formState } = useForm<FormData>();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [m, setM] = useState('');
  const mLength = m.split('\n').length;

  // >=> Auto-scroll to bottom whenever messages change or typing status changes
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isBotTyping]);

  const onSubmit = async ({ prompt }: FormData) => {
    // => update UI to include user prompt
    const newConvo = { human: prompt };
    setMessages((prev) => [...prev, newConvo]);
    setIsBotTyping(true);
    setError('');

    reset({ prompt: '' });
    setM('');

    try {
      const { data } = await axios.post<ChatResponse>('/api/chatx', {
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

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(onSubmit)();
    }
  };

  const { onChange: formOnChange } = register('prompt');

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

        <div
          ref={scrollRef}
          className="custom-scrollbar flex-1 overflow-y-auto p-4 space-y-6 scroll-smooth"
        >
          <ChatMessages messages={messages} />
        </div>
          {error && (
            <p className="text-red-400 py-3 px-5">
              Something went wrong. Try again
            </p>
          )}

          {isBotTyping && <TypingIndicator />}

        {/* Input Area */}
        <div className="p-4 bg-slate-900 border-t border-slate-800">
          <form
            onSubmit={handleSubmit(onSubmit)}
            onKeyDown={onKeyDown}
            className="relative flex items-center group"
          >
            <textarea
              {...register('prompt', {
                required: true,
                validate: (data) => data.trim().length > 0,
              })}
              onChange={(e) => {
                setM(e.target.value);
                formOnChange(e);
              }}
              rows={mLength > 6 ? 6 : mLength}
              className="w-full bg-slate-950/50 text-slate-200 rounded-3xl py-3.5 pl-5 pr-12 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:bg-slate-950 transition-all resize-none border border-slate-700/50 placeholder:text-slate-600 shadow-inner overflow-auto custom-scrollbar"
              placeholder="Message AI..."
              maxLength={500}
            />

            <div className="absolute right-2 top-1/2 -translate-y-1/2">
              <button
                type="submit"
                disabled={!formState.isValid || isBotTyping}
                className={`rounded-full w-9 h-9 flex items-center justify-center transition-all duration-200 ${
                  formState.isValid && !isBotTyping
                    ? 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-500/20 transform hover:scale-105'
                    : 'bg-slate-800 text-slate-600 cursor-not-allowed'
                }`}
              >
                <ArrowUp size={16} />
              </button>
            </div>
          </form>
          <div className="text-center mt-3">
            <p className="text-[10px] text-slate-600 font-medium">
              AI can make mistakes. Please verify important information.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ChatBot;
