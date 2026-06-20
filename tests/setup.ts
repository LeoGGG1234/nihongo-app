import '@testing-library/jest-dom/vitest';

// Mock SpeechSynthesis for tests
if (typeof window !== 'undefined' && !window.speechSynthesis) {
  Object.defineProperty(window, 'speechSynthesis', {
    value: {
      speak: () => {},
      cancel: () => {},
      getVoices: () => [],
      addEventListener: () => {},
      removeEventListener: () => {},
    },
    writable: true,
  });
}

// Mock indexedDB via fake-indexeddb for Dexie
// Note: Dexie works with jsdom but needs indexedDB
import 'fake-indexeddb/auto';
