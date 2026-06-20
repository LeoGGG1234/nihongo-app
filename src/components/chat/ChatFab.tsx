'use client';

interface ChatFabProps {
  isOpen: boolean;
  onClick: () => void;
}

export default function ChatFab({ isOpen, onClick }: ChatFabProps) {
  return (
    <button
      onClick={onClick}
      className="fixed bottom-20 right-4 z-40 w-12 h-12 rounded-full bg-indigo-600 text-white shadow-lg shadow-indigo-600/30 hover:bg-indigo-500 active:scale-95 transition-all flex items-center justify-center text-xl"
      title={isOpen ? '关闭 AI 问答' : 'AI 日语老师'}
      aria-label={isOpen ? '关闭 AI 问答' : 'AI 日语老师'}
    >
      {isOpen ? '✕' : '💬'}
    </button>
  );
}
