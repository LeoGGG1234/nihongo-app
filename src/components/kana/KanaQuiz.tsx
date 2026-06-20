'use client';

import { useState, useCallback, useMemo, useEffect } from 'react';
import type { Kana } from '@/db/types';
import { getBasicHiragana, getBasicKatakana, allKana } from '@/lib/data/kana-data';
import { useTts } from '@/lib/hooks/useTts';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

type QuizMode = 'kana-to-romaji' | 'romaji-to-kana' | 'sound-to-kana';
type KanaType = 'hiragana' | 'katakana';

interface KanaQuizProps {
  onComplete?: (score: number, total: number) => void;
  questionCount?: number;
}

function shuffleArray<T>(arr: T[]): T[] {
  const shuffled = [...arr];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export function KanaQuiz({ onComplete, questionCount = 10 }: KanaQuizProps) {
  const { speak } = useTts();
  const [mode, setMode] = useState<QuizMode>('kana-to-romaji');
  const [kanaType, setKanaType] = useState<KanaType>('hiragana');
  const [started, setStarted] = useState(false);
  const [currentQ, setCurrentQ] = useState(0);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [finished, setFinished] = useState(false);

  // Generate questions
  const questions = useMemo(() => {
    const pool = kanaType === 'hiragana' ? getBasicHiragana() : getBasicKatakana();
    const selected = shuffleArray(pool).slice(0, questionCount);

    return selected.map((kana) => {
      // Generate 4 options (incorrect ones)
      const allOthers = allKana.filter(
        (k) => k.type === kanaType && k.id !== kana.id
      );
      const distractors = shuffleArray(allOthers).slice(0, 3);
      const options = shuffleArray([kana, ...distractors]);

      return { correct: kana, options };
    });
  }, [kanaType, questionCount]);

  const current = questions[currentQ];

  const handleStart = () => {
    setStarted(true);
    setCurrentQ(0);
    setScore(0);
    setSelected(null);
    setIsCorrect(null);
    setFinished(false);
  };

  const handleAnswer = useCallback(
    (kanaId: string) => {
      if (selected !== null) return; // Already answered

      setSelected(kanaId);
      const correct = kanaId === current.correct.id;
      setIsCorrect(correct);

      if (correct) {
        setScore((s) => s + 1);
      }

      // Speak the correct answer
      speak(current.correct.character);
    },
    [selected, current, speak]
  );

  const handleNext = useCallback(() => {
    if (currentQ + 1 >= questions.length) {
      setFinished(true);
      onComplete?.(score, questions.length);
    } else {
      setCurrentQ((q) => q + 1);
      setSelected(null);
      setIsCorrect(null);
    }
  }, [currentQ, questions.length, score, isCorrect, onComplete]);

  // Auto-advance after 1.5s on correct answer
  useEffect(() => {
    if (isCorrect && selected) {
      const timer = setTimeout(handleNext, 800);
      return () => clearTimeout(timer);
    }
  }, [isCorrect, selected, handleNext]);

  const modeLabels: Record<QuizMode, string> = {
    'kana-to-romaji': '看假名 → 选罗马字',
    'romaji-to-kana': '看罗马字 → 选假名',
    'sound-to-kana': '听发音 → 选假名',
  };

  // Setup screen
  if (!started) {
    return (
      <Card className="max-w-md mx-auto text-center space-y-6">
        <h3 className="text-lg font-medium text-zinc-200">假名测验</h3>

        {/* Kana type */}
        <div className="space-y-2">
          <p className="text-sm text-zinc-500">选择假名类型</p>
          <div className="flex gap-2 justify-center">
            {(['hiragana', 'katakana'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setKanaType(t)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                  kanaType === t
                    ? 'bg-indigo-600 text-white'
                    : 'bg-zinc-800 text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {t === 'hiragana' ? '平假名' : '片假名'}
              </button>
            ))}
          </div>
        </div>

        {/* Quiz mode */}
        <div className="space-y-2">
          <p className="text-sm text-zinc-500">选择测验模式</p>
          <div className="flex flex-col gap-2">
            {(Object.entries(modeLabels) as [QuizMode, string][]).map(
              ([m, label]) => (
                <button
                  key={m}
                  onClick={() => setMode(m)}
                  className={`px-4 py-2 rounded-lg text-sm transition-colors cursor-pointer ${
                    mode === m
                      ? 'bg-indigo-600 text-white'
                      : 'bg-zinc-800 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {label}
                </button>
              )
            )}
          </div>
        </div>

        <Button variant="primary" size="lg" onClick={handleStart}>
          开始测验 ({questionCount}题)
        </Button>
      </Card>
    );
  }

  // Finished screen
  if (finished) {
    const percentage = Math.round((score / questions.length) * 100);
    const isPerfect = score === questions.length;
    return (
      <Card className="max-w-md mx-auto text-center space-y-4">
        <div className="text-6xl">{isPerfect ? '🎉' : '📝'}</div>
        <h3 className="text-xl font-medium text-zinc-200">
          {isPerfect ? '完美！满分通过！' : '测验完成'}
        </h3>
        <div className="text-4xl font-bold text-indigo-400">
          {score} / {questions.length}
        </div>
        <div className="text-sm text-zinc-500">{percentage}% 正确率</div>
        <div className="flex gap-3 justify-center">
          <Button variant="secondary" onClick={handleStart}>
            再来一次
          </Button>
          <Button variant="primary" onClick={() => setStarted(false)}>
            返回设置
          </Button>
        </div>
      </Card>
    );
  }

  // Question screen
  const progress = ((currentQ + 1) / questions.length) * 100;

  return (
    <div className="max-w-md mx-auto space-y-6">
      {/* Progress bar */}
      <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden">
        <div
          className="h-full bg-indigo-500 rounded-full transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>
      <p className="text-center text-sm text-zinc-500">
        第 {currentQ + 1} / {questions.length} 题 · 得分 {score}
      </p>

      {/* Question */}
      <div className="text-center space-y-2">
        {mode === 'sound-to-kana' ? (
          <button
            onClick={() => speak(current.correct.character)}
            className="text-2xl text-zinc-300 hover:text-zinc-100 transition-colors cursor-pointer"
          >
            🔊 点击听发音
          </button>
        ) : mode === 'kana-to-romaji' ? (
          <span className="text-6xl font-light text-zinc-100">
            {current.correct.character}
          </span>
        ) : (
          <span className="text-3xl font-mono text-indigo-400">
            {current.correct.romanji}
          </span>
        )}
      </div>

      {/* Options */}
      <div className="grid grid-cols-2 gap-3">
        {current.options.map((opt) => {
          const isSelected = selected === opt.id;
          const isCorrectOption = opt.id === current.correct.id;
          let borderClass = 'border-zinc-800 hover:border-zinc-700';
          if (isSelected) {
            borderClass = isCorrectOption
              ? 'border-green-500 bg-green-500/10 ring-1 ring-green-500'
              : 'border-red-500 bg-red-500/10 ring-1 ring-red-500';
          } else if (selected !== null && isCorrectOption) {
            borderClass = 'border-green-500 bg-green-500/10';
          }

          return (
            <button
              key={opt.id}
              onClick={() => handleAnswer(opt.id)}
              disabled={selected !== null}
              className={`p-4 rounded-xl border-2 text-center transition-all cursor-pointer disabled:cursor-default ${borderClass}`}
            >
              <span className="text-2xl font-light text-zinc-100">
                {mode === 'kana-to-romaji'
                  ? opt.romanji
                  : opt.character}
              </span>
            </button>
          );
        })}
      </div>

      {/* Next button (shown on wrong answer) */}
      {selected !== null && !isCorrect && (
        <div className="text-center space-y-3">
          <p className="text-sm text-zinc-500">
            正确答案：
            <span className="text-green-400 font-medium">
              {mode === 'kana-to-romaji'
                ? current.correct.romanji
                : current.correct.character}
            </span>
          </p>
          <Button variant="secondary" onClick={handleNext}>
            下一题
          </Button>
        </div>
      )}
    </div>
  );
}
