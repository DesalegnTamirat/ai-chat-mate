import axios from 'axios';
import ReactMarkdown from 'react-markdown';
import { ArrowUp, Bot, User } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useState, useRef, useEffect } from 'react';

type FormData = {
  prompt: string;
};

type ChatResponse = {
  message: string;
};

type Convo = {
  human: string;
  model?: string;
};

const ChatBot = () => {
  const [messages, setMessages] = useState<Convo[]>([]);
  const [isBotTyping, setIsBotTyping] = useState(false);
  const [error, setError] = useState("");

  const { register, handleSubmit, reset, formState } = useForm<FormData>();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [m, setM] = useState('');
  const mLength = m.split("\n").length;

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
    setError("");

    reset({prompt: ""});
    setM("");

    try {
      const { data } = await axios.post<ChatResponse>('/api/chat', {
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

        {/* Messages Area (Scrollable) */}
        <div
          ref={scrollRef}
          className="custom-scrollbar flex-1 overflow-y-auto p-4 space-y-6 scroll-smooth"
        >
          {messages.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-slate-600 text-sm space-y-4 opacity-60 animate-in fade-in duration-700">
              <div className="bg-slate-800 p-4 rounded-full border border-slate-700">
                <Bot size={32} className="text-indigo-500" />
              </div>
              <p>How can I help you today?</p>
            </div>
          )}

          {messages.map(({ human, model }, index) => (
            <div key={index} className="flex flex-col gap-4">
              {/* Human Message */}
              <div className="flex gap-3 flex-row-reverse items-end group">
                <div className="w-8 h-8 rounded-full bg-indigo-600/20 flex items-center justify-center shrink-0 border border-indigo-500/30">
                  <User size={14} className="text-indigo-400" />
                </div>
                <div className="bg-indigo-600 text-white py-2.5 px-4 rounded-2xl rounded-tr-sm max-w-[80%] shadow-md shadow-indigo-900/20 text-sm leading-relaxed selection:bg-indigo-800">
                  <ReactMarkdown>{human}</ReactMarkdown>
                </div>
              </div>

              {/* Model Message */}
              {model && (
                <div className="flex gap-3 items-end animate-in slide-in-from-bottom-2 duration-300">
                  <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center shrink-0 border border-slate-700">
                    <Bot size={16} className="text-slate-400" />
                  </div>
                  <div className="bg-slate-800 text-slate-200 py-2.5 px-4 rounded-2xl rounded-tl-sm shadow-sm text-sm leading-relaxed border border-slate-700/50 prose prose-invert prose-sm overflow-auto custom-scrollbar ">
                    <ReactMarkdown>{model}</ReactMarkdown>
                  </div>
                </div>
              )}
            </div>
          ))}
          {error && <p className='text-red-400 py-3 px-5'>Something went wrong. Try again</p>}

          {/* Typing Indicator - Moved outside the map for better logic */}
          {isBotTyping && (
            <div className="flex gap-3 items-end animate-in fade-in duration-300">
              <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center shrink-0 border border-slate-700">
                <Bot size={16} className="text-slate-400" />
              </div>
              {/* Bubble Container for dots */}
              <div className="bg-slate-800 py-3 px-4 rounded-2xl rounded-tl-sm border border-slate-700/50 shadow-sm">
                <div className="flex gap-1.5 items-center h-3">
                  <div className="w-2 h-2 rounded-full bg-indigo-400 animate-[bounce_1s_infinite_0ms]"></div>
                  <div className="w-2 h-2 rounded-full bg-indigo-400 animate-[bounce_1s_infinite_200ms]"></div>
                  <div className="w-2 h-2 rounded-full bg-indigo-400 animate-[bounce_1s_infinite_400ms]"></div>
                </div>
              </div>
            </div>
          )}
        </div>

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
};

export default ChatBot;
