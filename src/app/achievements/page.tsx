'use client';

import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/db/database';
import { Card } from '@/components/ui/Card';
import Link from 'next/link';

export default function AchievementsPage() {
  const achievements = useLiveQuery(() => db.achievements.toArray());

  return (
    <div className="min-h-screen bg-zinc-950">
      <div className="max-w-md mx-auto px-4 py-6 pb-24 space-y-4">
        <div className="flex items-center gap-3 mb-2">
          <Link href="/stats" className="text-zinc-500 hover:text-zinc-300">← 返回</Link>
          <h1 className="text-xl font-bold text-zinc-100">成就</h1>
        </div>

        <div className="space-y-3">
          {(achievements ?? []).map((ach) => {
            const isUnlocked = !!ach.unlockedAt;
            const pct = ach.target
              ? Math.min(100, Math.round(((ach.progress ?? 0) / ach.target) * 100))
              : isUnlocked
                ? 100
                : 0;

            return (
              <Card
                key={ach.id}
                className={!isUnlocked ? 'opacity-50' : ''}
              >
                <div className="flex items-center gap-3">
                  <span className={`text-2xl ${isUnlocked ? '' : 'grayscale'}`}>
                    {ach.icon}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="font-medium text-zinc-200 truncate">
                        {ach.name}
                      </h3>
                      {isUnlocked && (
                        <span className="text-green-400 text-xs">✓</span>
                      )}
                    </div>
                    <p className="text-xs text-zinc-500 mt-0.5">
                      {ach.description}
                    </p>
                    {/* Progress bar for non-binary achievements */}
                    {ach.target && ach.target > 1 && (
                      <div className="mt-2 flex items-center gap-2">
                        <div className="flex-1 h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-indigo-500 rounded-full transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="text-xs text-zinc-600">
                          {ach.progress ?? 0}/{ach.target}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
