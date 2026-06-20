import { coreReadingSeed } from '@/lib/data/reading-seed';
import type { ReadingPassage } from '@/db/types';
import type { ContentProvider } from '../provider';
import { PRIORITY } from '../provider';

export class CoreReadingProvider implements ContentProvider<ReadingPassage> {
  readonly info = {
    name: 'core-reading-seed',
    version: '1.0',
    description: 'Graded reading passages N5→N4 with furigana, vocabulary, and comprehension questions',
  };
  readonly priority = PRIORITY.CORE_SEED;
  readonly strategy = 'seed_once' as const;

  load(): ReadingPassage[] {
    return coreReadingSeed;
  }
}
