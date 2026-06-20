/**
 * Jisho.org API client with IndexedDB caching.
 *
 * Jisho is a free Japanese-English dictionary API.
 * Rate limit: ~3 requests/second. Cache TTL: 30 days.
 */

import { db } from '@/db/database';
import { CACHE_TTL_MS, JISHO_API_BASE } from '@/lib/constants';

// ─── Types ────────────────────────────────────────────

export interface JishoWord {
  slug: string;
  is_common: boolean;
  tags: string[];
  jlpt: string[];
  japanese: Array<{
    word?: string;
    reading: string;
  }>;
  senses: Array<{
    english_definitions: string[];
    parts_of_speech: string[];
    tags: string[];
    info: string[];
    see_also: string[];
  }>;
}

export interface JishoResponse {
  meta: { status: number };
  data: JishoWord[];
}

export interface JishoSearchResult {
  words: JishoWord[];
  fromCache: boolean;
}

// ─── Cache Helpers ────────────────────────────────────

async function getCached<T>(key: string): Promise<T | null> {
  const entry = await db.cacheIndex.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiry) {
    await db.cacheIndex.delete(key);
    return null;
  }
  return entry.data as T;
}

async function setCache(key: string, data: unknown): Promise<void> {
  await db.cacheIndex.put({
    key,
    data,
    expiry: Date.now() + CACHE_TTL_MS,
    createdAt: Date.now(),
  });
}

// ─── API Client ───────────────────────────────────────

/**
 * Search Jisho for Japanese words.
 * Results are cached in IndexedDB for 30 days.
 */
export async function searchJisho(query: string): Promise<JishoSearchResult> {
  const cacheKey = `jisho:search:${query.trim().toLowerCase()}`;

  // Check cache first
  const cached = await getCached<JishoWord[]>(cacheKey);
  if (cached) {
    return { words: cached, fromCache: true };
  }

  // Fetch from Jisho API
  const url = `${JISHO_API_BASE}/search/words?keyword=${encodeURIComponent(query)}`;
  const res = await fetch(url);

  if (!res.ok) {
    throw new Error(`Jisho API error: ${res.status} ${res.statusText}`);
  }

  const json: JishoResponse = await res.json();
  const words = json.data ?? [];

  // Cache the result
  await setCache(cacheKey, words);

  return { words, fromCache: false };
}

/**
 * Look up a specific word by exact match.
 */
export async function lookupWord(word: string): Promise<JishoWord | null> {
  const { words } = await searchJisho(word);
  // Try to find exact match on either the word or reading
  const exact = words.find(
    (w) =>
      w.japanese.some((j) => j.word === word || j.reading === word) ||
      w.slug === word,
  );
  return exact ?? words[0] ?? null;
}

/**
 * Search with pagination support (Jisho API uses page-based pagination).
 */
export async function searchJishoPaginated(
  query: string,
  page: number = 1,
): Promise<JishoSearchResult> {
  const cacheKey = `jisho:search:${query.trim().toLowerCase()}:p${page}`;

  const cached = await getCached<JishoWord[]>(cacheKey);
  if (cached) {
    return { words: cached, fromCache: true };
  }

  const url = `${JISHO_API_BASE}/search/words?keyword=${encodeURIComponent(query)}&page=${page}`;
  const res = await fetch(url);

  if (!res.ok) {
    throw new Error(`Jisho API error: ${res.status} ${res.statusText}`);
  }

  const json: JishoResponse = await res.json();
  const words = json.data ?? [];

  await setCache(cacheKey, words);

  return { words, fromCache: false };
}

/**
 * Clear all Jisho-related cache entries.
 */
export async function clearJishoCache(): Promise<void> {
  const keys = await db.cacheIndex.filter((e) => e.key.startsWith('jisho:')).keys();
  await db.cacheIndex.bulkDelete(keys as string[]);
}
