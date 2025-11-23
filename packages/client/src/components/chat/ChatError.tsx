import { AlertCircle, RefreshCw } from 'lucide-react';

type ChatErrorProps = {
  onRetry?: () => void;
};

const ChatError = ({ onRetry }: ChatErrorProps) => {
  return (
    <div className="flex gap-3 items-start animate-in fade-in slide-in-from-bottom-2 duration-300 my-4">
      <div className="w-8 h-8 rounded-full bg-red-900/20 flex items-center justify-center shrink-0 border border-red-500/30 mt-1">
        <AlertCircle size={16} className="text-red-400" />
      </div>

      <div className="flex flex-col gap-2">
        <div className="px-4 py-3 bg-red-950/30 border border-red-500/20 rounded-2xl rounded-tl-sm text-red-200 text-sm">
          <p>I encountered an error processing your request.</p>
        </div>

        {onRetry && (
          <button
            onClick={onRetry}
            className="flex items-center gap-2 text-xs text-slate-400 hover:text-slate-200 transition-colors px-2 ml-1 w-fit group"
          >
            <RefreshCw
              size={12}
              className="group-hover:rotate-180 transition-transform duration-500"
            />
            <span>Regenerate response</span>
          </button>
        )}
      </div>
    </div>
  );
};

export default ChatError;
