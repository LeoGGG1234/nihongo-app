'use client';

import { useState, useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { db } from '@/db/database';
import type { ReadingPassage } from '@/db/types';
import { Card } from '@/components/ui/Card';

/**
 * Replace kanji sequences in text using the furiganaMap.
 * Outputs 「漢字(かんじ)」when furigana is enabled, raw text otherwise.
 */
function renderWithFurigana(text: string, furiganaMap: Record<string, string>, showFurigana: boolean): string {
  if (!showFurigana) return text;

  // Match CJK characters (kanji)
  let result = '';
  let i = 0;
  while (i < text.length) {
    const char = text[i];
    if (/[一-鿿]/.test(char)) {
      // Try matching the longest kanji sequence from furiganaMap
      let matched = false;
      // Sort keys by length descending for longest match
      const keys = Object.keys(furiganaMap).sort((a, b) => b.length - a.length);
      for (const key of keys) {
        if (text.startsWith(key, i)) {
          result += `${key}(${furiganaMap[key]})`;
          i += key.length;
          matched = true;
          break;
        }
      }
      if (!matched) {
        result += char;
        i++;
      }
    } else {
      result += char;
      i++;
    }
  }
  return result;
}

export default function ReadingDetailPage() {
  const { id } = useParams<{ id: string }>();
  const passage = useLiveQuery(() => db.readingPassages.get(id), [id]);

  const [showFurigana, setShowFurigana] = useState(true);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const renderedContent = useMemo(() => {
    if (!passage) return '';
    return renderWithFurigana(passage.content, passage.furiganaMap, showFurigana);
  }, [passage, showFurigana]);

  const score = useMemo(() => {
    if (!passage || !submitted) return null;
    let correct = 0;
    for (const q of passage.questions) {
      if (selectedAnswers[q.id] === q.correctIndex) correct++;
    }
    return { correct, total: passage.questions.length };
  }, [passage, submitted, selectedAnswers]);

  // Loading
  if (!passage) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <div className="animate-pulse text-zinc-500 text-sm">加载文章...</div>
      </div>
    );
  }

  // Not found
  if (passage === undefined) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <Card>
          <p className="text-zinc-400 text-sm text-center">文章不存在</p>
          <Link href="/free/reading" className="text-amber-400 hover:text-amber-300 text-sm block text-center mt-2">
            ← 返回阅读列表
          </Link>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950">
      <div className="max-w-md mx-auto px-4 py-6 pb-24 space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <Link href="/free/reading" className="text-zinc-500 hover:text-zinc-300 text-sm transition-colors">
            ← 返回
          </Link>
          <div className="flex items-center gap-2">
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-500">
              {passage.level}
            </span>
            <span className="text-xs text-zinc-600">{passage.vocabulary.length} 生词</span>
          </div>
        </div>

        {/* Title */}
        <div>
          <h1 className="text-xl font-bold text-zinc-100">{passage.title}</h1>
          <p className="text-sm text-zinc-500 mt-0.5">{passage.titleZh}</p>
        </div>

        {/* Furigana toggle */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowFurigana(!showFurigana)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              showFurigana
                ? 'bg-amber-600/20 text-amber-400 border border-amber-600/30'
                : 'bg-zinc-800 text-zinc-400 border border-zinc-700'
            }`}
          >
            {showFurigana ? '振仮名 ON' : '振仮名 OFF'}
          </button>
        </div>

        {/* Passage content */}
        <Card>
          <p className="text-sm text-zinc-200 leading-7 whitespace-pre-wrap">
            {renderedContent}
          </p>
        </Card>

        {/* Vocabulary */}
        <div>
          <h2 className="text-base font-bold text-zinc-100 mb-2">📝 生词表</h2>
          <div className="space-y-1.5">
            {passage.vocabulary.map((v) => (
              <div
                key={v.index}
                className="flex items-center justify-between bg-zinc-800/50 rounded-lg px-3 py-2 border border-zinc-800"
              >
                <div>
                  <span className="text-sm text-zinc-200 font-medium">{v.word}</span>
                  <span className="text-xs text-zinc-500 ml-2">{v.reading}</span>
                </div>
                <span className="text-xs text-zinc-400">{v.meaning}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Comprehension Questions */}
        <div>
          <h2 className="text-base font-bold text-zinc-100 mb-3">❓ 阅读理解</h2>
          <div className="space-y-4">
            {passage.questions.map((q, qi) => (
              <Card key={q.id}>
                <p className="text-sm text-zinc-200 font-medium mb-2">
                  {qi + 1}. {q.question}
                </p>
                <div className="space-y-1.5">
                  {q.options.map((opt, oi) => {
                    const isSelected = selectedAnswers[q.id] === oi;
                    const isCorrect = oi === q.correctIndex;
                    const showResult = submitted;

                    let btnClass = 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700';
                    if (showResult && isCorrect) {
                      btnClass = 'bg-emerald-900/30 text-emerald-400 border border-emerald-700';
                    } else if (showResult && isSelected && !isCorrect) {
                      btnClass = 'bg-red-900/30 text-red-400 border border-red-700';
                    } else if (!showResult && isSelected) {
                      btnClass = 'bg-amber-600/20 text-amber-300 border border-amber-600/30';
                    }

                    return (
                      <button
                        key={oi}
                        onClick={() => {
                          if (!submitted) {
                            setSelectedAnswers((prev) => ({ ...prev, [q.id]: oi }));
                          }
                        }}
                        disabled={submitted}
                        className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${btnClass}`}
                      >
                        {String.fromCharCode(65 + oi)}. {opt}
                      </button>
                    );
                  })}
                </div>
                {submitted && (
                  <p className="text-xs text-zinc-500 mt-2 border-t border-zinc-800 pt-2">
                    {q.explanation}
                  </p>
                )}
              </Card>
            ))}
          </div>
        </div>

        {/* Submit / Score */}
        {!submitted ? (
          <button
            onClick={() => setSubmitted(true)}
            disabled={Object.keys(selectedAnswers).length < passage.questions.length}
            className="w-full py-3 rounded-lg text-sm font-medium bg-amber-600 hover:bg-amber-500 text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {Object.keys(selectedAnswers).length < passage.questions.length
              ? `已答 ${Object.keys(selectedAnswers).length} / ${passage.questions.length} 题`
              : '提交答案'}
          </button>
        ) : (
          <Card>
            <div className="text-center space-y-2">
              <p className="text-2xl font-bold text-amber-400">
                {score!.correct} / {score!.total}
              </p>
              <p className="text-sm text-zinc-400">
                {score!.correct === score!.total
                  ? '🎉 全部正确！'
                  : score!.correct >= score!.total / 2
                    ? '👍 不错，继续努力！'
                    : '📖 再读一遍试试？'}
              </p>
              <button
                onClick={() => {
                  setSubmitted(false);
                  setSelectedAnswers({});
                }}
                className="text-xs text-amber-400 hover:text-amber-300 transition-colors mt-1"
              >
                重新作答
              </button>
            </div>
          </Card>
        )}

        {/* Source */}
        {passage.source && (
          <p className="text-[10px] text-zinc-700 text-center">来源: {passage.source}</p>
        )}
      </div>
    </div>
  );
}
