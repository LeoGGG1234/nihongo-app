'use client';

import { useEffect } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/db/database';
import { DEFAULT_USER_ID } from '@/lib/constants';
import { useDatabase } from '@/hooks/useDatabase';
import { DailyOverview } from '@/components/dashboard/DailyOverview';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { seedDatabase } from '@/db/seed';
import Link from 'next/link';

export default function HomePage() {
  const { isReady, isLoading, error } = useDatabase();
  const progress = useLiveQuery(() => db.userProgress.get(DEFAULT_USER_ID));

  // Track daily activity
  useEffect(() => {
    if (!isReady || !progress) return;
    const today = new Date().toISOString().split('T')[0];
    if (progress.lastActivityDate !== today) {
      db.userProgress.update(DEFAULT_USER_ID, {
        lastActivityDate: today,
      });
    }
  }, [isReady, progress]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center space-y-4">
          <div className="text-6xl animate-bounce">あ</div>
          <p className="text-zinc-500 animate-pulse">加载中...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen p-4">
        <Card className="max-w-md text-center space-y-4">
          <p className="text-red-400">初始化失败</p>
          <p className="text-sm text-zinc-500">{error.message}</p>
          <Button
            variant="primary"
            onClick={async () => {
              await seedDatabase();
              window.location.reload();
            }}
          >
            重试
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950">
      <div className="max-w-md mx-auto px-4 py-6 pb-24 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-zinc-100">にほんご</h1>
            <p className="text-sm text-zinc-500">日语学习</p>
          </div>
          <Link
            href="/settings"
            className="w-10 h-10 flex items-center justify-center rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-zinc-200 transition-colors"
          >
            ⚙️
          </Link>
        </div>

        {/* Daily overview */}
        <Card>
          <DailyOverview />
        </Card>

        {/* Quick actions */}
        <div className="grid grid-cols-2 gap-3">
          <Link href="/course">
            <Card hover className="text-center space-y-2 h-full">
              <span className="text-3xl">📖</span>
              <p className="font-medium text-zinc-200">课程模式</p>
              <p className="text-xs text-zinc-500">从零开始循序渐进</p>
            </Card>
          </Link>

          <Link href="/free">
            <Card hover className="text-center space-y-2 h-full">
              <span className="text-3xl">🎯</span>
              <p className="font-medium text-zinc-200">自由练习</p>
              <p className="text-xs text-zinc-500">选择模块针对性练习</p>
            </Card>
          </Link>

          <Link href="/dictionary">
            <Card hover className="text-center space-y-2 h-full">
              <span className="text-3xl">📔</span>
              <p className="font-medium text-zinc-200">词典</p>
              <p className="text-xs text-zinc-500">查单词、看例句</p>
            </Card>
          </Link>

          <Link href="/stats">
            <Card hover className="text-center space-y-2 h-full">
              <span className="text-3xl">📊</span>
              <p className="font-medium text-zinc-200">学习统计</p>
              <p className="text-xs text-zinc-500">查看进度和成就</p>
            </Card>
          </Link>
        </div>

        {/* Learning progress summary */}
        {progress && progress.completedLessons.length > 0 && (
          <Card>
            <h3 className="text-sm font-medium text-zinc-300 mb-3">学习进度</h3>
            <div className="space-y-2">
              <ProgressRow
                label="已完成课程"
                value={progress.completedLessons.length}
                total={20}
                unit="课"
              />
              <ProgressRow
                label="已掌握单词"
                value={progress.knownVocabIds.length}
                total={500}
                unit="词"
              />
            </div>
          </Card>
        )}

        {/* Getting started prompt */}
        {progress && progress.completedLessons.length === 0 && (
          <Card className="text-center space-y-3 border-indigo-500/30">
            <p className="text-4xl">🇯🇵</p>
            <div>
              <p className="text-lg font-medium text-zinc-200">开始学日语吧！</p>
              <p className="text-sm text-zinc-500 mt-1">
                从五十音开始，每天只需 15 分钟
              </p>
            </div>
            <Link href="/course">
              <Button variant="primary" size="lg">
                开始第一课 →
              </Button>
            </Link>
          </Card>
        )}
      </div>

      {/* Bottom navigation */}
      <BottomNav />
    </div>
  );
}

function ProgressRow({
  label,
  value,
  total,
  unit,
}: {
  label: string;
  value: number;
  total: number;
  unit: string;
}) {
  const pct = Math.min(Math.round((value / total) * 100), 100);
  return (
    <div className="flex items-center gap-3">
      <span className="text-sm text-zinc-400 w-24">{label}</span>
      <div className="flex-1 h-2 bg-zinc-800 rounded-full overflow-hidden">
        <div
          className="h-full bg-indigo-500 rounded-full transition-all"
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="text-xs text-zinc-500">
        {value}/{total} {unit}
      </span>
    </div>
  );
}

function BottomNav() {
  const navItems = [
    { href: '/', icon: '🏠', label: '首页' },
    { href: '/course', icon: '📖', label: '课程' },
    { href: '/review', icon: '🔄', label: '复习' },
    { href: '/dictionary', icon: '📔', label: '词典' },
    { href: '/settings', icon: '⚙️', label: '设置' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-zinc-900/95 border-t border-zinc-800 backdrop-blur-md">
      <div className="max-w-md mx-auto flex justify-around py-2">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="flex flex-col items-center gap-0.5 px-3 py-1 text-zinc-500 hover:text-zinc-300 transition-colors"
          >
            <span className="text-lg">{item.icon}</span>
            <span className="text-[10px]">{item.label}</span>
          </Link>
        ))}
        <button
          onClick={() => window.dispatchEvent(new CustomEvent('open-chat'))}
          className="flex flex-col items-center gap-0.5 px-3 py-1 text-zinc-500 hover:text-zinc-300 transition-colors"
        >
          <span className="text-lg">🤖</span>
          <span className="text-[10px]">AI</span>
        </button>
      </div>
    </nav>
  );
}
