'use client';

import { useState, useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/db/database';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { createKanjiCard } from '@/lib/srs/scheduler';
import { useTts } from '@/lib/hooks/useTts';
import Link from 'next/link';
import type { Kanji } from '@/db/types';

const RELATIONSHIP_LABELS: Record<string, { label: string; color: string }> = {
  same: { label: '同形同义', color: 'bg-green-900/50 text-green-400 border-green-800' },
  different: { label: '同形异义', color: 'bg-red-900/50 text-red-400 border-red-800' },
  'japanese-only': { label: '和制汉字', color: 'bg-blue-900/50 text-blue-400 border-blue-800' },
  shinjitai: { label: '新字体', color: 'bg-purple-900/50 text-purple-400 border-purple-800' },
};

export default function KanjiFreePage() {
  const kanjiList = useLiveQuery(() => db.kanji.toArray(), []);
  const srsCards = useLiveQuery(() => db.srsCards.toArray(), []);
  const { speak, isSpeaking } = useTts();

  const [search, setSearch] = useState('');
  const [relationshipFilter, setRelationshipFilter] = useState<string>('all');
  const [expandedChar, setExpandedChar] = useState<string | null>(null);
  const [addingSrs, setAddingSrs] = useState<Set<string>>(new Set());
  const [addedSrs, setAddedSrs] = useState<Set<string>>(new Set());

  const srsKanjiSet = useMemo(
    () => new Set(srsCards?.filter((c) => c.cardType === 'kanji' && c.kanjiChar).map((c) => c.kanjiChar!)),
    [srsCards],
  );

  const filtered = useMemo(() => {
    if (!kanjiList) return [];
    let result = kanjiList;

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      result = result.filter(
        (k) =>
          k.character.includes(q) ||
          k.onYomi.some((o) => o.toLowerCase().includes(q)) ||
          k.kunYomi.some((ku) => ku.toLowerCase().includes(q)) ||
          k.meanings.some((m) => m.toLowerCase().includes(q)),
      );
    }

    if (relationshipFilter !== 'all') {
      result = result.filter((k) => k.chineseComparison?.relationship === relationshipFilter);
    }

    return result;
  }, [kanjiList, search, relationshipFilter]);

  const handleAddToSrs = async (kanji: Kanji) => {
    setAddingSrs((prev) => new Set(prev).add(kanji.character));
    try {
      const card = createKanjiCard(kanji);
      await db.srsCards.add(card);
      setAddedSrs((prev) => new Set(prev).add(kanji.character));
    } finally {
      setAddingSrs((prev) => {
        const next = new Set(prev);
        next.delete(kanji.character);
        return next;
      });
    }
  };

  if (!kanjiList) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <p className="text-zinc-500 animate-pulse">加载中...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950">
      <div className="max-w-md mx-auto px-4 py-6 pb-24 space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <Link href="/free" className="text-zinc-500 hover:text-zinc-300 text-sm">
            ← 自由练习
          </Link>
          <span className="text-xs text-zinc-600">
            {filtered.length} / {kanjiList.length} 字
          </span>
        </div>
        <div className="flex items-center gap-2">
          <h1 className="text-xl font-bold text-zinc-100">漢 汉字探索</h1>
        </div>

        {/* Search */}
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="搜索汉字（读音/含义/汉字本身）..."
          className="w-full bg-zinc-800 text-zinc-200 placeholder-zinc-600 rounded-lg px-4 py-2.5 text-sm border border-zinc-700 focus:border-amber-500 focus:outline-none"
        />

        {/* Relationship filters */}
        <div className="flex gap-1.5 overflow-x-auto">
          {[
            { key: 'all', label: '全部' },
            { key: 'same', label: '同形同义' },
            { key: 'different', label: '同形异义' },
            { key: 'shinjitai', label: '新字体' },
            { key: 'japanese-only', label: '和制' },
          ].map((f) => (
            <button
              key={f.key}
              onClick={() => setRelationshipFilter(f.key)}
              className={`px-3 py-1 rounded-full text-xs whitespace-nowrap transition-colors ${
                relationshipFilter === f.key
                  ? 'bg-amber-600 text-white'
                  : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Kanji grid */}
        {filtered.length === 0 ? (
          <Card className="text-center py-12 space-y-3">
            <p className="text-4xl">🔍</p>
            <p className="text-zinc-400">没有找到匹配的汉字</p>
          </Card>
        ) : (
          <div className="grid grid-cols-3 gap-2">
            {filtered.map((kanji) => {
              const isExpanded = expandedChar === kanji.character;
              const isInSrs = srsKanjiSet.has(kanji.character) || addedSrs.has(kanji.character);
              const isAdding = addingSrs.has(kanji.character);
              const relationship = kanji.chineseComparison;

              return (
                <button
                  key={kanji.character}
                  className="text-left"
                  onClick={() => setExpandedChar(isExpanded ? null : kanji.character)}
                >
                  <Card
                    hover
                    className={`p-3 text-center h-full transition-all ${
                      isInSrs ? 'ring-1 ring-amber-700/50' : ''
                    }`}
                  >
                    <p className="text-3xl font-bold text-zinc-100 mb-1">{kanji.character}</p>
                    {kanji.jlptLevel && (
                      <span className="text-[10px] text-zinc-500">{kanji.jlptLevel}</span>
                    )}
                    {relationship && (
                      <div
                        className={`mt-1 text-[9px] px-1 py-0.5 rounded border ${
                          RELATIONSHIP_LABELS[relationship.relationship]?.color ??
                          'text-zinc-500 border-zinc-700'
                        }`}
                      >
                        {RELATIONSHIP_LABELS[relationship.relationship]?.label ?? relationship.relationship}
                      </div>
                    )}
                    {isInSrs && (
                      <div className="mt-1 text-[9px] text-amber-600">✓ SRS</div>
                    )}
                  </Card>
                </button>
              );
            })}
          </div>
        )}

        {/* Expanded detail modal */}
        {expandedChar && (() => {
          const kanji = kanjiList.find((k) => k.character === expandedChar);
          if (!kanji) return null;
          const isInSrs = srsKanjiSet.has(kanji.character) || addedSrs.has(kanji.character);
          const isAdding = addingSrs.has(kanji.character);

          return (
            <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60" onClick={() => setExpandedChar(null)}>
              <div className="bg-zinc-900 border border-zinc-800 rounded-t-2xl sm:rounded-2xl w-full sm:max-w-md max-h-[80vh] overflow-y-auto p-6 space-y-4" onClick={(e) => e.stopPropagation()}>
                {/* Close button */}
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-4xl font-bold text-zinc-100">{kanji.character}</p>
                    <p className="text-xs text-zinc-500 mt-1">
                      {kanji.strokes} 画 · {kanji.grade <= 6 ? `${kanji.grade}年级` : '常用'} · {kanji.jlptLevel ?? 'N/A'}
                    </p>
                  </div>
                  <button onClick={() => setExpandedChar(null)} className="text-zinc-500 hover:text-zinc-300 text-xl">✕</button>
                </div>

                {/* Readings */}
                <div className="grid grid-cols-2 gap-3">
                  <Card className="p-3">
                    <p className="text-[10px] text-zinc-500 mb-1">音読み</p>
                    <p className="text-sm text-blue-400">{kanji.onYomi.join('、') || '—'}</p>
                  </Card>
                  <Card className="p-3">
                    <p className="text-[10px] text-zinc-500 mb-1">訓読み</p>
                    <p className="text-sm text-green-400">{kanji.kunYomi.join('、') || '—'}</p>
                  </Card>
                </div>

                {/* Meanings */}
                <div>
                  <p className="text-[10px] text-zinc-500 mb-1">含义</p>
                  <p className="text-sm text-zinc-300">{kanji.meanings.join('、')}</p>
                </div>

                {/* Radical & Parts */}
                <div className="flex gap-3">
                  <Card className="p-3 flex-1">
                    <p className="text-[10px] text-zinc-500 mb-1">部首</p>
                    <p className="text-lg text-zinc-200">{kanji.radical}</p>
                  </Card>
                  <Card className="p-3 flex-1">
                    <p className="text-[10px] text-zinc-500 mb-1">分解</p>
                    <p className="text-sm text-zinc-300">{kanji.parts.join(' + ')}</p>
                  </Card>
                </div>

                {/* Chinese comparison */}
                {kanji.chineseComparison && (
                  <div className={`p-3 rounded-lg border ${
                    RELATIONSHIP_LABELS[kanji.chineseComparison.relationship]?.color ??
                    'border-zinc-700 bg-zinc-800/50'
                  }`}>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-medium">
                        🇨🇳 中文对比
                      </span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded border border-current">
                        {RELATIONSHIP_LABELS[kanji.chineseComparison.relationship]?.label}
                      </span>
                    </div>
                    <p className="text-sm text-zinc-200 mt-1">
                      {kanji.chineseComparison.simplified}
                      {kanji.chineseComparison.traditional !== kanji.chineseComparison.simplified &&
                        ` (${kanji.chineseComparison.traditional})`}
                      {' — '}
                      {kanji.chineseComparison.chineseMeaning}
                    </p>
                    {kanji.chineseComparison.falseFriendNote && (
                      <p className="text-xs text-red-400 mt-2">
                        ⚠️ {kanji.chineseComparison.falseFriendNote}
                      </p>
                    )}
                  </div>
                )}

                {/* Actions */}
                <div className="flex gap-2">
                  <Button
                    variant={isInSrs ? 'ghost' : 'primary'}
                    size="sm"
                    disabled={isInSrs || isAdding}
                    onClick={() => handleAddToSrs(kanji)}
                    className="flex-1"
                  >
                    {isInSrs ? '✓ 已加入复习' : isAdding ? '添加中...' : '+ 加入 SRS 复习'}
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => speak(kanji.onYomi[0] || kanji.character)}
                  >
                    🔊
                  </Button>
                </div>
              </div>
            </div>
          );
        })()}
      </div>
    </div>
  );
}
