'use client';

import { useState, useCallback } from 'react';
import type { Kana } from '@/db/types';
import { useTts } from '@/lib/hooks/useTts';
import { getBasicHiragana, getBasicKatakana } from '@/lib/data/kana-data';

type KanaType = 'hiragana' | 'katakana' | 'both';

interface KanaTableProps {
  onSelectKana?: (kana: Kana) => void;
  activeKanaId?: string;
}

export function KanaTable({ onSelectKana, activeKanaId }: KanaTableProps) {
  const [filter, setFilter] = useState<KanaType>('hiragana');
  const { speak } = useTts();

  const kanaList =
    filter === 'hiragana'
      ? getBasicHiragana()
      : filter === 'katakana'
        ? getBasicKatakana()
        : [...getBasicHiragana(), ...getBasicKatakana()];

  // Group by row
  const rows: Record<string, Kana[]> = {};
  for (const k of kanaList) {
    if (!rows[k.group]) rows[k.group] = [];
    rows[k.group].push(k);
  }

  const handleKanaClick = useCallback(
    (kana: Kana) => {
      speak(kana.character);
      onSelectKana?.(kana);
    },
    [speak, onSelectKana]
  );

  return (
    <div className="space-y-4">
      {/* Filter tabs */}
      <div className="flex gap-2">
        {(
          [
            { value: 'hiragana', label: '平假名' },
            { value: 'katakana', label: '片假名' },
          ] as const
        ).map(({ value, label }) => (
          <button
            key={value}
            onClick={() => setFilter(value)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
              filter === value
                ? 'bg-indigo-600 text-white'
                : 'bg-zinc-800 text-zinc-400 hover:text-zinc-200'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <div className="grid grid-cols-5 gap-1 min-w-[320px]">
          {/* Header row */}
          {['a', 'i', 'u', 'e', 'o'].map((col) => (
            <div
              key={col}
              className="text-center text-xs text-zinc-600 py-1 font-mono"
            >
              {col}
            </div>
          ))}

          {/* Kana rows */}
          {Object.entries(rows).map(([group, items]) => (
            <div key={group} className="contents">
              {['a', 'i', 'u', 'e', 'o'].map((_col, colIdx) => {
                const kana = items[colIdx];
                if (!kana) {
                  return <div key={colIdx} className="p-2" />;
                }
                const isActive = kana.id === activeKanaId;
                return (
                  <button
                    key={kana.id}
                    onClick={() => handleKanaClick(kana)}
                    className={`p-2 rounded-lg text-center transition-all cursor-pointer ${
                      isActive
                        ? 'bg-indigo-600/30 ring-1 ring-indigo-500 scale-110 z-10'
                        : 'hover:bg-zinc-800 hover:scale-105'
                    }`}
                    title={`${kana.character} (${kana.romanji})`}
                  >
                    <span className="text-xl font-light text-zinc-100">
                      {kana.character}
                    </span>
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Tap hint */}
      <p className="text-center text-xs text-zinc-600">
        点击假名听发音
      </p>
    </div>
  );
}
