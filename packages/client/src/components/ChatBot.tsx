import { FaArrowUp } from 'react-icons/fa';
import { Button } from './ui/button';

const ChatBot = () => {
  return (
    <div className="flex flex-col gap-2 items-end border-2 p-4 rounded-3xl">
      <textarea
        className="w-full focus:outline-0 resize-none"
        placeholder="Ask anything"
        maxLength={200}
      />
      <Button className="rounded-full w-9 h-9">
        <FaArrowUp />
      </Button>
    </div>
  );
};

export default ChatBot;
