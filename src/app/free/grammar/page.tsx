'use client';

import { useState, useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import Link from 'next/link';
import { db } from '@/db/database';
import type { GrammarPoint } from '@/db/types';
import { createGrammarCard } from '@/lib/srs/scheduler';
import { Card } from '@/components/ui/Card';
import { StructureBar } from '@/components/grammar/StructureBar';

const DIFFICULTIES = ['全部', 'N5', 'N4', 'N3'] as const;

export default function GrammarPage() {
  const grammarList = useLiveQuery(() => db.grammar.toArray(), []);

  const [search, setSearch] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState<string>('全部');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [addingToSrs, setAddingToSrs] = useState<Set<string>>(new Set());
  const [addedToSrs, setAddedToSrs] = useState<Set<string>>(new Set());

  // Filter
  const filtered = useMemo(() => {
    if (!grammarList) return [];
    let result = [...grammarList];

    if (difficultyFilter !== '全部') {
      result = result.filter((g) => g.difficulty === difficultyFilter);
    }

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      result = result.filter(
        (g) =>
          g.pattern.toLowerCase().includes(q) ||
          g.meaning.toLowerCase().includes(q) ||
          g.chineseExplanation.toLowerCase().includes(q),
      );
    }

    return result;
  }, [grammarList, search, difficultyFilter]);

  // SRS: add grammar card
  const handleAddToSrs = async (grammar: GrammarPoint) => {
    setAddingToSrs((prev) => new Set(prev).add(grammar.id));
    try {
      const card = createGrammarCard(grammar);
      await db.srsCards.add(card);
      setAddedToSrs((prev) => new Set(prev).add(grammar.id));
    } finally {
      setAddingToSrs((prev) => {
        const next = new Set(prev);
        next.delete(grammar.id);
        return next;
      });
    }
  };

  // Loading
  if (!grammarList) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <div className="animate-pulse text-zinc-500 text-sm">加载语法数据...</div>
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
            {filtered.length} / {grammarList.length} 条
          </span>
        </div>

        <div>
          <h1 className="text-2xl font-bold text-zinc-100">语法练习</h1>
          <p className="text-sm text-zinc-500 mt-1">助词、活用、句构 — 掌握日语骨架</p>
        </div>

        {/* Search */}
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="搜索句型、含义、解释..."
          className="w-full bg-zinc-800 text-zinc-200 placeholder-zinc-600 rounded-lg px-4 py-2.5 text-sm border border-zinc-700 focus:border-amber-500 focus:outline-none"
        />

        {/* Difficulty filter pills */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {DIFFICULTIES.map((d) => (
            <button
              key={d}
              onClick={() => setDifficultyFilter(d)}
              className={`px-3 py-1 rounded-full text-xs whitespace-nowrap transition-colors ${
                difficultyFilter === d
                  ? 'bg-amber-600 text-white'
                  : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700'
              }`}
            >
              {d}
            </button>
          ))}
        </div>

        {/* Grammar list */}
        {filtered.length === 0 ? (
          <Card>
            <p className="text-zinc-500 text-sm text-center py-4">
              {grammarList.length === 0
                ? '暂无语法数据，请先启动应用加载种子数据。'
                : '没有匹配的语法点'}
            </p>
          </Card>
        ) : (
          <div className="space-y-2">
            {filtered.map((grammar) => {
              const isExpanded = expandedId === grammar.id;
              const isAdded = addedToSrs.has(grammar.id);
              const isAdding = addingToSrs.has(grammar.id);

              return (
                <Card
                  key={grammar.id}
                  hover
                  onClick={() => setExpandedId(isExpanded ? null : grammar.id)}
                >
                  {/* Card header — always visible */}
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <h3 className="text-base font-bold text-amber-400 truncate">
                          {grammar.pattern}
                        </h3>
                        <p className="text-xs text-zinc-400 mt-0.5">{grammar.meaning}</p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-500">
                          {grammar.difficulty}
                        </span>
                        <span className="text-zinc-600 text-xs">
                          {isExpanded ? '▲' : '▼'}
                        </span>
                      </div>
                    </div>

                    {/* Structure preview */}
                    <StructureBar parts={grammar.structure.parts} />
                  </div>

                  {/* Expanded content */}
                  {isExpanded && (
                    <div
                      className="border-t border-zinc-800 pt-3 mt-3 space-y-3"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {/* Chinese explanation */}
                      <div>
                        <h4 className="text-xs font-semibold text-zinc-500 mb-1">中文解释</h4>
                        <p className="text-sm text-zinc-300 leading-relaxed whitespace-pre-wrap">
                          {grammar.chineseExplanation}
                        </p>
                      </div>

                      {/* English explanation */}
                      <div>
                        <h4 className="text-xs font-semibold text-zinc-500 mb-1">English</h4>
                        <p className="text-sm text-zinc-400 leading-relaxed">
                          {grammar.englishExplanation}
                        </p>
                      </div>

                      {/* Examples */}
                      <div>
                        <h4 className="text-xs font-semibold text-zinc-500 mb-2">
                          例句 ({grammar.examples.length})
                        </h4>
                        <div className="space-y-2">
                          {grammar.examples.map((ex, i) => (
                            <div
                              key={i}
                              className="bg-zinc-800/50 rounded-lg p-2.5 border border-zinc-800"
                            >
                              <p className="text-sm text-zinc-200 font-medium">{ex.japanese}</p>
                              <p className="text-xs text-zinc-500 mt-0.5">{ex.reading}</p>
                              <p className="text-xs text-zinc-400 mt-1">{ex.chinese}</p>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Chinese comparison note */}
                      {grammar.chineseComparison && (
                        <div>
                          <h4 className="text-xs font-semibold text-amber-500 mb-1">🇨🇳 中日对比</h4>
                          <p className="text-sm text-zinc-300 bg-amber-500/5 border border-amber-500/20 rounded-lg p-2.5">
                            {grammar.chineseComparison}
                          </p>
                        </div>
                      )}

                      {/* Related grammar points */}
                      {grammar.relatedPoints.length > 0 && (
                        <div>
                          <h4 className="text-xs font-semibold text-zinc-500 mb-1">关联语法点</h4>
                          <div className="flex flex-wrap gap-1">
                            {grammar.relatedPoints.map((ref) => (
                              <span
                                key={ref}
                                className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-500"
                              >
                                {ref}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* SRS add button */}
                      <button
                        onClick={() => handleAddToSrs(grammar)}
                        disabled={isAdded || isAdding}
                        className={`w-full py-2 rounded-lg text-sm font-medium transition-colors ${
                          isAdded
                            ? 'bg-emerald-900/30 text-emerald-400 border border-emerald-800 cursor-default'
                            : isAdding
                              ? 'bg-amber-900/30 text-amber-400 border border-amber-800 cursor-wait'
                              : 'bg-indigo-600 hover:bg-indigo-500 text-white'
                        }`}
                      >
                        {isAdded ? '✓ 已加入复习' : isAdding ? '添加中...' : '+ 加入 SRS 复习'}
                      </button>
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
