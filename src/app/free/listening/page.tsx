'use client';

import { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/db/database';
import type { ListeningExercise } from '@/db/types';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useTts } from '@/lib/hooks/useTts';
import { DEFAULT_USER_ID, XP } from '@/lib/constants';
import Link from 'next/link';

// ─── Types ───────────────────────────────────────────────

type Phase = 'select' | 'session' | 'complete';
type ExerciseType = ListeningExercise['type'];

interface ExerciseResult {
  id: string;
  correct: boolean;
  userAnswer: string;
}

const EXERCISE_TYPE_INFO: Record<
  ExerciseType,
  { icon: string; title: string; desc: string }
> = {
  dictation: {
    icon: '✍️',
    title: '听写练习',
    desc: '听日语发音，输入对应的假名',
  },
  discrimination: {
    icon: '👂',
    title: '辨音训练',
    desc: '从相似发音中选出正确的选项',
  },
  number: {
    icon: '🔢',
    title: '数字听力',
    desc: '听数字、时间、价格，选出正确答案',
  },
};

const SESSION_SIZE = 10;

/** Fisher-Yates shuffle */
function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ─── Page ─────────────────────────────────────────────────

export default function ListeningFreePage() {
  const { speak, stop, isSpeaking, isSupported } = useTts();
  const allExercises = useLiveQuery(() => db.listeningExercises.toArray(), []);

  // Phase state
  const [phase, setPhase] = useState<Phase>('select');
  const [selectedType, setSelectedType] = useState<ExerciseType | null>(null);
  const [sessionExercises, setSessionExercises] = useState<ListeningExercise[]>(
    [],
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [typedAnswer, setTypedAnswer] = useState('');
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [results, setResults] = useState<ExerciseResult[]>([]);

  const inputRef = useRef<HTMLInputElement>(null);
  const ttsTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  const currentExercise = sessionExercises[currentIndex] ?? null;
  const isLastExercise = currentIndex >= sessionExercises.length - 1;

  // Counts per type for the select screen
  const countsByType = useMemo(() => {
    if (!allExercises) return null;
    const counts: Record<ExerciseType, { total: number; n5: number; n4: number }> = {
      dictation: { total: 0, n5: 0, n4: 0 },
      discrimination: { total: 0, n5: 0, n4: 0 },
      number: { total: 0, n5: 0, n4: 0 },
    };
    for (const ex of allExercises) {
      counts[ex.type].total++;
      if (ex.level === 'N5') counts[ex.type].n5++;
      else if (ex.level === 'N4') counts[ex.type].n4++;
    }
    return counts;
  }, [allExercises]);

  // ── Start Session ──────────────────────────────────

  const startSession = useCallback(
    (type: ExerciseType) => {
      if (!allExercises) return;
      const pool = allExercises.filter((e) => e.type === type);
      const selected = shuffle(pool).slice(0, SESSION_SIZE);
      setSelectedType(type);
      setSessionExercises(selected);
      setCurrentIndex(0);
      setSubmitted(false);
      setTypedAnswer('');
      setSelectedOption(null);
      setResults([]);
      setPhase('session');
    },
    [allExercises],
  );

  // ── Auto-play audio ────────────────────────────────

  useEffect(() => {
    if (phase !== 'session' || !currentExercise) return;
    // Small delay to avoid double-fire from React StrictMode
    ttsTimerRef.current = setTimeout(() => {
      speak(currentExercise.audioText, currentExercise.ttsRate);
    }, 350);
    return () => clearTimeout(ttsTimerRef.current);
  }, [currentExercise?.id, phase]); // eslint-disable-line react-hooks/exhaustive-deps

  // Focus input for dictation exercises
  useEffect(() => {
    if (
      phase === 'session' &&
      currentExercise?.type === 'dictation' &&
      !submitted &&
      inputRef.current
    ) {
      inputRef.current.focus();
    }
  }, [currentExercise?.id, submitted, phase]);

  // ── Answer Handling ────────────────────────────────

  const checkDictationAnswer = useCallback(
    (exercise: ListeningExercise, answer: string): boolean => {
      const normalized = answer.trim().normalize('NFKC');
      if (normalized === exercise.correctAnswer!.normalize('NFKC')) return true;
      if (exercise.acceptedAnswers) {
        return exercise.acceptedAnswers.some(
          (a) => a.normalize('NFKC') === normalized,
        );
      }
      return false;
    },
    [],
  );

  const handleSubmitDictation = useCallback(() => {
    if (!currentExercise || submitted) return;
    const isCorrect = checkDictationAnswer(currentExercise, typedAnswer);
    setResults((prev) => [
      ...prev,
      {
        id: currentExercise.id,
        correct: isCorrect,
        userAnswer: typedAnswer.trim(),
      },
    ]);
    setSubmitted(true);
  }, [currentExercise, submitted, typedAnswer, checkDictationAnswer]);

  const handleSelectOption = useCallback(
    (optionIndex: number) => {
      if (!currentExercise || submitted) return;
      const isCorrect = optionIndex === currentExercise.correctIndex;
      setSelectedOption(optionIndex);
      setResults((prev) => [
        ...prev,
        {
          id: currentExercise.id,
          correct: isCorrect,
          userAnswer: currentExercise.options?.[optionIndex] ?? String(optionIndex),
        },
      ]);
      setSubmitted(true);
    },
    [currentExercise, submitted],
  );

  const handleNext = useCallback(() => {
    if (isLastExercise) {
      // Persist XP before showing complete screen
      const correctCount = results.filter((r) => r.correct).length;
      const xpEarned =
        correctCount * XP.LISTENING_EXERCISE_CORRECT + XP.COMPLETE_LISTENING;
      persistXp(xpEarned);
      setPhase('complete');
    } else {
      setCurrentIndex((prev) => prev + 1);
      setSubmitted(false);
      setTypedAnswer('');
      setSelectedOption(null);
    }
  }, [isLastExercise, results]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (submitted) {
        if (e.key === 'Enter') handleNext();
        return;
      }
      if (currentExercise?.type === 'dictation' && e.key === 'Enter') {
        e.preventDefault();
        if (typedAnswer.trim()) handleSubmitDictation();
      }
    },
    [submitted, currentExercise, typedAnswer, handleSubmitDictation, handleNext],
  );

  // ── Loading ────────────────────────────────────────

  if (!allExercises || !countsByType) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <div className="animate-pulse text-zinc-500 text-sm">
          加载听力数据...
        </div>
      </div>
    );
  }

  // ── Select Phase ───────────────────────────────────

  if (phase === 'select') {
    const types = Object.keys(EXERCISE_TYPE_INFO) as ExerciseType[];

    return (
      <div className="min-h-screen bg-zinc-950">
        <div className="max-w-md mx-auto px-4 py-6 pb-24 space-y-4">
          {/* Header */}
          <Link
            href="/free"
            className="text-zinc-500 hover:text-zinc-300 text-sm transition-colors"
          >
            ← 自由练习
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-zinc-100">听力训练</h1>
            <p className="text-sm text-zinc-500 mt-1">
              听写 · 辨音 · 数字 — 三种模式训练日语听力
            </p>
          </div>

          {/* TTS warning */}
          {!isSupported && (
            <Card className="border-amber-800 bg-amber-900/10">
              <p className="text-sm text-amber-400">
                ⚠️ 您的浏览器不支持语音合成，听力功能可能无法正常使用。
              </p>
            </Card>
          )}

          {/* Exercise type cards */}
          <div className="space-y-3">
            {types.map((type) => {
              const info = EXERCISE_TYPE_INFO[type];
              const count = countsByType[type];
              return (
                <button
                  key={type}
                  onClick={() => startSession(type)}
                  className="w-full cursor-pointer text-left"
                >
                  <Card hover>
                    <div className="flex items-start gap-3">
                      <span className="text-3xl shrink-0">{info.icon}</span>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-base font-bold text-zinc-100">
                          {info.title}
                        </h3>
                        <p className="text-sm text-zinc-400 mt-0.5">
                          {info.desc}
                        </p>
                        <div className="flex items-center gap-2 mt-2">
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-500">
                            {count.total} 题
                          </span>
                          <span className="text-[10px] text-zinc-600">
                            N5×{count.n5} · N4×{count.n4}
                          </span>
                        </div>
                      </div>
                      <span className="text-zinc-600 text-lg shrink-0">→</span>
                    </div>
                  </Card>
                </button>
              );
            })}
          </div>

          {/* Empty state */}
          {types.every((t) => countsByType[t].total === 0) && (
            <Card>
              <p className="text-zinc-500 text-sm text-center py-4">
                暂无听力练习题，请先启动应用加载种子数据。
              </p>
            </Card>
          )}
        </div>
      </div>
    );
  }

  // ── Session Phase ──────────────────────────────────

  if (phase === 'session' && currentExercise) {
    const isDictation = currentExercise.type === 'dictation';
    const canSubmit = isDictation
      ? typedAnswer.trim().length > 0
      : selectedOption !== null;

    return (
      <div
        className="min-h-screen bg-zinc-950"
        onKeyDown={handleKeyDown}
        tabIndex={0}
      >
        <div className="max-w-md mx-auto px-4 py-6 pb-24 space-y-4">
          {/* Progress */}
          <div className="flex items-center justify-between">
            <button
              onClick={() => {
                stop();
                setPhase('select');
              }}
              className="text-zinc-500 hover:text-zinc-300 text-sm transition-colors"
            >
              ← 退出
            </button>
            <div className="flex items-center gap-3">
              <span className="text-xs text-zinc-500">
                {EXERCISE_TYPE_INFO[currentExercise.type].title}
              </span>
              <span className="text-xs text-zinc-400 font-medium">
                {currentIndex + 1} / {sessionExercises.length}
              </span>
            </div>
          </div>

          {/* Progress bar */}
          <div className="bg-zinc-800 rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-amber-500 h-full rounded-full transition-all duration-300"
              style={{
                width: `${((currentIndex + 1) / sessionExercises.length) * 100}%`,
              }}
            />
          </div>

          {/* Chinese prompt */}
          <Card>
            <p className="text-sm text-zinc-300 text-center">
              {currentExercise.chineseText}
            </p>
          </Card>

          {/* Audio area */}
          <div className="flex flex-col items-center gap-3 py-6">
            <button
              onClick={() =>
                speak(currentExercise.audioText, currentExercise.ttsRate)
              }
              disabled={isSpeaking}
              className={`text-5xl transition-all duration-200 ${
                isSpeaking ? 'animate-pulse scale-110 text-amber-400' : 'text-zinc-300 hover:text-amber-400 hover:scale-105'
              }`}
            >
              🔊
            </button>
            <p className="text-xs text-zinc-600">
              {isSpeaking ? '正在播放...' : '点击播放'}
            </p>
          </div>

          {/* Answer area */}
          <div className="space-y-3">
            {!submitted ? (
              <>
                {isDictation ? (
                  /* ── Dictation input ── */
                  <div>
                    <input
                      ref={inputRef}
                      type="text"
                      lang="ja"
                      value={typedAnswer}
                      onChange={(e) => setTypedAnswer(e.target.value)}
                      placeholder="请输入听到的假名..."
                      className="w-full bg-zinc-800 text-zinc-200 placeholder-zinc-600 rounded-lg px-4 py-3 text-lg text-center border border-zinc-700 focus:border-amber-500 focus:outline-none"
                      autoFocus
                    />
                    <button
                      onClick={handleSubmitDictation}
                      disabled={!canSubmit}
                      className="w-full mt-3 py-3 rounded-lg text-sm font-medium bg-amber-600 hover:bg-amber-500 text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      检查答案
                    </button>
                  </div>
                ) : (
                  /* ── Multiple choice ── */
                  <div className="space-y-2">
                    {currentExercise.options!.map((opt, oi) => (
                      <button
                        key={oi}
                        onClick={() => handleSelectOption(oi)}
                        className={`w-full text-left px-4 py-3 rounded-lg text-sm transition-colors ${
                          selectedOption === oi
                            ? 'bg-amber-600/20 text-amber-300 border border-amber-600/30'
                            : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700 border border-zinc-700/50'
                        }`}
                      >
                        {String.fromCharCode(65 + oi)}. {opt}
                      </button>
                    ))}
                    <button
                      onClick={() => {
                        if (selectedOption !== null) handleSelectOption(selectedOption);
                      }}
                      disabled={!canSubmit}
                      className="w-full mt-3 py-3 rounded-lg text-sm font-medium bg-amber-600 hover:bg-amber-500 text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      确认答案
                    </button>
                  </div>
                )}
              </>
            ) : (
              /* ── Feedback ── */
              <div className="space-y-3">
                {isDictation ? (
                  <div
                    className={`rounded-lg p-4 text-center ${
                      results[results.length - 1]?.correct
                        ? 'bg-emerald-900/20 border border-emerald-800'
                        : 'bg-red-900/20 border border-red-800'
                    }`}
                  >
                    <p className="text-2xl mb-2">
                      {results[results.length - 1]?.correct ? '✅' : '❌'}
                    </p>
                    <p className="text-sm text-zinc-300">
                      你的答案:{' '}
                      <span
                        className={
                          results[results.length - 1]?.correct
                            ? 'text-emerald-400'
                            : 'text-red-400'
                        }
                      >
                        {results[results.length - 1]?.userAnswer || '（未作答）'}
                      </span>
                    </p>
                    {!results[results.length - 1]?.correct && (
                      <p className="text-sm text-emerald-400 mt-1">
                        正确答案: {currentExercise.correctAnswer}
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="space-y-2">
                    {currentExercise.options!.map((opt, oi) => {
                      const isCorrect = oi === currentExercise.correctIndex;
                      const isSelected = oi === selectedOption;
                      let cls = 'bg-zinc-800 text-zinc-500 border border-zinc-700/50';
                      if (isCorrect) {
                        cls =
                          'bg-emerald-900/30 text-emerald-400 border border-emerald-700';
                      } else if (isSelected && !isCorrect) {
                        cls =
                          'bg-red-900/30 text-red-400 border border-red-700';
                      }
                      return (
                        <div
                          key={oi}
                          className={`w-full text-left px-4 py-3 rounded-lg text-sm ${cls}`}
                        >
                          {String.fromCharCode(65 + oi)}. {opt}
                          {isCorrect && ' ✓'}
                          {isSelected && !isCorrect && ' ✗'}
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Note */}
                {currentExercise.note && (
                  <Card className="border-zinc-700">
                    <p className="text-xs text-zinc-400 leading-relaxed">
                      💡 {currentExercise.note}
                    </p>
                  </Card>
                )}

                {/* Next button */}
                <button
                  onClick={handleNext}
                  className="w-full py-3 rounded-lg text-sm font-medium bg-indigo-600 hover:bg-indigo-500 text-white transition-colors"
                >
                  {isLastExercise ? '查看结果' : '下一题 →'}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ── Complete Phase ─────────────────────────────────

  if (phase === 'complete') {
    const correctCount = results.filter((r) => r.correct).length;
    const total = results.length;
    const accuracy =
      total > 0 ? Math.round((correctCount / total) * 100) : 0;
    const xpEarned =
      correctCount * XP.LISTENING_EXERCISE_CORRECT + XP.COMPLETE_LISTENING;
    const typeLabel = selectedType
      ? EXERCISE_TYPE_INFO[selectedType].title
      : '练习';

    return (
      <div className="min-h-screen bg-zinc-950">
        <div className="max-w-md mx-auto px-4 py-6 pb-24 space-y-4">
          <h1 className="text-xl font-bold text-zinc-100 text-center">
            {typeLabel}完成！
          </h1>

          {/* Score */}
          <Card className="text-center py-8 space-y-3">
            <p className="text-5xl">
              {accuracy >= 90 ? '🎉' : accuracy >= 70 ? '👍' : '💪'}
            </p>
            <p className="text-3xl font-bold text-amber-400">
              {correctCount} / {total}
            </p>
            <p className="text-sm text-zinc-400">
              正确率 {accuracy}%
            </p>
            <p className="text-lg font-medium text-zinc-200">
              {accuracy === 100
                ? '全部正确！太厉害了！'
                : accuracy >= 80
                  ? '非常好，继续保持！'
                  : accuracy >= 60
                    ? '不错，多练几次会更好！'
                    : '继续加油，听力需要多练习！'}
            </p>
          </Card>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-2">
            <Card className="text-center py-3">
              <p className="text-lg font-bold text-zinc-100">{total}</p>
              <p className="text-xs text-zinc-500">总题数</p>
            </Card>
            <Card className="text-center py-3">
              <p className="text-lg font-bold text-amber-400">+{xpEarned}</p>
              <p className="text-xs text-zinc-500">获得 XP</p>
            </Card>
            <Card className="text-center py-3">
              <p className="text-lg font-bold text-emerald-400">
                {correctCount}
              </p>
              <p className="text-xs text-zinc-500">正确</p>
            </Card>
            <Card className="text-center py-3">
              <p className="text-lg font-bold text-red-400">
                {total - correctCount}
              </p>
              <p className="text-xs text-zinc-500">错误</p>
            </Card>
          </div>

          {/* Per-question results */}
          <Card className="p-4 space-y-2">
            <p className="text-xs text-zinc-500 mb-2">答题详情</p>
            {results.map((r, i) => {
              const ex = sessionExercises[i];
              if (!ex) return null;
              return (
                <div
                  key={r.id}
                  className="flex items-center gap-2 text-sm"
                >
                  <span className="text-zinc-600 w-5 text-right text-xs">
                    {i + 1}
                  </span>
                  <span>{r.correct ? '✅' : '❌'}</span>
                  <span className="text-zinc-400 truncate flex-1">
                    {ex.chineseText}
                  </span>
                  {!r.correct && ex.type === 'dictation' && (
                    <span className="text-xs text-emerald-500 shrink-0">
                      {ex.correctAnswer}
                    </span>
                  )}
                </div>
              );
            })}
          </Card>

          {/* Actions */}
          <div className="flex gap-2">
            <button
              onClick={() => {
                if (selectedType) startSession(selectedType);
              }}
              className="flex-1"
            >
              <Button variant="primary" size="lg" className="w-full">
                再练一次
              </Button>
            </button>
            <button
              onClick={() => setPhase('select')}
              className="flex-1"
            >
              <Button variant="secondary" size="lg" className="w-full">
                选择其他练习
              </Button>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
}

// ─── Helpers ─────────────────────────────────────────────

async function persistXp(xp: number): Promise<void> {
  if (xp <= 0) return;
  const progress = await db.userProgress.get(DEFAULT_USER_ID);
  if (!progress) return;

  const today = new Date().toISOString().split('T')[0];
  const dailyStats = { ...progress.dailyStats };
  const todayStats = dailyStats[today] ?? {
    date: today,
    xpEarned: 0,
    lessonsCompleted: 0,
    reviewsCompleted: 0,
    minutesActive: 0,
    newWordsLearned: 0,
  };

  todayStats.xpEarned += xp;
  dailyStats[today] = todayStats;

  const newXp = progress.xp + xp;
  const newLevel = Math.floor(Math.sqrt(newXp / 500)) + 1;

  await db.userProgress.update(DEFAULT_USER_ID, {
    xp: newXp,
    level: newLevel,
    dailyStats,
    lastActivityDate: today,
  });
}
