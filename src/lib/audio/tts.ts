/**
 * Web Speech API Text-to-Speech service.
 * Provides Japanese TTS with configurable rate and voice selection.
 */
export class TtsService {
  private voices: SpeechSynthesisVoice[] = [];
  private initialized = false;

  get isSupported(): boolean {
    return typeof window !== 'undefined' && 'speechSynthesis' in window;
  }

  async initialize(): Promise<void> {
    if (!this.isSupported || this.initialized) return;

    const voices = speechSynthesis.getVoices();
    if (voices.length > 0) {
      this.voices = voices.filter((v) => v.lang.startsWith('ja'));
      this.initialized = true;
    } else {
      // Voices load asynchronously on some browsers (Chrome)
      await new Promise<void>((resolve) => {
        speechSynthesis.addEventListener(
          'voiceschanged',
          () => {
            this.voices = speechSynthesis
              .getVoices()
              .filter((v) => v.lang.startsWith('ja'));
            this.initialized = true;
            resolve();
          },
          { once: true }
        );
      });
    }
  }

  get japaneseVoices(): SpeechSynthesisVoice[] {
    return this.voices;
  }

  speak(
    text: string,
    options?: { rate?: number; pitch?: number; voice?: string }
  ): Promise<void> {
    if (!this.isSupported) {
      console.warn('TTS not supported in this browser');
      return Promise.resolve();
    }

    // Cancel any ongoing speech to prevent queue buildup
    speechSynthesis.cancel();

    return new Promise((resolve, reject) => {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'ja-JP';
      utterance.rate = options?.rate ?? 0.85; // Slower default for learners
      utterance.pitch = options?.pitch ?? 1.0;

      // Select preferred voice if available
      if (options?.voice) {
        const voice = this.voices.find((v) => v.name === options.voice);
        if (voice) utterance.voice = voice;
      } else if (this.voices.length > 0) {
        // Prefer a high-quality Japanese voice
        const preferred = this.voices.find(
          (v) =>
            v.name.includes('Kyoko') ||
            v.name.includes('Otoya') ||
            v.name.includes('Google') ||
            v.name.includes('Microsoft')
        );
        utterance.voice = preferred ?? this.voices[0];
      }

      utterance.onend = () => resolve();
      utterance.onerror = (e) => {
        // Don't reject — TTS errors are usually non-critical
        console.warn('TTS error:', e.error);
        resolve();
      };

      speechSynthesis.speak(utterance);
    });
  }

  /**
   * Speak a single word or phrase, slower for clarity.
   */
  speakSlowly(text: string): Promise<void> {
    return this.speak(text, { rate: 0.6 });
  }

  /**
   * Cancel any ongoing speech.
   */
  cancel(): void {
    if (this.isSupported) {
      speechSynthesis.cancel();
    }
  }
}

// Singleton instance
export const ttsService = new TtsService();
