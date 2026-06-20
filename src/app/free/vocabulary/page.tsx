'use client';

import { useState, useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/db/database';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { createVocabCard } from '@/lib/srs/scheduler';
import { useTts } from '@/lib/hooks/useTts';
import Link from 'next/link';
import type { Vocabulary } from '@/db/types';

const JLPT_LEVELS = ['All', 'N5', 'N4', 'N3', 'N2', 'N1'] as const;

export default function VocabularyFreePage() {
  const vocabList = useLiveQuery(() => db.vocabulary.toArray(), []);
  const srsCards = useLiveQuery(() => db.srsCards.toArray(), []);
  const { speak, isSpeaking } = useTts();

  const [search, setSearch] = useState('');
  const [jlptFilter, setJlptFilter] = useState<string>('All');
  const [showFalseFriendsOnly, setShowFalseFriendsOnly] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [addingToSrs, setAddingToSrs] = useState<Set<string>>(new Set());
  const [addedToSrs, setAddedToSrs] = useState<Set<string>>(new Set());

  const srsVocabIds = useMemo(
    () => new Set(srsCards?.filter((c) => c.cardType === 'vocabulary' && c.vocabId).map((c) => c.vocabId!)),
    [srsCards],
  );

  const filtered = useMemo(() => {
    if (!vocabList) return [];
    let result = vocabList;

    // Search filter
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      result = result.filter(
        (v) =>
          v.kanji?.toLowerCase().includes(q) ||
          v.kana.toLowerCase().includes(q) ||
          v.englishDefinitions.some((d) => d.toLowerCase().includes(q)) ||
          v.chineseDefinitions?.some((d) => d.includes(q)),
      );
    }

    // JLPT filter
    if (jlptFilter !== 'All') {
      result = result.filter((v) => v.jlptLevel === jlptFilter);
    }

    // False friends only
    if (showFalseFriendsOnly) {
      result = result.filter((v) => !!v.falseFriend);
    }

    return result;
  }, [vocabList, search, jlptFilter, showFalseFriendsOnly]);

  const handleAddToSrs = async (vocab: Vocabulary) => {
    setAddingToSrs((prev) => new Set(prev).add(vocab.id));
    try {
      const card = createVocabCard(vocab);
      await db.srsCards.add(card);
      setAddedToSrs((prev) => new Set(prev).add(vocab.id));
    } finally {
      setAddingToSrs((prev) => {
        const next = new Set(prev);
        next.delete(vocab.id);
        return next;
      });
    }
  };

  const handleSpeak = (text: string) => {
    speak(text);
  };

  if (!vocabList) {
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
            {filtered.length} / {vocabList.length} 词
          </span>
        </div>
        <div className="flex items-center gap-2">
          <h1 className="text-xl font-bold text-zinc-100">📚 词汇训练</h1>
          <button
            onClick={() => speak(filtered.length > 0 ? filtered[0].kana : 'にほんご')}
            className={`text-sm px-2 py-1 rounded ${isSpeaking ? 'text-amber-400' : 'text-zinc-500'}`}
            title="读一个词"
          >
            🔊
          </button>
        </div>

        {/* Search */}
        <div className="relative">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="搜索词汇（日文/中文/英文）..."
            className="w-full bg-zinc-800 text-zinc-200 placeholder-zinc-600 rounded-lg px-4 py-2.5 text-sm border border-zinc-700 focus:border-amber-500 focus:outline-none"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300"
            >
              ✕
            </button>
          )}
        </div>

        {/* Filters */}
        <div className="space-y-2">
          {/* JLPT tabs */}
          <div className="flex gap-1 overflow-x-auto">
            {JLPT_LEVELS.map((level) => (
              <button
                key={level}
                onClick={() => setJlptFilter(level)}
                className={`px-3 py-1 rounded-full text-xs whitespace-nowrap transition-colors ${
                  jlptFilter === level
                    ? 'bg-amber-600 text-white'
                    : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700'
                }`}
              >
                {level}
              </button>
            ))}
          </div>

          {/* False friend toggle */}
          <button
            onClick={() => setShowFalseFriendsOnly(!showFalseFriendsOnly)}
            className={`px-3 py-1 rounded-full text-xs transition-colors ${
              showFalseFriendsOnly
                ? 'bg-red-700 text-red-100'
                : 'bg-zinc-800 text-zinc-500 hover:bg-zinc-700'
            }`}
          >
            ⚠️ 仅显示假朋友
          </button>
        </div>

        {/* Vocabulary list */}
        {filtered.length === 0 ? (
          <Card className="text-center py-12 space-y-3">
            <p className="text-4xl">🔍</p>
            <p className="text-zinc-400">没有找到匹配的词汇</p>
            <p className="text-xs text-zinc-600">试试调整搜索词或筛选条件</p>
          </Card>
        ) : (
          <div className="space-y-2">
            {filtered.map((vocab) => {
              const isExpanded = expandedId === vocab.id;
              const isInSrs = srsVocabIds.has(vocab.id) || addedToSrs.has(vocab.id);
              const isAdding = addingToSrs.has(vocab.id);

              return (
                <Card
                  key={vocab.id}
                  hover
                  className="cursor-pointer"
                  onClick={() => setExpandedId(isExpanded ? null : vocab.id)}
                >
                  <div className="space-y-2">
                    {/* Main row */}
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-lg font-bold text-zinc-100">
                            {vocab.kanji || vocab.kana}
                          </span>
                          {vocab.kanji && (
                            <span className="text-sm text-zinc-400">{vocab.kana}</span>
                          )}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSpeak(vocab.kana);
                            }}
                            className="text-zinc-500 hover:text-amber-400 text-sm"
                            title="发音"
                          >
                            🔊
                          </button>
                        </div>
                        <div className="flex items-center gap-2 mt-1 flex-wrap">
                          {vocab.chineseDefinitions?.[0] && (
                            <span className="text-sm text-amber-400">{vocab.chineseDefinitions[0]}</span>
                          )}
                          {vocab.englishDefinitions[0] && (
                            <span className="text-xs text-zinc-500">{vocab.englishDefinitions[0]}</span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        {vocab.jlptLevel && (
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-zinc-700 text-zinc-400">
                            {vocab.jlptLevel}
                          </span>
                        )}
                        {vocab.falseFriend && (
                          <span className="text-sm" title={`假朋友: ${vocab.falseFriend.note}`}>
                            ⚠️
                          </span>
                        )}
                        {vocab.isCommon && (
                          <span className="text-xs text-amber-600" title="常用词">
                            ★
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Parts of speech */}
                    {vocab.partsOfSpeech.length > 0 && (
                      <div className="flex gap-1 flex-wrap">
                        {vocab.partsOfSpeech.map((pos) => (
                          <span
                            key={pos}
                            className="px-1.5 py-0.5 rounded text-[10px] bg-zinc-800 text-zinc-500"
                          >
                            {pos}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Expanded detail */}
                    {isExpanded && (
                      <div className="border-t border-zinc-800 pt-3 space-y-3" onClick={(e) => e.stopPropagation()}>
                        {/* All definitions */}
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div>
                            <p className="text-zinc-500 mb-1">中文释义</p>
                            {vocab.chineseDefinitions?.length ? (
                              vocab.chineseDefinitions.map((d, i) => (
                                <p key={i} className="text-zinc-300">
                                  {d}
                                </p>
                              ))
                            ) : (
                              <p className="text-zinc-600">暂无</p>
                            )}
                          </div>
                          <div>
                            <p className="text-zinc-500 mb-1">English</p>
                            {vocab.englishDefinitions.length > 0 ? (
                              vocab.englishDefinitions.map((d, i) => (
                                <p key={i} className="text-zinc-300">
                                  {d}
                                </p>
                              ))
                            ) : (
                              <p className="text-zinc-600">N/A</p>
                            )}
                          </div>
                        </div>

                        {/* Tags */}
                        {vocab.tags.length > 0 && (
                          <div className="flex gap-1 flex-wrap">
                            {vocab.tags.map((tag) => (
                              <span
                                key={tag}
                                className="px-1.5 py-0.5 rounded text-[10px] bg-zinc-800 text-zinc-500"
                              >
                                #{tag}
                              </span>
                            ))}
                          </div>
                        )}

                        {/* False friend warning */}
                        {vocab.falseFriend && (
                          <div className="bg-red-900/30 border border-red-800 rounded-lg p-3 space-y-1">
                            <p className="text-xs font-medium text-red-400">
                              ⚠️ 中日假朋友警告
                            </p>
                            <p className="text-xs text-zinc-300">
                              中文「{vocab.falseFriend.chineseWord}」= {vocab.falseFriend.chineseMeaning}
                            </p>
                            <p className="text-xs text-zinc-400">{vocab.falseFriend.note}</p>
                          </div>
                        )}

                        {/* Actions */}
                        <div className="flex gap-2">
                          <Button
                            variant={isInSrs ? 'ghost' : 'primary'}
                            size="sm"
                            disabled={isInSrs || isAdding}
                            onClick={() => handleAddToSrs(vocab)}
                          >
                            {isInSrs ? '✓ 已加入复习' : isAdding ? '添加中...' : '+ 加入 SRS 复习'}
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        )}

        {/* Stats bar */}
        {vocabList.length > 0 && (
          <div className="fixed bottom-14 left-0 right-0 pointer-events-none">
            <div className="max-w-md mx-auto px-4 pb-2">
              <div className="bg-zinc-900/90 border border-zinc-800 rounded-lg px-4 py-2 flex items-center justify-between text-xs text-zinc-500 pointer-events-auto">
                <span>
                  N5: {vocabList.filter((v) => v.jlptLevel === 'N5').length}
                </span>
                <span>
                  N4: {vocabList.filter((v) => v.jlptLevel === 'N4').length}
                </span>
                <span>
                  N3: {vocabList.filter((v) => v.jlptLevel === 'N3').length}
                </span>
                <span>
                  假朋友: {vocabList.filter((v) => !!v.falseFriend).length}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
