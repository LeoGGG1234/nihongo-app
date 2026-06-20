'use client';

import { useRef, useState, useEffect, useCallback } from 'react';
import type { Kana } from '@/db/types';
import { Button } from '@/components/ui/Button';

interface WritingCanvasProps {
  kana?: Kana;
  width?: number;
  height?: number;
}

export function WritingCanvas({
  kana,
  width = 280,
  height = 280,
}: WritingCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasDrawn, setHasDrawn] = useState(false);
  const [lastPos, setLastPos] = useState<{ x: number; y: number } | null>(null);

  const getCanvasPos = useCallback(
    (e: React.MouseEvent | React.TouchEvent) => {
      const canvas = canvasRef.current;
      if (!canvas) return { x: 0, y: 0 };
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;

      if ('touches' in e) {
        const touch = e.touches[0] || e.changedTouches[0];
        return {
          x: (touch.clientX - rect.left) * scaleX,
          y: (touch.clientY - rect.top) * scaleY,
        };
      }
      return {
        x: (e.clientX - rect.left) * scaleX,
        y: (e.clientY - rect.top) * scaleY,
      };
    },
    []
  );

  const startDrawing = useCallback(
    (e: React.MouseEvent | React.TouchEvent) => {
      e.preventDefault();
      const pos = getCanvasPos(e);
      setIsDrawing(true);
      setLastPos(pos);
    },
    [getCanvasPos]
  );

  const draw = useCallback(
    (e: React.MouseEvent | React.TouchEvent) => {
      e.preventDefault();
      if (!isDrawing) return;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const pos = getCanvasPos(e);
      if (!lastPos) {
        setLastPos(pos);
        return;
      }

      ctx.strokeStyle = '#e4e4e7';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      ctx.beginPath();
      ctx.moveTo(lastPos.x, lastPos.y);
      ctx.lineTo(pos.x, pos.y);
      ctx.stroke();

      setLastPos(pos);
      setHasDrawn(true);
    },
    [isDrawing, lastPos, getCanvasPos]
  );

  const stopDrawing = useCallback(() => {
    setIsDrawing(false);
    setLastPos(null);
  }, []);

  // Draw guide (kana character in light gray)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear
    ctx.fillStyle = '#18181b';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw guide character
    if (kana) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.font = `${canvas.width * 0.6}px "Noto Sans JP", "Hiragino Kaku Gothic ProN", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(kana.character, canvas.width / 2, canvas.height / 2);
    }

    // Grid lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
    ctx.lineWidth = 1;
    const step = canvas.width / 4;
    for (let i = 1; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(i * step, 0);
      ctx.lineTo(i * step, canvas.height);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i * step);
      ctx.lineTo(canvas.width, i * step);
      ctx.stroke();
    }
  }, [kana]);

  const clearCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#18181b';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    setHasDrawn(false);

    // Redraw guide
    if (kana) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.font = `${canvas.width * 0.6}px "Noto Sans JP", "Hiragino Kaku Gothic ProN", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(kana.character, canvas.width / 2, canvas.height / 2);
    }
  }, [kana]);

  return (
    <div className="space-y-3">
      {/* Kana info */}
      {kana && (
        <div className="text-center space-y-1">
          <span className="text-4xl font-light text-zinc-100">
            {kana.character}
          </span>
          <p className="text-sm text-zinc-500">
            笔画数：{kana.strokeCount} · {kana.romanji}
          </p>
          {kana.derivationFromKanji && (
            <p className="text-xs text-zinc-600">
              源自汉字「{kana.derivationFromKanji.kanji}」
            </p>
          )}
        </div>
      )}

      {/* Canvas */}
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        onMouseDown={startDrawing}
        onMouseMove={draw}
        onMouseUp={stopDrawing}
        onMouseLeave={stopDrawing}
        onTouchStart={startDrawing}
        onTouchMove={draw}
        onTouchEnd={stopDrawing}
        className="w-full rounded-xl border border-zinc-800 bg-zinc-950 touch-none cursor-crosshair"
        style={{ maxWidth: width }}
      />

      {/* Controls */}
      <div className="flex gap-2 justify-center">
        <Button variant="ghost" size="sm" onClick={clearCanvas} disabled={!hasDrawn}>
          清除重写
        </Button>
      </div>

      <p className="text-center text-xs text-zinc-600">
        对照灰色字帖进行描红练习
      </p>
    </div>
  );
}
