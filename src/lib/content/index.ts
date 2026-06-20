/**
 * Content provider module — convenience exports and factory function.
 */

export { ContentRegistry } from './registry';
export { PRIORITY, DEDUP_KEYS } from './provider';
export type {
  ContentType,
  ContentTypeMap,
  ContentProvider,
  ContentProviderInfo,
  SearchProvider,
  SeedStrategy,
  SourceReport,
  TypeSeedReport,
  SeedReport,
} from './provider';

// Provider implementations
export { KanaProvider } from './providers/kana-provider';
export { CoreVocabProvider } from './providers/core-vocab-provider';
export { CoreKanjiProvider } from './providers/core-kanji-provider';
export { CoreGrammarProvider } from './providers/core-grammar-provider';
export { CoreReadingProvider } from './providers/core-reading-provider';
export { CoreListeningProvider } from './providers/core-listening-provider';
export {
  ObsidianVocabProvider,
  ObsidianKanjiProvider,
  ObsidianGrammarProvider,
} from './providers/obsidian-provider';
export { JishoSearchProvider } from './providers/jisho-provider';
export type { VocabSearchResult } from './providers/jisho-provider';

import { ContentRegistry } from './registry';
import { KanaProvider } from './providers/kana-provider';
import { CoreVocabProvider } from './providers/core-vocab-provider';
import { CoreKanjiProvider } from './providers/core-kanji-provider';
import { CoreGrammarProvider } from './providers/core-grammar-provider';
import { CoreReadingProvider } from './providers/core-reading-provider';
import { CoreListeningProvider } from './providers/core-listening-provider';
import {
  ObsidianVocabProvider,
  ObsidianKanjiProvider,
  ObsidianGrammarProvider,
} from './providers/obsidian-provider';

/**
 * Create the default registry with all built-in providers.
 *
 * Dedup is driven by `priority` (not registration order):
 *   CORE_SEED(0) < OBSIDIAN(100) < USER_CUSTOM(200)
 *
 * Used by seed.ts and available for tests.
 */
export function createDefaultRegistry(): ContentRegistry {
  const registry = new ContentRegistry();

  // Kana — single source
  registry.registerProvider('kana', new KanaProvider());

  // Vocabulary — core seed (fallback) + Obsidian (override)
  registry.registerProvider('vocabulary', new CoreVocabProvider());
  registry.registerProvider('vocabulary', new ObsidianVocabProvider());

  // Kanji — core seed (fallback) + Obsidian (override)
  registry.registerProvider('kanji', new CoreKanjiProvider());
  registry.registerProvider('kanji', new ObsidianKanjiProvider());

  // Grammar — core seed (fallback, grammar-core-* IDs) + Obsidian (override, grammar-* IDs)
  registry.registerProvider('grammar', new CoreGrammarProvider());
  registry.registerProvider('grammar', new ObsidianGrammarProvider());

  // Reading — core seed only (no Obsidian reading provider)
  registry.registerProvider('readingPassages', new CoreReadingProvider());

  // Listening — core seed only
  registry.registerProvider('listeningExercises', new CoreListeningProvider());

  return registry;
}
