'use client';

import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/db/database';
import { DEFAULT_USER_ID } from '@/lib/constants';
import { Card } from '@/components/ui/Card';
import { useTheme } from '@/providers/ThemeProvider';
import Link from 'next/link';

export default function SettingsPage() {
  const settings = useLiveQuery(() => db.settings.get(DEFAULT_USER_ID));
  const { theme, setTheme } = useTheme();

  if (!settings) return null;

  return (
    <div className="min-h-screen bg-zinc-950">
      <div className="max-w-md mx-auto px-4 py-6 pb-24 space-y-4">
        <div className="flex items-center gap-3 mb-2">
          <Link href="/" className="text-zinc-500 hover:text-zinc-300">← 返回</Link>
          <h1 className="text-xl font-bold text-zinc-100">设置</h1>
        </div>

        {/* Theme */}
        <Card>
          <h3 className="text-sm font-medium text-zinc-300 mb-3">主题</h3>
          <div className="flex gap-2">
            {(['dark', 'light', 'system'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTheme(t)}
                className={`px-4 py-2 rounded-lg text-sm cursor-pointer transition-colors ${
                  theme === t
                    ? 'bg-indigo-600 text-white'
                    : 'bg-zinc-800 text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {t === 'dark' ? '深色' : t === 'light' ? '浅色' : '跟随系统'}
              </button>
            ))}
          </div>
        </Card>

        {/* SRS Settings */}
        <Card>
          <h3 className="text-sm font-medium text-zinc-300 mb-3">复习设置</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-zinc-400">每日新卡片</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() =>
                    db.settings.update(DEFAULT_USER_ID, {
                      dailyNewCards: Math.max(5, settings.dailyNewCards - 5),
                    })
                  }
                  className="w-8 h-8 rounded-lg bg-zinc-800 text-zinc-400 hover:text-zinc-200 cursor-pointer"
                >
                  −
                </button>
                <span className="text-sm font-medium text-zinc-200 w-8 text-center">
                  {settings.dailyNewCards}
                </span>
                <button
                  onClick={() =>
                    db.settings.update(DEFAULT_USER_ID, {
                      dailyNewCards: Math.min(50, settings.dailyNewCards + 5),
                    })
                  }
                  className="w-8 h-8 rounded-lg bg-zinc-800 text-zinc-400 hover:text-zinc-200 cursor-pointer"
                >
                  +
                </button>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-zinc-400">自动播放音频</span>
              <button
                onClick={() =>
                  db.settings.update(DEFAULT_USER_ID, {
                    autoPlayAudio: !settings.autoPlayAudio,
                  })
                }
                className={`w-12 h-6 rounded-full transition-colors cursor-pointer ${
                  settings.autoPlayAudio ? 'bg-indigo-600' : 'bg-zinc-700'
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full bg-white transition-transform ${
                    settings.autoPlayAudio ? 'translate-x-6' : 'translate-x-0.5'
                  }`}
                />
              </button>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-zinc-400">显示振り仮名</span>
              <button
                onClick={() =>
                  db.settings.update(DEFAULT_USER_ID, {
                    showFurigana: !settings.showFurigana,
                  })
                }
                className={`w-12 h-6 rounded-full transition-colors cursor-pointer ${
                  settings.showFurigana ? 'bg-indigo-600' : 'bg-zinc-700'
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full bg-white transition-transform ${
                    settings.showFurigana ? 'translate-x-6' : 'translate-x-0.5'
                  }`}
                />
              </button>
            </div>
          </div>
        </Card>

        {/* TTS settings */}
        <Card>
          <h3 className="text-sm font-medium text-zinc-300 mb-3">语音设置</h3>
          <div className="flex items-center justify-between">
            <span className="text-sm text-zinc-400">语速</span>
            <div className="flex items-center gap-2">
              <span className="text-xs text-zinc-500">慢</span>
              <input
                type="range"
                min="0.5"
                max="2"
                step="0.05"
                value={settings.ttsRate}
                onChange={(e) =>
                  db.settings.update(DEFAULT_USER_ID, {
                    ttsRate: parseFloat(e.target.value),
                  })
                }
                className="w-24 accent-indigo-500"
              />
              <span className="text-xs text-zinc-500">快</span>
              <span className="text-sm text-zinc-400 w-10 text-right">
                {settings.ttsRate.toFixed(2)}
              </span>
            </div>
          </div>
        </Card>

        {/* About */}
        <Card className="text-center space-y-1">
          <p className="text-sm text-zinc-400">にほんご v0.1.0</p>
          <p className="text-xs text-zinc-600">
            面向中文母语者的日语学习应用
          </p>
        </Card>
      </div>
    </div>
  );
}
