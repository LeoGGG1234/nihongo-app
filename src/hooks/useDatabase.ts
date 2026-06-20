'use client';

import { useEffect, useState } from 'react';
import { seedDatabase, isDatabaseSeeded } from '@/db/seed';
import { ttsService } from '@/lib/audio/tts';

interface DatabaseState {
  isReady: boolean;
  isLoading: boolean;
  error: Error | null;
}

/**
 * Initialize the database and services on app mount.
 * Safe to call multiple times — seeding is idempotent.
 */
export function useDatabase(): DatabaseState {
  const [state, setState] = useState<DatabaseState>({
    isReady: false,
    isLoading: true,
    error: null,
  });

  useEffect(() => {
    let cancelled = false;

    async function init() {
      try {
        // Initialize TTS (load voices)
        await ttsService.initialize();

        // Check if database needs seeding
        const seeded = await isDatabaseSeeded();
        if (!seeded) {
          await seedDatabase();
        }

        if (!cancelled) {
          setState({ isReady: true, isLoading: false, error: null });
        }
      } catch (err) {
        if (!cancelled) {
          setState({
            isReady: false,
            isLoading: false,
            error:
              err instanceof Error ? err : new Error('Database init failed'),
          });
        }
      }
    }

    init();
    return () => {
      cancelled = true;
    };
  }, []);

  return state;
}
