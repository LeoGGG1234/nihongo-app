'use client';

import { Card } from '@/components/ui/Card';
import Link from 'next/link';

const modules = [
  { href: '/free/vocabulary', icon: '📚', title: '词汇训练', desc: 'SRS 间隔重复记忆' },
  { href: '/free/kanji', icon: '漢', title: '汉字探索', desc: '中日汉字对比学习' },
  { href: '/free/grammar', icon: '📝', title: '语法练习', desc: '助词、活用、句构' },
  { href: '/free/reading', icon: '📖', title: '阅读理解', desc: '分级文章 + 振り仮名' },
  { href: '/free/listening', icon: '🎧', title: '听力训练', desc: '听写、跟读、辨音' },
];

export default function FreePage() {
  return (
    <div className="min-h-screen bg-zinc-950">
      <div className="max-w-md mx-auto px-4 py-6 pb-24 space-y-4">
        <div className="flex items-center gap-3 mb-2">
          <Link href="/" className="text-zinc-500 hover:text-zinc-300">← 返回</Link>
          <h1 className="text-xl font-bold text-zinc-100">自由练习</h1>
        </div>
        <p className="text-sm text-zinc-500">选择模块进行针对性练习</p>
        <div className="grid grid-cols-1 gap-3">
          {modules.map((mod) => (
            <Link key={mod.href} href={mod.href}>
              <Card hover className="flex items-center gap-4">
                <span className="text-3xl">{mod.icon}</span>
                <div>
                  <h3 className="font-medium text-zinc-200">{mod.title}</h3>
                  <p className="text-sm text-zinc-500">{mod.desc}</p>
                </div>
                <span className="ml-auto text-zinc-600">→</span>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
