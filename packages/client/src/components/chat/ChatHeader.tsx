
function ChatHeader() {
  return (
    <div className="bg-slate-900/80 backdrop-blur-md border-b border-slate-800 p-4 flex items-center gap-3 sticky top-0 z-10">
      <div className="relative">
        <div className="w-3 h-3 rounded-full bg-indigo-500 animate-pulse shadow-[0_0_10px_rgba(99,102,241,0.5)]"></div>
        <div className="absolute top-0 left-0 w-3 h-3 rounded-full bg-indigo-500 animate-ping opacity-20"></div>
      </div>
      <div>
        <h2 className="font-semibold text-slate-200 text-sm tracking-wide">
          AI Assistant
        </h2>
        <p className="text-[10px] text-slate-500 font-medium">Always active</p>
      </div>
    </div>
  );
}

export default ChatHeader;
