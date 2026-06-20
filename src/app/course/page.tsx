'use client';

import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/db/database';
import { DEFAULT_USER_ID, CHAPTERS } from '@/lib/constants';
import { getLessonsByChapter } from '@/lib/data/lesson-data';
import { Card } from '@/components/ui/Card';
import Link from 'next/link';

export default function CoursePage() {
  const progress = useLiveQuery(() => db.userProgress.get(DEFAULT_USER_ID));

  return (
    <div className="min-h-screen bg-zinc-950">
      <div className="max-w-md mx-auto px-4 py-6 pb-24 space-y-4">
        {/* Header */}
        <div className="flex items-center gap-3 mb-2">
          <Link href="/" className="text-zinc-500 hover:text-zinc-300">
            ← 返回
          </Link>
          <h1 className="text-xl font-bold text-zinc-100">课程模式</h1>
        </div>

        <p className="text-sm text-zinc-500">
          从零开始，循序渐进学习日语
        </p>

        {/* Chapter list */}
        <div className="space-y-3">
          {CHAPTERS.filter((ch) => {
            // Only show chapters with lessons
            return getLessonsByChapter(ch.id).length > 0;
          }).map((chapter) => {
            const lessons = getLessonsByChapter(chapter.id);
            const completed = progress
              ? lessons.filter((l) => progress.completedLessons.includes(l.id)).length
              : 0;
            const total = lessons.length;
            const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
            const isLocked =
              chapter.id > 1 &&
              progress &&
              !progress.completedLessons.includes(
                lessons[0]?.prerequisites[0] ?? ''
              );

            return (
              <Link
                key={chapter.id}
                href={
                  isLocked ? '#' : `/course/${lessons[0]?.id ?? ''}`
                }
                className={isLocked ? 'pointer-events-none' : ''}
              >
                <Card
                  hover={!isLocked}
                  className={isLocked ? 'opacity-40' : ''}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{chapter.emoji}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="font-medium text-zinc-200 truncate">
                          {chapter.titleZh}
                        </h3>
                        {isLocked && (
                          <span className="text-xs text-zinc-600">🔒</span>
                        )}
                      </div>
                      <p className="text-xs text-zinc-500 mt-0.5">
                        {chapter.title} · {total} 课
                      </p>
                      {/* Progress bar */}
                      {total > 0 && (
                        <div className="mt-2 h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-indigo-500 rounded-full transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      )}
                    </div>
                    <div className="text-right">
                      <span className="text-sm font-medium text-indigo-400">
                        {completed}/{total}
                      </span>
                    </div>
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
