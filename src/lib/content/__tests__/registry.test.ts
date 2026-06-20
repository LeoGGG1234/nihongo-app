/**
 * ContentRegistry unit tests.
 * Uses fake-indexeddb (auto-imported in tests/setup.ts) for real Dexie operations.
 */
import { describe, it, expect, beforeEach } from 'vitest';
import { ContentRegistry } from '../registry';
import { PRIORITY } from '../provider';
import type { ContentProvider, SeedStrategy } from '../provider';
import { db } from '@/db/database';

// ─── Test Helpers ─────────────────────────────────────

interface TestVocab {
  id: string;
  word: string;
  source: string;
}

function makeVocabProvider(
  name: string,
  priority: number,
  items: TestVocab[],
  strategy: SeedStrategy = 'seed_once',
): ContentProvider<TestVocab> {
  return {
    info: { name, description: `Test provider: ${name}` },
    priority,
    strategy,
    load: () => items,
  };
}

// ─── Tests ───────────────────────────────────────────

describe('ContentRegistry', () => {
  // Clear DB before each test to ensure isolation
  beforeEach(async () => {
    await db.vocabulary.clear();
    await db.kanji.clear();
    await db.kana.clear();
    await db.grammar.clear();
  });

  describe('registerProvider', () => {
    it('stores providers by content type', () => {
      const registry = new ContentRegistry();
      const provider = makeVocabProvider('test', PRIORITY.CORE_SEED, []);

      registry.registerProvider('vocabulary', provider as any);

      expect(registry.hasProviders('vocabulary')).toBe(true);
      expect(registry.hasProviders('kanji')).toBe(false);
      expect(registry.getProviders('vocabulary')).toHaveLength(1);
    });

    it('stores multiple providers for the same type', () => {
      const registry = new ContentRegistry();
      const p1 = makeVocabProvider('first', PRIORITY.CORE_SEED, []);
      const p2 = makeVocabProvider('second', PRIORITY.OBSIDIAN, []);

      registry.registerProvider('vocabulary', p1 as any);
      registry.registerProvider('vocabulary', p2 as any);

      const providers = registry.getProviders('vocabulary');
      expect(providers).toHaveLength(2);
      expect(providers[0].info.name).toBe('first');
      expect(providers[1].info.name).toBe('second');
    });
  });

  describe('seedAll — first launch (DB empty)', () => {
    it('seeds a single provider correctly', async () => {
      const registry = new ContentRegistry();
      const provider = makeVocabProvider('test', PRIORITY.CORE_SEED, [
        { id: 'a', word: 'hello', source: 'test' },
        { id: 'b', word: 'world', source: 'test' },
      ]);
      registry.registerProvider('vocabulary', provider as any);

      const report = await registry.seedAll();

      expect(report.vocabulary.totalInserted).toBe(2);
      expect(report.vocabulary.dedupCollisions).toBe(0);
      expect(report.vocabulary.sources[0].itemsKept).toBe(2);

      const items = await db.vocabulary.toArray();
      expect(items).toHaveLength(2);
    });

    it('deduplicates by priority — higher priority wins (not registration order)', async () => {
      const registry = new ContentRegistry();

      // Register low-priority FIRST, but high-priority should still win on collision
      const lowP = makeVocabProvider('low-priority', 0, [
        { id: 'a', word: 'from-low-a', source: 'low' },
        { id: 'b', word: 'from-low-b', source: 'low' },
      ]);
      const highP = makeVocabProvider('high-priority', 100, [
        { id: 'b', word: 'from-high-b', source: 'high' },
        { id: 'c', word: 'from-high-c', source: 'high' },
      ]);

      registry.registerProvider('vocabulary', lowP as any);
      registry.registerProvider('vocabulary', highP as any);

      const report = await registry.seedAll();

      // 3 unique items: a (low), b (high overwrites low), c (high)
      expect(report.vocabulary.totalInserted).toBe(3);
      expect(report.vocabulary.dedupCollisions).toBe(1);

      const items = await db.vocabulary.toArray();
      expect(items).toHaveLength(3);

      const itemA: any = items.find((i: any) => i.id === 'a');
      const itemB: any = items.find((i: any) => i.id === 'b');
      const itemC: any = items.find((i: any) => i.id === 'c');

      expect(itemA.word).toBe('from-low-a'); // No conflict
      expect(itemB.word).toBe('from-high-b'); // Priority wins, not "last registered"
      expect(itemC.word).toBe('from-high-c');
    });

    it('priority wins even when higher-priority is registered first', async () => {
      const registry = new ContentRegistry();

      // Register high-priority FIRST — it should STILL win (old code would lose)
      const highP = makeVocabProvider('high-first', 100, [
        { id: 'x', word: 'high-wins', source: 'high' },
      ]);
      const lowP = makeVocabProvider('low-second', 0, [
        { id: 'x', word: 'low-loses', source: 'low' },
      ]);

      registry.registerProvider('vocabulary', highP as any);
      registry.registerProvider('vocabulary', lowP as any);

      await registry.seedAll();

      const items: any[] = await db.vocabulary.toArray();
      expect(items).toHaveLength(1);
      expect(items[0].word).toBe('high-wins'); // Higher priority, despite being registered first
    });

    it('handles empty providers gracefully', async () => {
      const registry = new ContentRegistry();
      const provider = makeVocabProvider('empty', PRIORITY.CORE_SEED, []);
      registry.registerProvider('vocabulary', provider as any);

      const report = await registry.seedAll();

      expect(report.vocabulary.totalInserted).toBe(0);
      expect(report.vocabulary.dedupCollisions).toBe(0);
    });

    it('handles provider that throws without crashing other providers', async () => {
      const registry = new ContentRegistry();

      const badProvider: ContentProvider<any> = {
        info: { name: 'bad-provider' },
        priority: PRIORITY.CORE_SEED,
        strategy: 'seed_once',
        load: () => {
          throw new Error('Simulated failure');
        },
      };
      const goodProvider = makeVocabProvider('good', PRIORITY.CORE_SEED, [
        { id: 'x', word: 'survived', source: 'good' },
      ]);

      registry.registerProvider('vocabulary', badProvider);
      registry.registerProvider('vocabulary', goodProvider as any);

      const report = await registry.seedAll();

      expect(report.vocabulary.totalInserted).toBe(1);
      const items: any[] = await db.vocabulary.toArray();
      expect(items).toHaveLength(1);
    });

    it('handles async providers correctly', async () => {
      const registry = new ContentRegistry();

      const asyncProvider: ContentProvider<any> = {
        info: { name: 'async' },
        priority: PRIORITY.CORE_SEED,
        strategy: 'seed_once',
        load: async () => [
          { id: 'async-1', word: 'loaded-async', source: 'async' },
        ],
      };

      registry.registerProvider('vocabulary', asyncProvider);
      const report = await registry.seedAll();

      expect(report.vocabulary.totalInserted).toBe(1);
    });

    it('seeds multiple content types independently', async () => {
      const registry = new ContentRegistry();

      const vocabProvider = makeVocabProvider('vocab', PRIORITY.CORE_SEED, [
        { id: 'v1', word: 'dog', source: 'vocab' },
      ]);

      const kanaProvider: ContentProvider<any> = {
        info: { name: 'kana' },
        priority: PRIORITY.CORE_SEED,
        strategy: 'seed_once',
        load: () => [
          { id: 'hiragana-a', character: 'あ', type: 'hiragana', group: 'a' },
        ],
      };

      registry.registerProvider('vocabulary', vocabProvider as any);
      registry.registerProvider('kana', kanaProvider);

      const report = await registry.seedAll();

      expect(report.vocabulary.totalInserted).toBe(1);
      expect(report.kana.totalInserted).toBe(1);

      const vocabItems = await db.vocabulary.toArray();
      const kanaItems = await db.kana.toArray();
      expect(vocabItems).toHaveLength(1);
      expect(kanaItems).toHaveLength(1);
    });

    it('SeedReport::dedupCollisions counts correctly with 3 providers', async () => {
      const registry = new ContentRegistry();

      const p1 = makeVocabProvider('p1', 0, [
        { id: 'shared', word: 'v1', source: 'p1' },
      ]);
      const p2 = makeVocabProvider('p2', 10, [
        { id: 'shared', word: 'v2', source: 'p2' },
      ]);
      const p3 = makeVocabProvider('p3', 20, [
        { id: 'shared', word: 'v3', source: 'p3' },
      ]);

      registry.registerProvider('vocabulary', p1 as any);
      registry.registerProvider('vocabulary', p2 as any);
      registry.registerProvider('vocabulary', p3 as any);

      const report = await registry.seedAll();

      expect(report.vocabulary.totalInserted).toBe(1); // Only one survives
      expect(report.vocabulary.dedupCollisions).toBe(2); // 2 overwrites

      const items: any[] = await db.vocabulary.toArray();
      expect(items).toHaveLength(1);
      expect(items[0].word).toBe('v3'); // Highest priority wins
    });

    it('SourceReport correctly tracks itemsLoaded vs itemsKept', async () => {
      const registry = new ContentRegistry();

      const core = makeVocabProvider('core', PRIORITY.CORE_SEED, [
        { id: 'a', word: 'core-a', source: 'core' },
        { id: 'b', word: 'core-b', source: 'core' },
      ]);
      const obsidian = makeVocabProvider('obsidian', PRIORITY.OBSIDIAN, [
        { id: 'b', word: 'obsidian-b', source: 'obsidian' },
      ]);

      registry.registerProvider('vocabulary', core as any);
      registry.registerProvider('vocabulary', obsidian as any);

      const report = await registry.seedAll();

      const coreReport = report.vocabulary.sources[0];
      const obsidianReport = report.vocabulary.sources[1];

      expect(coreReport.name).toBe('core');
      expect(coreReport.itemsLoaded).toBe(2);
      expect(coreReport.itemsKept).toBe(1); // 'b' overwritten by obsidian

      expect(obsidianReport.name).toBe('obsidian');
      expect(obsidianReport.itemsLoaded).toBe(1);
      expect(obsidianReport.itemsKept).toBe(1);
    });

    it('mixed seed_once + sync_always providers all load on first launch', async () => {
      const registry = new ContentRegistry();

      const core = makeVocabProvider('core', PRIORITY.CORE_SEED, [
        { id: 'a', word: 'core-a', source: 'core' },
        { id: 'b', word: 'core-b', source: 'core' },
      ], 'seed_once');
      const obsidian = makeVocabProvider('obsidian', PRIORITY.OBSIDIAN, [
        { id: 'b', word: 'obsidian-b', source: 'obsidian' },
        { id: 'c', word: 'obsidian-c', source: 'obsidian' },
      ], 'sync_always');

      registry.registerProvider('vocabulary', core as any);
      registry.registerProvider('vocabulary', obsidian as any);

      const report = await registry.seedAll();

      // 3 unique: a (core), b (obsidian overwrites), c (obsidian)
      expect(report.vocabulary.totalInserted).toBe(3);
      expect(report.vocabulary.sources[0].itemsKept).toBe(1); // core lost 'b'
      expect(report.vocabulary.sources[1].itemsKept).toBe(2); // obsidian kept both

      const items: any[] = await db.vocabulary.toArray();
      expect(items).toHaveLength(3);
    });
  });

  describe('seedAll — subsequent launch (DB has data)', () => {
    it('skips seed_once providers when DB already has data', async () => {
      // Pre-populate
      await db.vocabulary.bulkAdd([
        { id: 'existing', word: 'already-there', source: 'manual' },
      ] as any);

      const registry = new ContentRegistry();
      const provider = makeVocabProvider('test', PRIORITY.CORE_SEED, [
        { id: 'a', word: 'should-not-be-added', source: 'test' },
      ], 'seed_once');
      registry.registerProvider('vocabulary', provider as any);

      const report = await registry.seedAll();

      expect(report.vocabulary.totalInserted).toBe(0);
      expect(report.vocabulary.sources[0].itemsLoaded).toBe(0);

      const items: any[] = await db.vocabulary.toArray();
      expect(items).toHaveLength(1);
      expect(items[0].word).toBe('already-there');
    });

    it('sync_always providers LOAD on subsequent launch (the Obsidian update fix)', async () => {
      // Simulate Day 1: seed_once data already in DB
      await db.vocabulary.bulkAdd([
        { id: 'a', word: 'core-a', source: 'core' },
        { id: 'b', word: 'old-obsidian-b', source: 'obsidian' },
      ] as any);

      // Day 2: Obsidian has updated content (sync_always)
      const registry = new ContentRegistry();
      const obsidian = makeVocabProvider('obsidian', PRIORITY.OBSIDIAN, [
        { id: 'b', word: 'updated-obsidian-b', source: 'obsidian' }, // updated
        { id: 'c', word: 'new-obsidian-c', source: 'obsidian' }, // new
      ], 'sync_always');
      registry.registerProvider('vocabulary', obsidian as any);

      const report = await registry.seedAll();

      // sync_always should upsert: 'b' updated, 'c' added
      // 'a' from core remains untouched (seed_once not reloaded)
      expect(report.vocabulary.totalInserted).toBe(2);

      const items: any[] = await db.vocabulary.toArray();
      expect(items).toHaveLength(3); // a (core) + b (obsidian updated) + c (obsidian new)
      expect(items.find((i: any) => i.id === 'b').word).toBe('updated-obsidian-b');
      expect(items.find((i: any) => i.id === 'c').word).toBe('new-obsidian-c');
      expect(items.find((i: any) => i.id === 'a').word).toBe('core-a'); // core untouched
    });

    it('mixed: only sync_always providers load on subsequent launch', async () => {
      // Pre-populate
      await db.vocabulary.bulkAdd([
        { id: 'a', word: 'core-a', source: 'core' },
      ] as any);

      const registry = new ContentRegistry();
      const core = makeVocabProvider('core', PRIORITY.CORE_SEED, [
        { id: 'a', word: 'core-a-v2', source: 'core' }, // would overwrite if loaded
        { id: 'b', word: 'core-b', source: 'core' },
      ], 'seed_once');
      const obsidian = makeVocabProvider('obsidian', PRIORITY.OBSIDIAN, [
        { id: 'c', word: 'obsidian-c', source: 'obsidian' },
      ], 'sync_always');

      registry.registerProvider('vocabulary', core as any);
      registry.registerProvider('vocabulary', obsidian as any);

      await registry.seedAll();

      const items: any[] = await db.vocabulary.toArray();
      // core-a stays as 'core-a' (seed_once skipped, not reloaded)
      // core-b was never added (seed_once skipped)
      // obsidian-c was upserted (sync_always ran)
      expect(items).toHaveLength(2);
      expect(items.find((i: any) => i.id === 'a').word).toBe('core-a'); // unchanged
      expect(items.find((i: any) => i.id === 'c').word).toBe('obsidian-c');
      expect(items.find((i: any) => i.id === 'b')).toBeUndefined(); // never seeded
    });

    it('sync_always obsidian overwrites old data on subsequent launch (bulkPut upsert)', async () => {
      // Pre-populate with Day 1 data
      await db.vocabulary.bulkAdd([
        { id: 'shared', word: 'old-core', source: 'core' },
      ] as any);

      // Day 2: Obsidian sync_always brings updated version of same key
      const registry = new ContentRegistry();
      const obsidian = makeVocabProvider('obsidian', PRIORITY.OBSIDIAN, [
        { id: 'shared', word: 'obsidian-overwrite', source: 'obsidian' },
      ], 'sync_always');
      registry.registerProvider('vocabulary', obsidian as any);

      await registry.seedAll();

      const items: any[] = await db.vocabulary.toArray();
      expect(items).toHaveLength(1);
      expect(items[0].word).toBe('obsidian-overwrite'); // bulkPut upserted
    });
  });

  describe('getProviders / hasProviders', () => {
    it('returns empty array for unregistered type', () => {
      const registry = new ContentRegistry();
      expect(registry.getProviders('vocabulary')).toEqual([]);
      expect(registry.hasProviders('vocabulary')).toBe(false);
    });
  });
});
