import { coreGrammarSeed } from '@/lib/data/grammar-seed';
import type { GrammarPoint } from '@/db/types';
import type { ContentProvider } from '../provider';
import { PRIORITY } from '../provider';

export class CoreGrammarProvider implements ContentProvider<GrammarPoint> {
  readonly info = {
    name: 'core-grammar-seed',
    version: '1.0',
    description: 'Hand-curated N5/N4 grammar points with structure breakdown and examples',
  };
  readonly priority = PRIORITY.CORE_SEED;
  readonly strategy = 'seed_once' as const;

  load(): GrammarPoint[] {
    return coreGrammarSeed;
  }
}
