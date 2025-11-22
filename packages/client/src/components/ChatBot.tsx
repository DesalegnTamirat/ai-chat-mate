import axios from 'axios';
import ReactMarkdown from 'react-markdown';
import { FaArrowUp, FaRobot, FaUser } from 'react-icons/fa';
import { Button } from './ui/button';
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
  const { register, handleSubmit, reset, formState } = useForm<FormData>();
  const scrollRef = useRef<HTMLDivElement>(null);

  // >=> Auto-scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const onSubmit = async ({ prompt }: FormData) => {
    // => update UI to include user prompt
    const newConvo = { human: prompt };
    setMessages((prev) => [...prev, newConvo]);
    reset();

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
      console.error('Failed to fetch response', (error as Error).message);
    }
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(onSubmit)();
    }
  };

  return (
    <div className="flex justify-center items-center min-h-[500px] w-full h-dvh bg-slate-950 p-4">
      {/* >==> Main Card Container */}
      <div className="w-full max-w-md bg-slate-900 rounded-3xl overflow-hidden flex flex-col min-h-[400px] max-h-[650px] h-11/12 border border-slate-800 shadow-2xl">
        {/* => ChatBot Header */}
        <div className="bg-slate-900 border-b border-slate-800 p-4 flex items-center gap-2 sticky top-0 z-1">
          <div className="w-3 h-3 rounded-full bg-indigo-500 animate-pulse shadow-[0_0_10px_rgba(99,102,241,0.5)]"></div>
          <h2 className="font-semibold text-slate-200 text-sm">AI Assistant</h2>
        </div>

        {/* Messages Area (Scrollable) */}
        <div
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-4 space-y-6 scroll-smooth"
        >
          {messages.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-slate-600 text-sm space-y-2 opacity-50">
              <FaRobot size={32} />
              <p>Start a conversation...</p>
            </div>
          )}

          {messages.map(({ human, model }, index) => (
            <div key={index} className="flex flex-col gap-4">
              {/* Human Message */}
              <div className="flex gap-2 flex-row-reverse items-end">
                <div className="w-6 h-6 rounded-full bg-indigo-900 flex items-center justify-center shrink-0 border border-indigo-700">
                  <FaUser size={10} className="text-indigo-300" />
                </div>
                <div className="bg-indigo-600 text-white py-2 px-4 rounded-2xl rounded-tr-none max-w-[80%] shadow-lg shadow-indigo-500/10 text-sm leading-relaxed">
                  <ReactMarkdown>{human}</ReactMarkdown>
                </div>
              </div>

              {/* Model Message */}
              {model && (
                <div className="flex gap-2 items-end">
                  <div className="w-6 h-6 rounded-full bg-slate-800 flex items-center justify-center shrink-0 border border-slate-700">
                    <FaRobot size={12} className="text-slate-400" />
                  </div>
                  <div className="bg-slate-800 text-slate-200 py-2 px-4 rounded-2xl rounded-tl-none max-w-[80%] shadow-sm text-sm leading-relaxed border border-slate-700">
                    <ReactMarkdown>{model}</ReactMarkdown>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Input Area */}
        <div className="p-4 bg-slate-900 border-t border-slate-800">
          <form
            onSubmit={handleSubmit(onSubmit)}
            onKeyDown={onKeyDown}
            className="relative flex items-center"
          >
            <textarea
              {...register('prompt', {
                required: true,
                validate: (data) => data.trim().length > 0,
              })}
              rows={1}
              className="w-full bg-slate-800 text-slate-200 rounded-full py-3 pl-4 pr-12 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:bg-slate-800 transition-all resize-none border border-slate-700 placeholder:text-slate-500"
              placeholder="Ask anything..."
              maxLength={200}
            />

            <div className="absolute right-2 top-1/2 -translate-y-1/2">
              <Button
                disabled={!formState.isValid}
                className={`rounded-full w-8 h-8 flex items-center justify-center transition-all duration-200 ${
                  formState.isValid
                    ? 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-500/20 transform hover:scale-105'
                    : 'bg-slate-700 text-slate-500 cursor-not-allowed'
                }`}
              >
                <FaArrowUp size={12} />
              </Button>
            </div>
          </form>
          <div className="text-center mt-2">
            <p className="text-[10px] text-slate-600">
              AI can make mistakes. Check important info.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatBot;
