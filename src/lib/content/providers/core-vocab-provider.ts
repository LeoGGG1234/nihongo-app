import { coreVocabSeed } from '@/lib/data/vocab-seed';
import type { Vocabulary } from '@/db/types';
import type { ContentProvider } from '../provider';
import { PRIORITY } from '../provider';

export class CoreVocabProvider implements ContentProvider<Vocabulary> {
  readonly info = {
    name: 'core-vocab-seed',
    version: '1.0',
    description: 'Hand-curated N5 vocabulary with Chinese false-friend warnings',
  };
  readonly priority = PRIORITY.CORE_SEED;
  readonly strategy = 'seed_once' as const;

  load(): Vocabulary[] {
    return coreVocabSeed;
  }
}
