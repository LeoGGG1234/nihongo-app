'use client';

import { useState, useEffect } from 'react';
import { useChat } from '@/lib/hooks/useChat';
import ChatFab from './ChatFab';
import ChatPanel from './ChatPanel';

/**
 * Wires together useChat hook, FAB, and Panel.
 * Placed once in the root layout so the chat is globally available.
 *
 * Other components can open the chat by dispatching:
 *   window.dispatchEvent(new CustomEvent('open-chat'))
 */
export default function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const { messages, isLoading, error, sendMessage, clearHistory } = useChat();

  // Listen for open-chat custom event from any component
  useEffect(() => {
    const handler = () => setIsOpen(true);
    window.addEventListener('open-chat', handler);
    return () => window.removeEventListener('open-chat', handler);
  }, []);

  return (
    <>
      <ChatFab isOpen={isOpen} onClick={() => setIsOpen((v) => !v)} />
      {isOpen && (
        <ChatPanel
          messages={messages}
          isLoading={isLoading}
          error={error}
          onSend={sendMessage}
          onClear={clearHistory}
          onClose={() => setIsOpen(false)}
        />
      )}
    </>
  );
}
