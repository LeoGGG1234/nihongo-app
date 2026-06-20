/**
 * ContentRegistry — central coordinator for content providers.
 *
 * Holds ordered provider lists per content type, loads all providers,
 * deduplicates by priority (higher priority wins on same-key collision),
 * and seeds IndexedDB.
 *
 * Two-phase seeding:
 * - First launch (DB empty): all providers load → dedup → bulkAdd
 * - Subsequent launches: seed_once providers are skipped;
 *   sync_always providers load → dedup → bulkPut (upsert)
 */
import { db } from '@/db/database';
import type {
  ContentType,
  ContentTypeMap,
  ContentProvider,
  SourceReport,
  TypeSeedReport,
  SeedReport,
} from './provider';
import { DEDUP_KEYS } from './provider';

/** Dexie table reference lookup — avoids `(db as any)[type]` */
const TABLES = {
  vocabulary: db.vocabulary,
  kanji: db.kanji,
  grammar: db.grammar,
  kana: db.kana,
  readingPassages: db.readingPassages,
  listeningExercises: db.listeningExercises,
} as const;

interface LoadedEntry {
  item: unknown;
  source: string;
  priority: number;
}

export class ContentRegistry {
  private providers = new Map<ContentType, ContentProvider<any>[]>();

  // ─── Registration ──────────────────────────────────

  /**
   * Register a provider for a content type.
   * Registration order is preserved for introspection but does NOT drive
   * dedup — that's determined by each provider's `priority` value.
   */
  registerProvider<T extends ContentType>(
    type: T,
    provider: ContentProvider<ContentTypeMap[T]>,
  ): void {
    const list = this.providers.get(type) ?? [];
    list.push(provider);
    this.providers.set(type, list);
  }

  // ─── Seeding ───────────────────────────────────────

  /**
   * Load all registered providers and seed IndexedDB.
   *
   * Idempotency:
   * - Types with only `seed_once` providers: skipped when DB already has data.
   * - Types with at least one `sync_always` provider: always run —
   *   seed_once providers are skipped on subsequent runs (their data is already
   *   in DB), but sync_always providers load and upsert every time.
   *
   * Dedup: higher `priority` wins on same-key collision (Map keyed by DEDUP_KEY).
   *
   * Returns a SeedReport describing what was loaded, dedup collisions,
   * and per-source contribution.
   */
  async seedAll(): Promise<SeedReport> {
    const report = {} as SeedReport;

    for (const type of this.providers.keys()) {
      const typeProviders = this.providers.get(type)!;
      if (typeProviders.length === 0) continue;

      const table = TABLES[type];
      const count = await table.count();
      const isFirstLaunch = count === 0;

      // Separate providers by strategy
      const seedOnce = typeProviders.filter((p) => p.strategy === 'seed_once');
      const syncAlways = typeProviders.filter(
        (p) => p.strategy === 'sync_always',
      );

      // Guard: skip if DB has data and there are no sync_always providers to refresh
      if (!isFirstLaunch && syncAlways.length === 0) {
        report[type] = this.emptyReport(typeProviders);
        continue;
      }

      // Determine which providers to load
      const providersToLoad = isFirstLaunch
        ? typeProviders // First launch: load everything
        : syncAlways; // Subsequent: only sync_always (seed_once data is already in DB)

      // Load from selected providers
      const loaded: LoadedEntry[] = [];
      for (const provider of providersToLoad) {
        try {
          const items = await provider.load();
          for (const item of items) {
            loaded.push({
              item,
              source: provider.info.name,
              priority: provider.priority,
            });
          }
        } catch (err) {
          console.error(
            `[ContentRegistry] Provider "${provider.info.name}" failed:`,
            err,
          );
          // Continue with other providers
        }
      }

      // Dedup: higher priority wins on same-key collision.
      // This is the key fix — priority now drives dedup, not registration order.
      const dedupKey = DEDUP_KEYS[type];
      const seen = new Map<string, LoadedEntry>();
      for (const entry of loaded) {
        const key = dedupKey(entry.item as any);
        const existing = seen.get(key);
        if (!existing || entry.priority > existing.priority) {
          seen.set(key, entry);
        }
      }

      const merged = Array.from(seen.values());
      const collisions = loaded.length - merged.length;

      // Write to IndexedDB
      // - First launch: bulkAdd (all tables empty, guaranteed no conflicts)
      // - Subsequent sync_always: bulkPut (upsert over existing seed_once data)
      // Use type assertion because EntityTable union types have
      // incompatible bulkAdd/bulkPut overloads across different primary key types
      if (merged.length > 0) {
        if (isFirstLaunch) {
          await (table as any).bulkAdd(merged.map((e) => e.item));
        } else {
          await (table as any).bulkPut(merged.map((e) => e.item));
        }
      }

      // Build per-source stats
      const sourceCounts = new Map<string, number>();
      for (const entry of merged) {
        sourceCounts.set(
          entry.source,
          (sourceCounts.get(entry.source) ?? 0) + 1,
        );
      }

      report[type] = {
        totalInserted: merged.length,
        dedupCollisions: collisions,
        sources: typeProviders.map((p) => ({
          name: p.info.name,
          itemsLoaded: loaded.filter((e) => e.source === p.info.name).length,
          itemsKept: sourceCounts.get(p.info.name) ?? 0,
        })),
      };
    }

    // Log report in development
    if (process.env.NODE_ENV === 'development') {
      console.log('[ContentRegistry] Seed report:', report);
    }

    return report;
  }

  // ─── Introspection ─────────────────────────────────

  /**
   * Get all registered providers for a content type (useful for testing).
   */
  getProviders<T extends ContentType>(
    type: T,
  ): ContentProvider<ContentTypeMap[T]>[] {
    return (this.providers.get(type) ?? []) as ContentProvider<
      ContentTypeMap[T]
    >[];
  }

  /**
   * Check if any providers are registered for a given type.
   */
  hasProviders(type: ContentType): boolean {
    return (this.providers.get(type)?.length ?? 0) > 0;
  }

  // ─── Helpers ───────────────────────────────────────

  private emptyReport(providers: ContentProvider<any>[]): TypeSeedReport {
    return {
      totalInserted: 0,
      dedupCollisions: 0,
      sources: providers.map((p) => ({
        name: p.info.name,
        itemsLoaded: 0,
        itemsKept: 0,
      })),
    };
  }
}
