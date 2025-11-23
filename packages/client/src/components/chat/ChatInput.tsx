import { ArrowUp } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

export type FormData = {
  prompt: string;
};

interface Prop {
  onSubmit: (prompt: string) => void;
  isBotTyping: boolean
}

function ChatInput( props : Prop) {
  const { register, handleSubmit, reset, formState } = useForm<FormData>();
  const {isBotTyping} = props;

  const onSubmit = ({ prompt }: FormData) => {
    props.onSubmit(prompt);
    reset({ prompt: '' });
    setM('');
  };
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(onSubmit)();
    }
  };

  const { onChange: formOnChange } = register('prompt');

  const [m, setM] = useState('');
  const mLength = m.split('\n').length;

  return (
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
  );
}

export default ChatInput;
