import { Bot } from 'lucide-react';

function TypingIndicator() {
  return (
    <div className="flex gap-3 items-end animate-in fade-in duration-300">
      <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center shrink-0 border border-slate-700">
        <Bot size={16} className="text-slate-400" />
      </div>
      {/* Bubble Container for dots */}
      <div className="bg-slate-800 py-3 px-4 rounded-2xl rounded-tl-sm border border-slate-700/50 shadow-sm">
        <div className="flex gap-1.5 items-center h-3">
          <Dot msDelay={0} />
          <Dot msDelay={200} />
          <Dot msDelay={400} />
        </div>
      </div>
    </div>
  );
}

const Dot = ({ msDelay }: { msDelay: number }) => (
  <div
    className={`w-2 h-2 rounded-full bg-indigo-400 animate-[bounce_1s_infinite_${msDelay}ms]`}
  ></div>
);

export default TypingIndicator;
