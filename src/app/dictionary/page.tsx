'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import Link from 'next/link';

export default function DictionaryPage() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<unknown[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const handleSearch = async () => {
    if (!query.trim()) return;
    setLoading(true);
    setSearched(true);

    try {
      // Jisho API: free, no key needed
      const res = await fetch(
        `https://jisho.org/api/v1/search/words?keyword=${encodeURIComponent(query)}`
      );
      const data = await res.json();
      setResults(data.data ?? []);
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950">
      <div className="max-w-md mx-auto px-4 py-6 pb-24 space-y-4">
        <div className="flex items-center gap-3 mb-2">
          <Link href="/" className="text-zinc-500 hover:text-zinc-300">← 返回</Link>
          <h1 className="text-xl font-bold text-zinc-100">词典</h1>
        </div>

        {/* Search bar */}
        <div className="flex gap-2">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            placeholder="输入日语单词、汉字或英文..."
            className="flex-1 px-4 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-indigo-500"
          />
          <Button variant="primary" onClick={handleSearch} disabled={loading}>
            {loading ? '...' : '搜索'}
          </Button>
        </div>

        {/* Results */}
        {searched && (
          <div className="space-y-3">
            {results.length === 0 && !loading && (
              <Card>
                <p className="text-zinc-500 text-center py-4">未找到结果</p>
              </Card>
            )}
            {results.map((item: any, i) => (
              <Card key={i} hover>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xl font-medium text-zinc-100">
                      {item.japanese?.[0]?.word || item.japanese?.[0]?.reading || '—'}
                    </span>
                    {item.japanese?.[0]?.reading && (
                      <span className="text-sm text-indigo-400">
                        {item.japanese[0].reading}
                      </span>
                    )}
                    {item.is_common && (
                      <span className="text-xs bg-indigo-500/20 text-indigo-400 px-1.5 py-0.5 rounded">
                        常用
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-zinc-400">
                    {item.senses?.[0]?.english_definitions?.join(', ') ?? ''}
                  </p>
                  {item.jlpt?.length > 0 && (
                    <p className="text-xs text-zinc-600">
                      {item.jlpt.map((j: string) => j.replace('jlpt-', 'N').toUpperCase()).join(' · ')}
                    </p>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )}

        {!searched && (
          <Card className="text-center py-8 space-y-2">
            <p className="text-4xl">📔</p>
            <p className="text-sm text-zinc-500">
              输入日语单词、汉字或英文来查询
            </p>
            <p className="text-xs text-zinc-600">
              数据来自 Jisho.org
            </p>
          </Card>
        )}
      </div>
    </div>
  );
}
