import { allKana } from '@/lib/data/kana-data';
import type { Kana } from '@/db/types';
import type { ContentProvider } from '../provider';
import { PRIORITY } from '../provider';

export class KanaProvider implements ContentProvider<Kana> {
  readonly info = {
    name: 'kana-data',
    version: '1.0',
    description: 'All hiragana and katakana characters with stroke data',
  };
  readonly priority = PRIORITY.CORE_SEED;
  readonly strategy = 'seed_once' as const;

  load(): Kana[] {
    return allKana;
  }
}
