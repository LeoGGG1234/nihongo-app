/**
 * Content Provider interfaces for the nihongo learning app.
 *
 * Two provider families:
 * - ContentProvider<T>: bulk seed data loaded at app startup
 * - SearchProvider<TQuery, TResult>: on-demand runtime search
 */

import type { Vocabulary, Kanji, GrammarPoint, Kana, ReadingPassage, ListeningExercise } from '@/db/types';

// ─── Seed Strategy ──────────────────────────────────────

/**
 * Controls how the registry handles a provider across multiple app launches.
 *
 * - `seed_once`: Static baseline data. Only seeded on first launch (DB empty).
 *                Subsequent launches skip this provider entirely.
 * - `sync_always`: Dynamic user-owned content. Loaded and upserted on every launch,
 *                  even when the DB already has data. Use for Obsidian vaults,
 *                  user-authored content, or any data that evolves independently.
 */
export type SeedStrategy = 'seed_once' | 'sync_always';

// ─── Priority Constants ────────────────────────────────

/**
 * Priority tiers for content providers.
 * Higher numbers win when two providers return items with the same dedup key.
 *
 * Power structure:
 *   CORE_SEED (fallback) < JMDICT_IMPORT (bulk dict) < OBSIDIAN (user notes) < USER_CUSTOM (manual edits)
 *
 * User-authored content always outranks machine-imported or seed data.
 */
export const PRIORITY = {
  /** Hand-curated seed data — lowest priority, fallback only */
  CORE_SEED: 0,
  /** Bulk imports from JMdict or similar dictionaries */
  JMDICT_IMPORT: 10,
  /** User's Obsidian vault exports — overrides dictionaries and core seed */
  OBSIDIAN: 100,
  /** User manually edited / custom provider — always wins */
  USER_CUSTOM: 200,
} as const;

// ─── Provider Info ──────────────────────────────────────

export interface ContentProviderInfo {
  /** Human-readable identifier for logging and debug */
  readonly name: string;
  readonly version?: string;
  readonly description?: string;
}

// ─── Seed Provider Interface ────────────────────────────

/**
 * Generic seed data provider.
 * Each provider represents one source of truth for a content type.
 *
 * @template T - Entity type (Vocabulary, Kanji, GrammarPoint, or Kana)
 */
export interface ContentProvider<T> {
  readonly info: ContentProviderInfo;
  /** Priority tier — higher wins on dedup collision */
  readonly priority: number;
  /**
   * Sync strategy.
   * - `seed_once` (default): only loaded on first launch when DB is empty.
   * - `sync_always`: loaded and upserted on every launch — use for dynamic content.
   */
  readonly strategy: SeedStrategy;
  /** Load all items from this source. Sync or async. */
  load(): T[] | Promise<T[]>;
}

// ─── Search Provider Interface ──────────────────────────

/**
 * On-demand search provider.
 * Separate from ContentProvider because search is per-query,
 * not bulk-load, and doesn't write directly to entity tables.
 */
export interface SearchProvider<TQuery, TResult> {
  readonly info: ContentProviderInfo;
  search(query: TQuery): Promise<TResult>;
}

// ─── Content Type Registry ──────────────────────────────

/**
 * Maps content type strings to their entity types.
 * Used by ContentRegistry for type-safe registration and dedup.
 */
export interface ContentTypeMap {
  vocabulary: Vocabulary;
  kanji: Kanji;
  grammar: GrammarPoint;
  kana: Kana;
  readingPassages: ReadingPassage;
  listeningExercises: ListeningExercise;
}

export type ContentType = keyof ContentTypeMap;

/**
 * Dedup key extractors — defines what makes two items "the same"
 * for each content type.
 */
export const DEDUP_KEYS: {
  [K in ContentType]: (item: ContentTypeMap[K]) => string;
} = {
  vocabulary: (v) => v.id,
  kanji: (k) => k.character,
  grammar: (g) => g.id,
  kana: (k) => k.id,
  readingPassages: (p) => p.id,
  listeningExercises: (e) => e.id,
};

// ─── Seed Report ────────────────────────────────────────

export interface SourceReport {
  name: string;
  itemsLoaded: number;
  itemsKept: number;
}

export interface TypeSeedReport {
  totalInserted: number;
  dedupCollisions: number;
  sources: SourceReport[];
}

export type SeedReport = Record<ContentType, TypeSeedReport>;
