import { coreKanjiSeed } from '@/lib/data/kanji-seed';
import type { Kanji } from '@/db/types';
import type { ContentProvider } from '../provider';
import { PRIORITY } from '../provider';

export class CoreKanjiProvider implements ContentProvider<Kanji> {
  readonly info = {
    name: 'core-kanji-seed',
    version: '1.0',
    description: 'Hand-curated N5 kanji with Chinese comparison data',
  };
  readonly priority = PRIORITY.CORE_SEED;
  readonly strategy = 'seed_once' as const;

  load(): Kanji[] {
    return coreKanjiSeed;
  }
}
