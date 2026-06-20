'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/db/database';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import {
  gradeAndPersist,
  getDueCards,
  getNewCards,
  countNewCards,
  createSessionId,
  GRADE_LABELS,
  type GradeLabel,
} from '@/lib/srs/scheduler';
import { useTts } from '@/lib/hooks/useTts';
import { DEFAULT_USER_ID, XP } from '@/lib/constants';
import Link from 'next/link';
import type { SrsCard } from '@/db/types';

type ReviewPhase = 'loading' | 'ready' | 'reviewing' | 'complete';

export default function ReviewPage() {
  const { speak } = useTts();

  const [phase, setPhase] = useState<ReviewPhase>('loading');
  const [dueCards, setDueCards] = useState<SrsCard[]>([]);
  const [newCards, setNewCards] = useState<SrsCard[]>([]);
  const [currentCard, setCurrentCard] = useState<SrsCard | null>(null);
  const [isFlipped, setIsFlipped] = useState(false);
  const [sessionStats, setSessionStats] = useState({
    reviewed: 0,
    correct: 0,
    again: 0,
    hard: 0,
    good: 0,
    easy: 0,
    xpEarned: 0,
  });

  const sessionIdRef = useRef(createSessionId());
  const cardStartTimeRef = useRef<number>(Date.now());
  const settings = useLiveQuery(() => db.settings.get(DEFAULT_USER_ID));

  // Load due and new cards on mount
  useEffect(() => {
    let cancelled = false;
    async function loadCards() {
      const [due, newCount] = await Promise.all([getDueCards(50), countNewCards()]);
      if (cancelled) return;
      const dailyLimit = settings?.dailyNewCards ?? 10;
      const introducedToday = await getTodayNewCardCount();
      const slots = Math.max(0, dailyLimit - introducedToday);
      const fresh = slots > 0 ? await getNewCards(Math.min(slots, newCount)) : [];

      setDueCards(due);
      setNewCards(fresh);
      setPhase('ready');
    }
    loadCards();
    return () => { cancelled = true; };
  }, [settings?.dailyNewCards]);

  // Pull next card from queue
  const advanceCard = useCallback(() => {
    if (dueCards.length > 0) {
      const [next, ...rest] = dueCards;
      setDueCards(rest);
      setCurrentCard(next);
    } else if (newCards.length > 0) {
      const [next, ...rest] = newCards;
      setNewCards(rest);
      setCurrentCard(next);
    } else {
      setCurrentCard(null);
      setPhase('complete');
    }
  }, [dueCards, newCards]);

  // Start reviewing
  const startReview = useCallback(() => {
    setPhase('reviewing');
    cardStartTimeRef.current = Date.now();
    // advanceCard in a microtask so state has updated
    queueMicrotask(() => advanceCard());
  }, [advanceCard]);

  // Handle grading
  const handleGrade = useCallback(
    async (gradeLabel: GradeLabel) => {
      if (!currentCard) return;
      const responseTime = Date.now() - cardStartTimeRef.current;

      const { review } = await gradeAndPersist(
        currentCard,
        gradeLabel,
        responseTime,
        sessionIdRef.current,
      );

      const isCorrect = review.rating >= 3;
      const xpEarned = isCorrect
        ? review.rating === 5
          ? XP.REVIEW_CARD_PERFECT
          : XP.REVIEW_CARD
        : 0;

      setSessionStats((prev) => ({
        reviewed: prev.reviewed + 1,
        correct: prev.correct + (isCorrect ? 1 : 0),
        again: prev.again + (gradeLabel === 'again' ? 1 : 0),
        hard: prev.hard + (gradeLabel === 'hard' ? 1 : 0),
        good: prev.good + (gradeLabel === 'good' ? 1 : 0),
        easy: prev.easy + (gradeLabel === 'easy' ? 1 : 0),
        xpEarned: prev.xpEarned + xpEarned,
      }));

      await updateUserProgress(xpEarned);

      setIsFlipped(false);
      cardStartTimeRef.current = Date.now();
      advanceCard();
    },
    [currentCard, advanceCard],
  );

  const handleFlip = useCallback(() => {
    setIsFlipped(true);
    if (currentCard) {
      speak(currentCard.hint || currentCard.front);
    }
  }, [currentCard, speak]);

  // Auto-play audio when a new card appears
  useEffect(() => {
    if (currentCard && settings?.autoPlayAudio) {
      const t = setTimeout(() => speak(currentCard.hint || currentCard.front), 350);
      return () => clearTimeout(t);
    }
  }, [currentCard?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Loading ─────────────────────────────────────
  if (phase === 'loading') {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <div className="text-center space-y-3">
          <p className="text-4xl animate-bounce">📚</p>
          <p className="text-zinc-400">加载复习卡片...</p>
        </div>
      </div>
    );
  }

  // ── Ready ───────────────────────────────────────
  if (phase === 'ready') {
    const totalDue = dueCards.length;
    const totalNew = newCards.length;
    const total = totalDue + totalNew;

    return (
      <div className="min-h-screen bg-zinc-950">
        <div className="max-w-md mx-auto px-4 py-6 pb-24 space-y-6">
          <Link href="/" className="text-zinc-500 hover:text-zinc-300 text-sm">
            ← 返回首页
          </Link>
          <h1 className="text-xl font-bold text-zinc-100">📝 SRS 复习</h1>

          {total === 0 ? (
            <Card className="text-center py-12 space-y-4">
              <p className="text-5xl">🎉</p>
              <p className="text-zinc-300 font-medium">今天没有需要复习的卡片</p>
              <p className="text-sm text-zinc-500">
                新卡片将在明天解锁，或去词汇库添加更多卡片到 SRS
              </p>
              <div className="flex gap-2 justify-center">
                <Link href="/free/vocabulary">
                  <Button variant="primary" size="sm">
                    📚 浏览词汇
                  </Button>
                </Link>
                <Link href="/course">
                  <Button variant="secondary" size="sm">
                    📖 课程学习
                  </Button>
                </Link>
              </div>
            </Card>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-2">
                <Card className="text-center py-3">
                  <p className="text-2xl font-bold text-amber-400">{totalDue}</p>
                  <p className="text-xs text-zinc-500">待复习</p>
                </Card>
                <Card className="text-center py-3">
                  <p className="text-2xl font-bold text-blue-400">{totalNew}</p>
                  <p className="text-xs text-zinc-500">新卡片</p>
                </Card>
              </div>
              <Button variant="primary" size="lg" className="w-full" onClick={startReview}>
                开始复习 ({total} 张卡片)
              </Button>
            </>
          )}
        </div>
      </div>
    );
  }

  // ── Reviewing ───────────────────────────────────
  if (phase === 'reviewing' && currentCard) {
    const typeLabel =
      currentCard.cardType === 'vocabulary' ? '词汇' :
      currentCard.cardType === 'kanji' ? '汉字' :
      currentCard.cardType === 'kana' ? '假名' :
      currentCard.cardType === 'grammar' ? '文法' : '例句';

    return (
      <div className="min-h-screen bg-zinc-950">
        <div className="max-w-md mx-auto px-4 py-6 pb-24 space-y-6">
          {/* Progress bar */}
          <div className="flex items-center justify-between text-sm">
            <span className="text-zinc-500">已复习 {sessionStats.reviewed} 张</span>
            <span className="text-xs text-zinc-600">{typeLabel} · {currentCard.deck}</span>
          </div>

          {/* Card area */}
          <div className="min-h-[320px] flex items-center justify-center">
            <div className="w-full">
              <Card className="p-8 text-center space-y-6 min-h-[280px] flex flex-col items-center justify-center select-none">
                {!isFlipped ? (
                  <>
                    <p className="text-5xl font-bold text-zinc-100">{currentCard.front}</p>
                    {currentCard.hint && currentCard.hint !== currentCard.front && (
                      <p className="text-lg text-zinc-500">{currentCard.hint}</p>
                    )}
                    <button
                      onClick={() => speak(currentCard.hint || currentCard.front)}
                      className="text-zinc-500 hover:text-amber-400 text-2xl mt-4"
                    >
                      🔊
                    </button>
                  </>
                ) : (
                  <div className="space-y-3 text-left w-full">
                    {currentCard.back.split('\n').map((line, i) => {
                      const isChinese = line.startsWith('中:');
                      const isEnglish = line.startsWith('英:');
                      const isWarning = line.startsWith('⚠️');
                      const isReading = line.startsWith('音読み') || line.startsWith('訓読み');
                      return (
                        <p
                          key={i}
                          className={`text-sm ${
                            isWarning ? 'text-red-400 bg-red-900/20 p-2 rounded' :
                            isChinese ? 'text-amber-400' :
                            isEnglish ? 'text-zinc-400' :
                            isReading ? 'text-blue-400' :
                            'text-zinc-200'
                          }`}
                        >
                          {line}
                        </p>
                      );
                    })}
                    <button
                      onClick={() => speak(currentCard.hint || currentCard.front)}
                      className="text-zinc-500 hover:text-amber-400 text-xl"
                    >
                      🔊 再听一遍
                    </button>
                  </div>
                )}
              </Card>

              {/* Action buttons */}
              <div className="mt-6">
                {!isFlipped ? (
                  <Button variant="primary" size="lg" className="w-full" onClick={handleFlip}>
                    显示答案
                  </Button>
                ) : (
                  <div className="grid grid-cols-4 gap-2">
                    {(Object.entries(GRADE_LABELS) as [GradeLabel, typeof GRADE_LABELS['again']][]).map(
                      ([key, info]) => (
                        <button
                          key={key}
                          onClick={() => handleGrade(key)}
                          className={`${info.color} text-white rounded-lg py-3 px-2 text-xs font-medium transition-colors flex flex-col items-center gap-1`}
                        >
                          <span className="text-lg">
                            {key === 'again' ? '↺' : key === 'hard' ? '😅' : key === 'good' ? '✓' : '🚀'}
                          </span>
                          <span>{info.labelZh}</span>
                        </button>
                      ),
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── Complete ────────────────────────────────────
  if (phase === 'complete') {
    const accuracy = sessionStats.reviewed > 0
      ? Math.round((sessionStats.correct / sessionStats.reviewed) * 100)
      : 0;

    return (
      <div className="min-h-screen bg-zinc-950">
        <div className="max-w-md mx-auto px-4 py-6 pb-24 space-y-6">
          <h1 className="text-xl font-bold text-zinc-100 text-center">复习完成！</h1>

          <Card className="text-center py-8 space-y-4">
            <p className="text-5xl">{accuracy >= 90 ? '🎉' : accuracy >= 70 ? '👍' : '💪'}</p>
            <p className="text-2xl font-bold text-zinc-100">{accuracy}%</p>
            <p className="text-sm text-zinc-400">正确率</p>
          </Card>

          <div className="grid grid-cols-2 gap-2">
            <Card className="text-center py-3">
              <p className="text-lg font-bold text-zinc-100">{sessionStats.reviewed}</p>
              <p className="text-xs text-zinc-500">复习张数</p>
            </Card>
            <Card className="text-center py-3">
              <p className="text-lg font-bold text-amber-400">+{sessionStats.xpEarned}</p>
              <p className="text-xs text-zinc-500">获得 XP</p>
            </Card>
            <Card className="text-center py-3">
              <p className="text-lg font-bold text-green-400">{sessionStats.correct}</p>
              <p className="text-xs text-zinc-500">正确</p>
            </Card>
            <Card className="text-center py-3">
              <p className="text-lg font-bold text-red-400">{sessionStats.again}</p>
              <p className="text-xs text-zinc-500">忘记了</p>
            </Card>
          </div>

          {/* Grade distribution bars */}
          <Card className="p-4 space-y-2">
            <p className="text-xs text-zinc-500 mb-2">评分分布</p>
            {(['easy', 'good', 'hard', 'again'] as const).map((grade) => {
              const count = sessionStats[grade];
              const maxCount = Math.max(sessionStats.reviewed, 1);
              const width = (count / maxCount) * 100;
              const info = GRADE_LABELS[grade];
              return (
                <div key={grade} className="flex items-center gap-2">
                  <span className="text-xs text-zinc-400 w-8">{info.labelZh}</span>
                  <div className="flex-1 bg-zinc-800 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${
                        info.color.replace('hover:bg-', '').split(' ')[0]
                      }`}
                      style={{ width: `${width}%` }}
                    />
                  </div>
                  <span className="text-xs text-zinc-500 w-6 text-right">{count}</span>
                </div>
              );
            })}
          </Card>

          <div className="flex gap-2">
            <button
              className="flex-1"
              onClick={() => {
                setPhase('loading');
                setSessionStats({ reviewed: 0, correct: 0, again: 0, hard: 0, good: 0, easy: 0, xpEarned: 0 });
                window.location.reload();
              }}
            >
              <Button variant="primary" size="lg" className="w-full">
                再来一轮
              </Button>
            </button>
            <Link href="/" className="flex-1">
              <Button variant="secondary" size="lg" className="w-full">
                返回首页
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return null;
}

// ─── Helpers ──────────────────────────────────────

async function getTodayNewCardCount(): Promise<number> {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const reviews = await db.srsReviews.where('timestamp').aboveOrEqual(today).toArray();
  const cardIds = [...new Set(reviews.map((r) => r.cardId))];
  let count = 0;
  for (const id of cardIds) {
    const card = await db.srsCards.get(id);
    if (card && card.stats.totalReviews === 1) count++;
  }
  return count;
}

async function updateUserProgress(xp: number): Promise<void> {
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

  todayStats.reviewsCompleted += 1;
  todayStats.xpEarned += xp;
  dailyStats[today] = todayStats;

  const newXp = progress.xp + xp;
  const newLevel = Math.floor(Math.sqrt(newXp / 500)) + 1;

  await db.userProgress.update(DEFAULT_USER_ID, {
    xp: newXp,
    level: newLevel,
    dailyStats,
    lastActivityDate: today,
    srsStats: {
      ...progress.srsStats,
      reviewsCompletedToday: (progress.srsStats?.reviewsCompletedToday ?? 0) + 1,
    },
  });
}
