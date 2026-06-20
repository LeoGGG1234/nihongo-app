'use client';

import { useRef, useEffect, useState } from 'react';
import type { ChatMessage } from '@/db/types';

interface ChatPanelProps {
  messages: ChatMessage[];
  isLoading: boolean;
  error: string | null;
  onSend: (text: string) => void;
  onClear: () => void;
  onClose: () => void;
}

/**
 * Lightweight streaming-safe Markdown renderer.
 * Handles: **bold**, `inline code`, ```code blocks```, plain text.
 *
 * Known streaming artifact: when SSE chunks split a markup delimiter
 * (e.g. `**仮名` arrives before `文字**`), the incomplete marker renders
 * as plain text for a few ms until the closing token arrives.
 * Tolerable for v1; future mitigation: CSS transition or state-machine preflight.
 */
function renderMarkdown(text: string): React.ReactNode[] {
  const lines = text.split('\n');
  let inCodeBlock = false;

  return lines
    .map((line, idx) => {
      // Code block fence
      if (line.trim().startsWith('```')) {
        inCodeBlock = !inCodeBlock;
        if (!inCodeBlock) {
          // Closing fence — return null to skip the fence line itself
        }
        return null;
      }

      // Inside code block — <pre><code>
      if (inCodeBlock) {
        return (
          <pre
            key={idx}
            className="bg-zinc-950 text-zinc-200 p-2 my-1 rounded text-xs overflow-x-auto font-mono leading-relaxed"
          >
            <code>{line}</code>
          </pre>
        );
      }

      // Regular line — parse inline markup
      const parts = line.split(/(\*\*.*?\*\*|`.*?`)/g);
      const elements = parts.map((part, pIdx) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return (
            <strong
              key={pIdx}
              className="font-bold text-indigo-300"
            >
              {part.slice(2, -2)}
            </strong>
          );
        }
        if (part.startsWith('`') && part.endsWith('`')) {
          return (
            <code
              key={pIdx}
              className="bg-zinc-800 text-pink-400 px-1 mx-0.5 rounded font-mono text-xs"
            >
              {part.slice(1, -1)}
            </code>
          );
        }
        return part;
      });

      return (
        <p key={idx} className="min-h-[1.25rem] leading-relaxed my-0.5">
          {elements}
        </p>
      );
    })
    .filter((el) => el !== null);
}

export default function ChatPanel({
  messages,
  isLoading,
  error,
  onSend,
  onClear,
  onClose,
}: ChatPanelProps) {
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const [input, setInput] = useLocalInput('');

  // Auto-scroll to bottom when messages change or loading starts
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSend = () => {
    if (!input.trim() || isLoading) return;
    onSend(input);
    setInput('');
    // Refocus after send
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60">
      <div
        className="bg-zinc-900 border border-zinc-800 rounded-t-2xl sm:rounded-2xl w-full sm:max-w-md h-[85vh] sm:h-[600px] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-800 shrink-0">
          <h2 className="text-sm font-semibold text-zinc-200 flex items-center gap-2">
            <span>🤖</span> AI 日语老师
          </h2>
          <div className="flex items-center gap-1">
            <button
              onClick={onClear}
              className="text-xs text-zinc-500 hover:text-zinc-300 px-2 py-1 rounded transition-colors"
              title="清空对话"
            >
              清空
            </button>
            <button
              onClick={onClose}
              className="text-zinc-500 hover:text-zinc-300 px-2 py-1 rounded transition-colors text-lg leading-none"
              title="关闭"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
          {messages.length === 0 && !isLoading && (
            <div className="text-center text-zinc-500 mt-16">
              <p className="text-3xl mb-3">🤖</p>
              <p className="text-sm">有什么日语问题尽管问我！</p>
              <p className="text-xs text-zinc-600 mt-1">
                汉字、语法、听力、备考都行
              </p>
            </div>
          )}

          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${
                msg.role === 'user' ? 'justify-end' : 'justify-start'
              }`}
            >
              <div
                className={`max-w-[85%] rounded-xl px-3 py-2 text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-zinc-800 text-zinc-200'
                }`}
              >
                {msg.role === 'assistant' ? (
                  <div className="chat-markdown">{renderMarkdown(msg.content)}</div>
                ) : (
                  <p className="whitespace-pre-wrap">{msg.content}</p>
                )}
              </div>
            </div>
          ))}

          {/* Loading indicator */}
          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-zinc-800 rounded-xl px-4 py-3 flex items-center gap-1.5">
                <span className="w-2 h-2 bg-zinc-500 rounded-full animate-bounce [animation-delay:0ms]" />
                <span className="w-2 h-2 bg-zinc-500 rounded-full animate-bounce [animation-delay:150ms]" />
                <span className="w-2 h-2 bg-zinc-500 rounded-full animate-bounce [animation-delay:300ms]" />
              </div>
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="flex justify-center">
              <p className="text-xs text-red-400 bg-red-400/10 rounded-lg px-3 py-1.5">
                {error}
              </p>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="border-t border-zinc-800 px-4 py-3 shrink-0">
          <div className="flex items-end gap-2">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="输入你的日语问题..."
              rows={1}
              className="flex-1 bg-zinc-800 text-zinc-200 placeholder-zinc-500 rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-1 focus:ring-indigo-500 min-h-[36px] max-h-[100px]"
              disabled={isLoading}
              autoFocus
            />
            <button
              onClick={handleSend}
              disabled={!input.trim() || isLoading}
              className="shrink-0 w-9 h-9 rounded-lg bg-indigo-600 text-white flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed hover:bg-indigo-500 transition-colors"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="12" y1="19" x2="12" y2="5" />
                <polyline points="5 12 12 5 19 12" />
              </svg>
            </button>
          </div>
          <p className="text-[10px] text-zinc-600 mt-1.5">
            Enter 发送 · Shift+Enter 换行 · AI 回答仅供参考
          </p>
        </div>
      </div>
    </div>
  );
}

/** Tiny local-input state helper — avoids pulling in a form library. */
function useLocalInput(initial: string) {
  const ref = useRef(initial);
  const [val, setVal] = useState(initial);
  return [
    val,
    (v: string) => {
      ref.current = v;
      setVal(v);
    },
  ] as const;
}
