'use client';

import { useState, useCallback } from 'react';
import type { Kana } from '@/db/types';
import { useTts } from '@/lib/hooks/useTts';
import { Button } from '@/components/ui/Button';

interface KanaFlashcardProps {
  kana: Kana;
  showDerivation?: boolean;
  onKnown?: () => void;
  onUnknown?: () => void;
}

export function KanaFlashcard({
  kana,
  showDerivation = true,
  onKnown,
  onUnknown,
}: KanaFlashcardProps) {
  const { speak, isSpeaking } = useTts();
  const [flipped, setFlipped] = useState(false);

  const handleFlip = useCallback(() => {
    setFlipped((prev) => !prev);
    if (!flipped) {
      speak(kana.character);
    }
  }, [flipped, kana.character, speak]);

  const handleSpeak = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      speak(kana.character);
    },
    [kana.character, speak]
  );

  const categoryLabel: Record<string, string> = {
    seion: '清音',
    dakuon: '濁音',
    handakuon: '半濁音',
    yoon: '拗音',
    sokuon: '促音',
  };

  return (
    <div className="flex flex-col items-center gap-4">
      {/* Card */}
      <div
        onClick={handleFlip}
        className="relative w-48 h-64 rounded-2xl border-2 border-zinc-700 bg-zinc-900/80 cursor-pointer select-none flex flex-col items-center justify-center transition-all duration-300 hover:border-indigo-500/50 hover:shadow-lg hover:shadow-indigo-500/10 active:scale-95"
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') handleFlip();
        }}
      >
        {/* Kana character */}
        <span className="text-6xl font-light mb-3 text-zinc-100">
          {kana.character}
        </span>

        {/* Romaji (shown on flip or always for practice) */}
        {flipped && (
          <div className="flex flex-col items-center gap-1 animate-fadeIn">
            <span className="text-xl text-indigo-400 font-mono">
              {kana.romanji}
            </span>
            <span className="text-xs text-zinc-500">
              {kana.group} / {kana.type === 'hiragana' ? '平假名' : '片假名'}
            </span>
            <span className="text-xs text-zinc-600">
              {categoryLabel[kana.category]} · {kana.strokeCount}画
            </span>
          </div>
        )}

        {/* Speaker button */}
        {!flipped && (
          <button
            onClick={handleSpeak}
            className="absolute top-3 right-3 w-8 h-8 flex items-center justify-center rounded-full bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-zinc-200 transition-colors"
            aria-label="播放发音"
          >
            {isSpeaking ? (
              <span className="animate-pulse">🔊</span>
            ) : (
              <span>🔈</span>
            )}
          </button>
        )}

        {/* Tap hint */}
        {!flipped && (
          <span className="absolute bottom-3 text-xs text-zinc-600">
            点击翻转
          </span>
        )}
      </div>

      {/* Derivation info */}
      {flipped && showDerivation && kana.derivationFromKanji && (
        <div className="text-center text-sm text-zinc-500 animate-fadeIn">
          <span className="text-zinc-400">源自汉字 </span>
          <span className="text-indigo-400 font-medium">
            {kana.derivationFromKanji.kanji}
          </span>
          <span className="text-zinc-600">
            {' '}
           （{kana.derivationFromKanji.chineseReading}）
          </span>
        </div>
      )}

      {/* Know / Don't know buttons (for review mode) */}
      {flipped && (onKnown || onUnknown) && (
        <div className="flex gap-3 animate-fadeIn">
          {onUnknown && (
            <Button variant="ghost" size="sm" onClick={onUnknown}>
              不认识
            </Button>
          )}
          {onKnown && (
            <Button variant="primary" size="sm" onClick={onKnown}>
              认识了 ✓
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

/* Fade-in animation */
export function addKeyframesStyles() {
  if (typeof document !== 'undefined') {
    const styleId = 'kana-flashcard-keyframes';
    if (document.getElementById(styleId)) return;
    const style = document.createElement('style');
    style.id = styleId;
    style.textContent = `
      @keyframes fadeIn {
        from { opacity: 0; transform: translateY(4px); }
        to { opacity: 1; transform: translateY(0); }
      }
      .animate-fadeIn {
        animation: fadeIn 0.2s ease-out;
      }
    `;
    document.head.appendChild(style);
  }
}
