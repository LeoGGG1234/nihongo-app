'use client';

import { useState, useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import Link from 'next/link';
import { db } from '@/db/database';
import { Card } from '@/components/ui/Card';

const LEVELS = ['全部', 'N5', 'N4'] as const;

export default function ReadingPage() {
  const passages = useLiveQuery(() => db.readingPassages.toArray(), []);

  const [levelFilter, setLevelFilter] = useState<string>('全部');

  const filtered = useMemo(() => {
    if (!passages) return [];
    if (levelFilter === '全部') return passages;
    return passages.filter((p) => p.level === levelFilter);
  }, [passages, levelFilter]);

  if (!passages) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <div className="animate-pulse text-zinc-500 text-sm">加载阅读数据...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950">
      <div className="max-w-md mx-auto px-4 py-6 pb-24 space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <Link href="/free" className="text-zinc-500 hover:text-zinc-300 text-sm transition-colors">
            ← 返回
          </Link>
          <span className="text-xs text-zinc-600">
            {filtered.length} / {passages.length} 篇
          </span>
        </div>

        <div>
          <h1 className="text-2xl font-bold text-zinc-100">阅读理解</h1>
          <p className="text-sm text-zinc-500 mt-1">分级文章 + 振仮名标注 + 课后问答</p>
        </div>

        {/* Level filter */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {LEVELS.map((l) => (
            <button
              key={l}
              onClick={() => setLevelFilter(l)}
              className={`px-3 py-1 rounded-full text-xs whitespace-nowrap transition-colors ${
                levelFilter === l
                  ? 'bg-amber-600 text-white'
                  : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700'
              }`}
            >
              {l}
            </button>
          ))}
        </div>

        {/* Passage list */}
        {filtered.length === 0 ? (
          <Card>
            <p className="text-zinc-500 text-sm text-center py-4">暂无阅读文章</p>
          </Card>
        ) : (
          <div className="space-y-2">
            {filtered.map((p) => (
              <Link key={p.id} href={`/free/reading/${p.id}`}>
                <Card hover>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <h3 className="text-base font-bold text-zinc-100 truncate">
                        {p.title}
                      </h3>
                      <p className="text-sm text-zinc-400 mt-0.5">{p.titleZh}</p>
                      <p className="text-xs text-zinc-600 mt-1.5 truncate">
                        {p.content.slice(0, 50)}...
                      </p>
                    </div>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-500 shrink-0">
                      {p.level}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 mt-2 text-[10px] text-zinc-600">
                    <span>{p.vocabulary.length} 生词</span>
                    <span>{p.questions.length} 题</span>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
