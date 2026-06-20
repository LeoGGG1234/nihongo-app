'use client';

import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/db/database';
import { DEFAULT_USER_ID } from '@/lib/constants';
import { Card } from '@/components/ui/Card';
import Link from 'next/link';

export default function StatsPage() {
  const progress = useLiveQuery(() => db.userProgress.get(DEFAULT_USER_ID));
  const achievements = useLiveQuery(() => db.achievements.toArray());

  if (!progress) return null;

  const today = new Date().toISOString().split('T')[0];
  const todayStats = progress.dailyStats[today];
  const totalReviews = Object.values(progress.dailyStats).reduce(
    (sum, d) => sum + d.reviewsCompleted,
    0
  );
  const totalXp = progress.xp;
  const totalLessons = progress.completedLessons.length;

  return (
    <div className="min-h-screen bg-zinc-950">
      <div className="max-w-md mx-auto px-4 py-6 pb-24 space-y-4">
        <div className="flex items-center gap-3 mb-2">
          <Link href="/" className="text-zinc-500 hover:text-zinc-300">← 返回</Link>
          <h1 className="text-xl font-bold text-zinc-100">学习统计</h1>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-2 gap-3">
          <StatCard label="等级" value={`Lv.${progress.level}`} emoji="⭐" />
          <StatCard label="总经验" value={`${totalXp} XP`} emoji="✨" />
          <StatCard label="连续天数" value={`${progress.streak} 天`} emoji="🔥" />
          <StatCard label="已完成课" value={`${totalLessons} 课`} emoji="📖" />
          <StatCard label="总复习数" value={`${totalReviews}`} emoji="🔄" />
          <StatCard label="已学单词" value={`${progress.knownVocabIds.length}`} emoji="📚" />
        </div>

        {/* Today */}
        {todayStats && (
          <Card>
            <h3 className="text-sm font-medium text-zinc-300 mb-3">今日统计</h3>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div className="flex justify-between">
                <span className="text-zinc-500">经验值</span>
                <span className="text-zinc-200">{todayStats.xpEarned}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">完成课程</span>
                <span className="text-zinc-200">{todayStats.lessonsCompleted}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">复习卡片</span>
                <span className="text-zinc-200">{todayStats.reviewsCompleted}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">学习时长</span>
                <span className="text-zinc-200">{todayStats.minutesActive} 分钟</span>
              </div>
            </div>
          </Card>
        )}

        {/* Achievements */}
        <Card>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-medium text-zinc-300">成就</h3>
            <Link
              href="/achievements"
              className="text-xs text-indigo-400 hover:text-indigo-300"
            >
              全部 →
            </Link>
          </div>
          <div className="flex flex-wrap gap-2">
            {achievements
              ?.filter((a) => a.unlockedAt)
              .slice(0, 6)
              .map((a) => (
                <span
                  key={a.id}
                  className="px-2 py-1 text-sm rounded-lg bg-zinc-800 text-zinc-300"
                  title={a.description}
                >
                  {a.icon} {a.name}
                </span>
              ))}
            {achievements?.filter((a) => a.unlockedAt).length === 0 && (
              <p className="text-sm text-zinc-500">还没有解锁成就，开始学习吧！</p>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  emoji,
}: {
  label: string;
  value: string;
  emoji: string;
}) {
  return (
    <Card>
      <div className="text-center space-y-1">
        <span className="text-2xl">{emoji}</span>
        <p className="text-lg font-bold text-zinc-200">{value}</p>
        <p className="text-xs text-zinc-500">{label}</p>
      </div>
    </Card>
  );
}
