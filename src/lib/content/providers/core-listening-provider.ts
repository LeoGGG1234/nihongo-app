/**
 * CoreListeningProvider — seeds hand-curated listening practice exercises.
 *
 * Strategy: seed_once
 * Priority: CORE_SEED (0) — lowest, allows future override by user-custom providers
 */
import { coreListeningSeed } from '@/lib/data/listening-seed';
import type { ListeningExercise } from '@/db/types';
import type { ContentProvider } from '../provider';
import { PRIORITY } from '../provider';

export class CoreListeningProvider implements ContentProvider<ListeningExercise> {
  readonly info = {
    name: 'core-listening-seed',
    version: '1.0',
    description:
      'Listening practice exercises: dictation (15), discrimination (15), number-listening (10) — N5/N4',
  };
  readonly priority = PRIORITY.CORE_SEED;
  readonly strategy = 'seed_once' as const;

  load(): ListeningExercise[] {
    return coreListeningSeed;
  }
}
