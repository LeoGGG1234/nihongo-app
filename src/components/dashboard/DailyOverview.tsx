'use client';

import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/db/database';
import { DEFAULT_USER_ID, XP_PER_LEVEL } from '@/lib/constants';

export function DailyOverview() {
  const progress = useLiveQuery(() =>
    db.userProgress.get(DEFAULT_USER_ID)
  );

  if (!progress) {
    return (
      <div className="animate-pulse space-y-3 p-4">
        <div className="h-4 bg-zinc-800 rounded w-2/3" />
        <div className="h-3 bg-zinc-800 rounded w-1/2" />
      </div>
    );
  }

  const today = new Date().toISOString().split('T')[0];
  const todayStats = progress.dailyStats[today];
  const isTodayActive = progress.lastActivityDate === today;

  const levelProgress = (progress.xp % XP_PER_LEVEL) / XP_PER_LEVEL * 100;

  const streakEmoji =
    progress.streak >= 30 ? '🌟' : progress.streak >= 7 ? '🔥' : progress.streak >= 3 ? '✨' : '📅';

  return (
    <div className="space-y-4">
      {/* Streak & Level */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className={`text-2xl ${isTodayActive ? 'opacity-100' : 'opacity-40'}`}>
            {streakEmoji}
          </div>
          <div>
            <p className="text-sm font-medium text-zinc-200">
              {progress.streak} 天连续学习
            </p>
            <p className="text-xs text-zinc-500">
              最长记录 {progress.longestStreak} 天
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-lg font-bold text-indigo-400">
            Lv.{progress.level}
          </p>
          <div className="w-20 h-1.5 bg-zinc-800 rounded-full mt-1 overflow-hidden">
            <div
              className="h-full bg-indigo-500 rounded-full transition-all"
              style={{ width: `${levelProgress}%` }}
            />
          </div>
          <p className="text-xs text-zinc-600 mt-0.5">
            {progress.xp} XP
          </p>
        </div>
      </div>

      {/* Today's progress */}
      {isTodayActive && todayStats && (
        <div className="grid grid-cols-3 gap-2">
          <div className="text-center p-2 rounded-lg bg-zinc-800/50">
            <p className="text-lg font-bold text-zinc-200">
              {todayStats.reviewsCompleted}
            </p>
            <p className="text-xs text-zinc-500">今日复习</p>
          </div>
          <div className="text-center p-2 rounded-lg bg-zinc-800/50">
            <p className="text-lg font-bold text-zinc-200">
              {todayStats.newWordsLearned}
            </p>
            <p className="text-xs text-zinc-500">新词学习</p>
          </div>
          <div className="text-center p-2 rounded-lg bg-zinc-800/50">
            <p className="text-lg font-bold text-zinc-200">
              {todayStats.xpEarned}
            </p>
            <p className="text-xs text-zinc-500">今日 XP</p>
          </div>
        </div>
      )}

      {!isTodayActive && (
        <p className="text-sm text-zinc-500 text-center py-2">
          今天还没有学习哦，开始今天的练习吧！
        </p>
      )}
    </div>
  );
}
