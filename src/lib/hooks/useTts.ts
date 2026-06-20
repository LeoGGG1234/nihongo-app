'use client';

import { useCallback, useState } from 'react';
import { ttsService } from '@/lib/audio/tts';

interface UseTtsReturn {
  speak: (text: string, rate?: number) => Promise<void>;
  speakSlowly: (text: string) => Promise<void>;
  stop: () => void;
  isSpeaking: boolean;
  isSupported: boolean;
}

export function useTts(): UseTtsReturn {
  const [isSpeaking, setIsSpeaking] = useState(false);

  const speak = useCallback(async (text: string, rate?: number) => {
    setIsSpeaking(true);
    try {
      await ttsService.speak(text, { rate });
    } finally {
      setIsSpeaking(false);
    }
  }, []);

  const speakSlowly = useCallback(async (text: string) => {
    setIsSpeaking(true);
    try {
      await ttsService.speakSlowly(text);
    } finally {
      setIsSpeaking(false);
    }
  }, []);

  const stop = useCallback(() => {
    ttsService.cancel();
    setIsSpeaking(false);
  }, []);

  return {
    speak,
    speakSlowly,
    stop,
    isSpeaking,
    isSupported: ttsService.isSupported,
  };
}
