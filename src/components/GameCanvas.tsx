import React, { useEffect, useRef } from 'react';
import { Direction, GRID_COLS, GRID_ROWS, Point } from '../game/types';

interface GameCanvasProps {
  snake: Point[];
  direction: Direction;
  food: Point | null;
  obstacles: Point[];
  crashed: boolean;
  onSwipeDirection: (dir: Direction) => void;
}

const LCD_BG = '#91A75E';
const LCD_DARK = '#637448';
const LCD_GRID = '#839853';
const PIXEL_BLACK = '#000000';

export const GameCanvas: React.FC<GameCanvasProps> = ({
  snake,
  direction,
  food,
  obstacles,
  crashed,
  onSwipeDirection,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const [resizeTick, setResizeTick] = React.useState(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => {
      setResizeTick((t) => t + 1);
    });
    ro.observe(canvas);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const cssWidth = Math.max(210, Math.floor(rect.width));
    const cssHeight = Math.max(210, Math.floor(rect.height));

    const targetW = Math.floor(cssWidth * dpr);
    const targetH = Math.floor(cssHeight * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    ctx.save();
    ctx.scale(dpr, dpr);

    // Fill main monochrome LCD background
    ctx.fillStyle = LCD_BG;
    ctx.fillRect(0, 0, cssWidth, cssHeight);

    const cellW = cssWidth / GRID_COLS;
    const cellH = cssHeight / GRID_ROWS;

    // Subtle monochrome LCD pixel-matrix cell marks
    ctx.fillStyle = LCD_GRID;
    for (let x = 0; x < GRID_COLS; x++) {
      for (let y = 0; y < GRID_ROWS; y++) {
        const px = Math.floor(x * cellW);
        const py = Math.floor(y * cellH);
        const pw = Math.ceil(cellW);
        const ph = Math.ceil(cellH);
        // Subtle 1px inner dot-matrix LCD cell frame
        ctx.fillRect(px + 1, py + 1, Math.max(1, pw - 2), 1);
        ctx.fillRect(px + 1, py + 1, 1, Math.max(1, ph - 2));
      }
    }

    // Draw obstacles (distinct retro monochrome pixel blocks with dark-green core notch)
    for (const ob of obstacles) {
      const x = Math.floor(ob.x * cellW);
      const y = Math.floor(ob.y * cellH);
      const w = Math.ceil(cellW);
      const h = Math.ceil(cellH);

      ctx.fillStyle = PIXEL_BLACK;
      ctx.fillRect(x + 1, y + 1, Math.max(2, w - 2), Math.max(2, h - 2));

      // Crisp inner pixel brick detail in #637448 so obstacles visually separate from snake body
      const insetX = Math.max(2, Math.floor(w * 0.25));
      const insetY = Math.max(2, Math.floor(h * 0.25));
      const innerW = Math.max(2, w - insetX * 2);
      const innerH = Math.max(2, h - insetY * 2);
      ctx.fillStyle = LCD_DARK;
      ctx.fillRect(x + insetX, y + insetY, innerW, innerH);

      const dotSize = Math.max(2, Math.floor(Math.min(w, h) * 0.22));
      ctx.fillStyle = PIXEL_BLACK;
      ctx.fillRect(
        Math.floor(x + (w - dotSize) / 2),
        Math.floor(y + (h - dotSize) / 2),
        dotSize,
        dotSize
      );
    }

    // Draw food item (crisp centered square pixel pellet with retro inner cutout)
    if (food) {
      const fx = Math.floor(food.x * cellW);
      const fy = Math.floor(food.y * cellH);
      const fw = Math.ceil(cellW);
      const fh = Math.ceil(cellH);

      const pad = Math.max(2, Math.floor(Math.min(fw, fh) * 0.16));
      const sizeW = Math.max(4, fw - pad * 2);
      const sizeH = Math.max(4, fh - pad * 2);

      ctx.fillStyle = PIXEL_BLACK;
      ctx.fillRect(fx + pad, fy + pad, sizeW, sizeH);

      // Tiny retro LCD highlight pixel inside food square
      const inner = Math.max(2, Math.floor(Math.min(sizeW, sizeH) * 0.34));
      ctx.fillStyle = LCD_BG;
      ctx.fillRect(
        Math.floor(fx + (fw - inner) / 2),
        Math.floor(fy + (fh - inner) / 2),
        inner,
        inner
      );
    }

    // Draw snake segments (connected sharp square pixel segments)
    for (let i = snake.length - 1; i >= 0; i--) {
      const seg = snake[i];
      const sx = Math.floor(seg.x * cellW);
      const sy = Math.floor(seg.y * cellH);
      const sw = Math.ceil(cellW);
      const sh = Math.ceil(cellH);

      const isHead = i === 0;
      const isTail = i === snake.length - 1;
      const pad = isTail && snake.length > 2 ? 2 : 1;

      ctx.fillStyle = crashed && isHead ? LCD_DARK : PIXEL_BLACK;
      ctx.fillRect(sx + pad, sy + pad, Math.max(2, sw - pad * 2), Math.max(2, sh - pad * 2));

      // Bridge small connector pixels between adjacent snake segments so body looks cohesively linked
      if (i > 0) {
        const prev = snake[i - 1];
        const dx = prev.x - seg.x;
        const dy = prev.y - seg.y;
        const bridgeInset = Math.max(2, Math.floor(Math.min(sw, sh) * 0.22));
        if (dx === 1) {
          ctx.fillRect(sx + sw - pad, sy + bridgeInset, pad * 2, Math.max(2, sh - bridgeInset * 2));
        } else if (dx === -1) {
          ctx.fillRect(sx - pad, sy + bridgeInset, pad * 2, Math.max(2, sh - bridgeInset * 2));
        } else if (dy === 1) {
          ctx.fillRect(sx + bridgeInset, sy + sh - pad, Math.max(2, sw - bridgeInset * 2), pad * 2);
        } else if (dy === -1) {
          ctx.fillRect(sx + bridgeInset, sy - pad, Math.max(2, sw - bridgeInset * 2), pad * 2);
        }
      }

      // Draw crisp directional pixel eyes on the snake head
      if (isHead) {
        const eyeSize = Math.max(2, Math.floor(Math.min(sw, sh) * 0.2));
        ctx.fillStyle = LCD_BG;
        if (direction === 'RIGHT') {
          ctx.fillRect(sx + sw - pad - eyeSize - 1, sy + pad + 2, eyeSize, eyeSize);
          ctx.fillRect(sx + sw - pad - eyeSize - 1, sy + sh - pad - eyeSize - 2, eyeSize, eyeSize);
        } else if (direction === 'LEFT') {
          ctx.fillRect(sx + pad + 1, sy + pad + 2, eyeSize, eyeSize);
          ctx.fillRect(sx + pad + 1, sy + sh - pad - eyeSize - 2, eyeSize, eyeSize);
        } else if (direction === 'UP') {
          ctx.fillRect(sx + pad + 2, sy + pad + 1, eyeSize, eyeSize);
          ctx.fillRect(sx + sw - pad - eyeSize - 2, sy + pad + 1, eyeSize, eyeSize);
        } else {
          ctx.fillRect(sx + pad + 2, sy + sh - pad - eyeSize - 1, eyeSize, eyeSize);
          ctx.fillRect(sx + sw - pad - eyeSize - 2, sy + sh - pad - eyeSize - 1, eyeSize, eyeSize);
        }
      }
    }

    ctx.restore();
  }, [snake, direction, food, obstacles, crashed, resizeTick]);

  const handleTouchStart = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (e.touches.length === 0) return;
    const t = e.touches[0];
    touchStartRef.current = { x: t.clientX, y: t.clientY };
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (!touchStartRef.current || e.touches.length === 0) return;
    const t = e.touches[0];
    const dx = t.clientX - touchStartRef.current.x;
    const dy = t.clientY - touchStartRef.current.y;
    const threshold = 22;

    if (Math.abs(dx) >= threshold || Math.abs(dy) >= threshold) {
      if (Math.abs(dx) > Math.abs(dy)) {
        onSwipeDirection(dx > 0 ? 'RIGHT' : 'LEFT');
      } else {
        onSwipeDirection(dy > 0 ? 'DOWN' : 'UP');
      }
      // Reset anchor so player can chain continuous swipes without lifting finger
      touchStartRef.current = { x: t.clientX, y: t.clientY };
    }
  };

  const handleTouchEnd = () => {
    touchStartRef.current = null;
  };

  return (
    <canvas
      ref={canvasRef}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      className="w-full h-full block pixel-render touch-none"
      aria-label="Snake Game Playfield"
    />
  );
};
