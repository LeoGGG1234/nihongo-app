'use client';

import { useState, useCallback } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/db/database';
import type { ChatMessage } from '@/db/types';

interface UserSnapshot {
  currentChapter?: string;
  jlptLevel?: string;
  weakKanji?: string[];
  weakVocab?: string[];
  level?: number;
  xp?: number;
  streak?: number;
}

export function useChat() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const messages =
    useLiveQuery(() => db.chatMessages.orderBy('createdAt').toArray()) || [];

  /**
   * Build a lightweight user snapshot from local IndexedDB data.
   * Extracts weak kanji/vocab from low-SRS-rating + high-error-count cards.
   */
  const buildUserSnapshot = useCallback(async (): Promise<UserSnapshot> => {
    try {
      const progress = await db.userProgress.toCollection().first();

      // Find weak items: cards with low average rating (< 3) or many errors (> 2)
      const weakCards = await db.srsCards
        .filter(
          (c) =>
            c.stats.averageRating < 3 || c.stats.incorrectCount > 2
        )
        .toArray();

      const weakKanji = weakCards
        .filter((c) => c.cardType === 'kanji' && c.kanjiChar)
        .sort((a, b) => a.stats.averageRating - b.stats.averageRating)
        .slice(0, 3)
        .map((c) => c.kanjiChar!);

      const weakVocab = weakCards
        .filter((c) => c.cardType === 'vocabulary' && c.vocabId)
        .sort((a, b) => a.stats.averageRating - b.stats.averageRating)
        .slice(0, 3)
        .map((c) => {
          // Try to resolve vocabId to the actual word
          return c.vocabId ?? '';
        })
        .filter(Boolean);

      return {
        currentChapter: progress?.completedLessons?.length
          ? `已完成 ${progress.completedLessons.length} 课`
          : '导论',
        jlptLevel: 'N5',
        weakKanji,
        weakVocab,
        level: progress?.level ?? 1,
        xp: progress?.xp ?? 0,
        streak: progress?.streak ?? 0,
      };
    } catch {
      return {};
    }
  }, []);

  const sendMessage = useCallback(
    async (text: string) => {
      if (!text.trim() || isLoading) return;

      setIsLoading(true);
      setError(null);

      const userMessageId = crypto.randomUUID();
      const assistantMessageId = crypto.randomUUID();
      const now = Date.now();

      // 1. Persist user message
      await db.chatMessages.add({
        id: userMessageId,
        role: 'user',
        content: text.trim(),
        createdAt: now,
      });

      try {
        // 2. Build lightweight user snapshot
        const userSnapshot = await buildUserSnapshot();

        // 3. Build recent messages (last 10 + the new user message)
        const recentMessages: ChatMessage[] = [
          ...messages.slice(-10),
          {
            id: userMessageId,
            role: 'user' as const,
            content: text.trim(),
            createdAt: now,
          },
        ];

        // 4. POST to API
        const response = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ messages: recentMessages, userSnapshot }),
        });

        if (!response.ok) {
          const errData = await response.json().catch(() => ({}));
          throw new Error(errData.error || '请求失败');
        }

        if (!response.body) {
          throw new Error('流式响应体为空');
        }

        // 5. Create placeholder assistant message
        await db.chatMessages.add({
          id: assistantMessageId,
          role: 'assistant',
          content: '',
          createdAt: now + 1,
        });

        // 6. Stream SSE chunks and update IndexedDB incrementally
        const reader = response.body.getReader();
        const decoder = new TextDecoder('utf-8');
        let accumulatedContent = '';
        let buffer = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';

          for (const line of lines) {
            const cleaned = line.trim();
            if (!cleaned || !cleaned.startsWith('data: ')) continue;

            const rawData = cleaned.replace(/^data: /, '');
            if (rawData === '[DONE]') break;

            try {
              const parsed = JSON.parse(rawData);
              const delta = parsed.choices?.[0]?.delta?.content || '';
              if (delta) {
                accumulatedContent += delta;
                await db.chatMessages.update(assistantMessageId, {
                  content: accumulatedContent,
                });
              }
            } catch {
              // Ignore malformed partial JSON chunks
            }
          }
        }
      } catch (err: unknown) {
        const message =
          err instanceof Error ? err.message : '发送失败，请稍后再试。';
        setError(message);
        console.error('[useChat]', err);

        // Remove the empty assistant placeholder if it was created
        try {
          await db.chatMessages.delete(assistantMessageId);
        } catch {
          // Ok if it doesn't exist
        }
      } finally {
        setIsLoading(false);
      }
    },
    [messages, isLoading, buildUserSnapshot]
  );

  const clearHistory = useCallback(async () => {
    await db.chatMessages.clear();
  }, []);

  return { messages, isLoading, error, sendMessage, clearHistory };
}
