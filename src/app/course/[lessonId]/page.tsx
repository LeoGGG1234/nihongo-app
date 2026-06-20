'use client';

import { useState, useCallback } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { useParams, useRouter } from 'next/navigation';
import { db } from '@/db/database';
import { DEFAULT_USER_ID, CHAPTERS } from '@/lib/constants';
import {
  getLessonById,
  getLessonsByChapter,
  allLessons,
} from '@/lib/data/lesson-data';
import { getKanaById } from '@/lib/data/kana-data';
import type { LessonContent, Kana } from '@/db/types';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { KanaFlashcard, addKeyframesStyles } from '@/components/kana/KanaFlashcard';
import { KanaQuiz } from '@/components/kana/KanaQuiz';
import { WritingCanvas } from '@/components/kana/WritingCanvas';
import Link from 'next/link';
import { useEffect } from 'react';

// Inject keyframe styles once
let stylesInjected = false;

export default function LessonPage() {
  const params = useParams();
  const router = useRouter();
  const lessonId = params.lessonId as string;

  const lesson = getLessonById(lessonId);
  const progress = useLiveQuery(() => db.userProgress.get(DEFAULT_USER_ID));

  const [contentIndex, setContentIndex] = useState(0);
  const [hasCompleted, setHasCompleted] = useState(false);

  // Inject animation styles
  useEffect(() => {
    if (!stylesInjected) {
      addKeyframesStyles();
      stylesInjected = true;
    }
  }, []);

  // Mark lesson as complete
  const completeLesson = useCallback(async () => {
    if (!lesson || !progress || hasCompleted) return;

    const today = new Date().toISOString().split('T')[0];
    const updatedLessons = progress.completedLessons.includes(lesson.id)
      ? progress.completedLessons
      : [...progress.completedLessons, lesson.id];

    const updatedScores = {
      ...progress.lessonScores,
      [lesson.id]: 100,
    };

    const newXp = progress.xp + lesson.xpReward;
    const newLevel = Math.floor(Math.sqrt(newXp / 100));

    const todayStats = progress.dailyStats[today] ?? {
      date: today,
      xpEarned: 0,
      lessonsCompleted: 0,
      reviewsCompleted: 0,
      minutesActive: 0,
      newWordsLearned: 0,
    };

    await db.userProgress.update(DEFAULT_USER_ID, {
      completedLessons: updatedLessons,
      lessonScores: updatedScores,
      xp: newXp,
      level: newLevel,
      dailyStats: {
        ...progress.dailyStats,
        [today]: {
          ...todayStats,
          xpEarned: todayStats.xpEarned + lesson.xpReward,
          lessonsCompleted: todayStats.lessonsCompleted + 1,
          minutesActive: todayStats.minutesActive + (lesson.estimatedMinutes ?? 0),
        },
      },
    });

    setHasCompleted(true);
  }, [lesson, progress, hasCompleted]);

  const goToNextLesson = useCallback(() => {
    if (!lesson) return;
    const chapterLessons = getLessonsByChapter(lesson.chapter)
      .sort((a, b) => a.order - b.order);
    const currentIndex = chapterLessons.findIndex((l) => l.id === lesson.id);
    const nextLesson = chapterLessons[currentIndex + 1];

    if (nextLesson && progress?.completedLessons.includes(lesson.id)) {
      router.push(`/course/${nextLesson.id}`);
    } else {
      router.push('/course');
    }
  }, [lesson, progress, router]);

  if (!lesson) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <Card className="text-center space-y-4 max-w-sm">
          <p className="text-zinc-500">课程未找到</p>
          <Link href="/course">
            <Button variant="primary">返回课程列表</Button>
          </Link>
        </Card>
      </div>
    );
  }

  const chapter = CHAPTERS[lesson.chapter];
  const currentContent = lesson.content[contentIndex];
  const isLastContent = contentIndex >= lesson.content.length - 1;
  const isCompleted = progress?.completedLessons.includes(lesson.id);

  return (
    <div className="min-h-screen bg-zinc-950">
      <div className="max-w-md mx-auto px-4 py-6 pb-24 space-y-6">
        {/* Header */}
        <div className="flex items-center gap-3">
          <Link href="/course" className="text-zinc-500 hover:text-zinc-300">
            ←
          </Link>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <span>{chapter?.emoji}</span>
              <span className="text-xs text-zinc-500">
                {chapter?.titleZh} · 第 {lesson.order} 课
              </span>
            </div>
            <h1 className="text-lg font-bold text-zinc-100">{lesson.titleZh}</h1>
          </div>
          {isCompleted && (
            <span className="text-green-400 text-sm">✓ 已完成</span>
          )}
        </div>

        {/* Progress stepper */}
        <div className="flex gap-1.5">
          {lesson.content.map((_, i) => (
            <div
              key={i}
              className={`flex-1 h-1 rounded-full transition-colors ${
                i < contentIndex
                  ? 'bg-indigo-500'
                  : i === contentIndex
                    ? 'bg-indigo-400'
                    : 'bg-zinc-800'
              }`}
            />
          ))}
        </div>

        {/* Content renderer */}
        <div className="min-h-[300px]">
          <ContentRenderer content={currentContent} />
        </div>

        {/* Navigation */}
        <div className="flex justify-between items-center pt-4">
          <Button
            variant="ghost"
            onClick={() => setContentIndex((i) => Math.max(0, i - 1))}
            disabled={contentIndex === 0}
          >
            ← 上一步
          </Button>

          <div className="flex gap-2">
            {isLastContent && !hasCompleted && !isCompleted && (
              <Button variant="primary" onClick={completeLesson}>
                完成课程 ✓
              </Button>
            )}
            {!isLastContent && (
              <Button
                variant="primary"
                onClick={() => setContentIndex((i) => i + 1)}
              >
                下一步 →
              </Button>
            )}
            {hasCompleted && (
              <Button variant="primary" onClick={goToNextLesson}>
                下一课 →
              </Button>
            )}
            {isCompleted && !hasCompleted && (
              <Button variant="secondary" onClick={goToNextLesson}>
                跳到下一课
              </Button>
            )}
          </div>
        </div>

        {/* Completion card */}
        {hasCompleted && (
          <Card className="text-center space-y-2 border-green-500/30 animate-fadeIn">
            <p className="text-3xl">🎉</p>
            <p className="text-lg font-medium text-green-400">课程完成！</p>
            <p className="text-sm text-zinc-400">
              获得 <span className="text-indigo-400 font-bold">+{lesson.xpReward} XP</span>
            </p>
          </Card>
        )}
      </div>
    </div>
  );
}

/**
 * Render lesson content based on type.
 */
function ContentRenderer({ content }: { content: LessonContent }) {
  if (!content) return null;

  switch (content.type) {
    case 'text':
      return <TextContent content={content} />;
    case 'flashcard':
      return <FlashcardContent content={content} />;
    case 'quiz':
      return <QuizContent content={content} />;
    case 'writing':
      return <WritingContent content={content} />;
    case 'multipleChoice':
      return <QuizContent content={content} />;
    default:
      return (
        <Card>
          <p className="text-zinc-500">
            内容类型 {content.type} 即将推出
          </p>
        </Card>
      );
  }
}

function TextContent({ content }: { content: LessonContent }) {
  return (
    <Card>
      {content.instructions && (
        <p className="text-sm text-indigo-400 mb-3">{content.instructions}</p>
      )}
      <div className="prose prose-sm prose-invert max-w-none whitespace-pre-wrap text-zinc-300 leading-relaxed">
        {(content.data as { text: string }).text}
      </div>
    </Card>
  );
}

function FlashcardContent({ content }: { content: LessonContent }) {
  const data = content.data as {
    kanaIds?: string[];
    kanaType?: string;
    filterCategories?: string[];
  };
  const [currentIdx, setCurrentIdx] = useState(0);
  const [known, setKnown] = useState<Set<string>>(new Set());

  // Get kana list
  let kanaList: Kana[] = [];
  if (data.kanaIds) {
    kanaList = data.kanaIds.map((id) => getKanaById(id)).filter(Boolean) as Kana[];
  }

  if (kanaList.length === 0) {
    return (
      <Card>
        <p className="text-zinc-500">暂无闪卡数据</p>
      </Card>
    );
  }

  const currentKana = kanaList[currentIdx];

  return (
    <div className="space-y-4">
      {content.instructions && (
        <p className="text-sm text-indigo-400 text-center">
          {content.instructions}
        </p>
      )}

      <KanaFlashcard
        kana={currentKana}
        showDerivation={true}
        onKnown={() => {
          setKnown((prev) => new Set(prev).add(currentKana.id));
          if (currentIdx < kanaList.length - 1) {
            setCurrentIdx((i) => i + 1);
          }
        }}
        onUnknown={() => {
          if (currentIdx < kanaList.length - 1) {
            setCurrentIdx((i) => i + 1);
          }
        }}
      />

      {/* Progress */}
      <div className="text-center text-sm text-zinc-500">
        {currentIdx + 1} / {kanaList.length} · 已认识 {known.size} 个
      </div>
    </div>
  );
}

function QuizContent({ content }: { content: LessonContent }) {
  const data = content.data as {
    kanaType?: 'hiragana' | 'katakana';
    mode?: string;
    count?: number;
    filterGroup?: string;
  };

  return (
    <div className="space-y-4">
      {content.instructions && (
        <p className="text-sm text-indigo-400 text-center">
          {content.instructions}
        </p>
      )}
      <KanaQuiz
        questionCount={data.count ?? 10}
      />
    </div>
  );
}

function WritingContent({ content }: { content: LessonContent }) {
  const data = content.data as { kanaIds?: string[] };
  const [currentIdx, setCurrentIdx] = useState(0);

  const kanaList = (data.kanaIds ?? [])
    .map((id) => getKanaById(id))
    .filter(Boolean) as Kana[];

  const currentKana = kanaList[currentIdx];

  return (
    <div className="space-y-4">
      {content.instructions && (
        <p className="text-sm text-indigo-400 text-center">
          {content.instructions}
        </p>
      )}

      <WritingCanvas kana={currentKana} />

      {/* Navigation between kana */}
      {kanaList.length > 1 && (
        <div className="flex justify-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            disabled={currentIdx === 0}
            onClick={() => setCurrentIdx((i) => i - 1)}
          >
            ← 上一个
          </Button>
          <span className="text-sm text-zinc-500 py-2">
            {currentIdx + 1} / {kanaList.length}
          </span>
          <Button
            variant="ghost"
            size="sm"
            disabled={currentIdx === kanaList.length - 1}
            onClick={() => setCurrentIdx((i) => i + 1)}
          >
            下一个 →
          </Button>
        </div>
      )}
    </div>
  );
}
