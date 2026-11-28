import React, { useRef, useState } from 'react';
import { Direction } from '../game/types';

interface DPadProps {
  onDirection: (dir: Direction) => void;
  disabled?: boolean;
}

export const DPad: React.FC<DPadProps> = ({ onDirection, disabled = false }) => {
  const [activeDir, setActiveDir] = useState<Direction | null>(null);
  const padRef = useRef<HTMLDivElement | null>(null);
  const isPointerDownRef = useRef(false);
  const lastDirRef = useRef<Direction | null>(null);

  const triggerDirection = (dir: Direction) => {
    if (disabled) return;
    setActiveDir(dir);
    if (lastDirRef.current !== dir) {
      lastDirRef.current = dir;
      onDirection(dir);
    }
  };

  const resolveDirectionFromPoint = (clientX: number, clientY: number): Direction | null => {
    const el = padRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = clientX - cx;
    const dy = clientY - cy;

    // Small deadzone right in the center circle
    if (Math.hypot(dx, dy) < rect.width * 0.11) {
      return null;
    }

    if (Math.abs(dx) > Math.abs(dy)) {
      return dx > 0 ? 'RIGHT' : 'LEFT';
    }
    return dy > 0 ? 'DOWN' : 'UP';
  };

  const handlePadPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled) return;
    e.preventDefault();
    isPointerDownRef.current = true;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore pointer capture errors on synthetic events
    }
    lastDirRef.current = null;
    const dir = resolveDirectionFromPoint(e.clientX, e.clientY);
    if (dir) {
      triggerDirection(dir);
    }
  };

  const handlePadPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isPointerDownRef.current || disabled) return;
    e.preventDefault();
    const dir = resolveDirectionFromPoint(e.clientX, e.clientY);
    if (dir) {
      triggerDirection(dir);
    }
  };

  const handlePadPointerUp = () => {
    isPointerDownRef.current = false;
    lastDirRef.current = null;
    setActiveDir(null);
  };

  const handleButtonClick = (dir: Direction) => (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (disabled) return;
    // Allow keyboard / accessibility clicks when pointer down didn't already fire
    if (e.detail === 0) {
      onDirection(dir);
    }
  };

  return (
    <div className="flex items-center justify-center py-3 sm:py-4 select-none touch-none">
      <div
        ref={padRef}
        onPointerDown={handlePadPointerDown}
        onPointerMove={handlePadPointerMove}
        onPointerUp={handlePadPointerUp}
        onPointerCancel={handlePadPointerUp}
        onLostPointerCapture={handlePadPointerUp}
        role="group"
        aria-label="Directional Game Controller"
        className="relative w-[192px] h-[192px] sm:w-[208px] sm:h-[208px] touch-none select-none cursor-pointer"
      >
        {/* Cross structural backdrop (subtle dark outline so pure black cross stands cleanly on #151515 shell) */}
        {/* Vertical arm */}
        <div
          className="absolute left-1/2 -translate-x-1/2 top-0 bottom-0 w-[68px] sm:w-[74px] rounded-[12px] bg-[#000000] border-2 border-[#262626]"
          aria-hidden="true"
        />
        {/* Horizontal arm */}
        <div
          className="absolute top-1/2 -translate-y-1/2 left-0 right-0 h-[68px] sm:h-[74px] rounded-[12px] bg-[#000000] border-2 border-[#262626]"
          aria-hidden="true"
        />
        {/* Seamless center cross fill covering inner border lines */}
        <div
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[64px] h-[64px] sm:w-[70px] sm:h-[70px] bg-[#000000]"
          aria-hidden="true"
        />

        {/* UP button */}
        <button
          type="button"
          aria-label="Move Up"
          onClick={handleButtonClick('UP')}
          disabled={disabled}
          className={`absolute top-[2px] left-1/2 -translate-x-1/2 w-[64px] sm:w-[70px] h-[64px] sm:h-[70px] rounded-t-[10px] flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-white ${
            activeDir === 'UP' ? 'bg-[#222222]' : 'bg-transparent hover:bg-[#141414]'
          }`}
        >
          <svg
            viewBox="0 0 24 24"
            className={`w-7 h-7 transition-transform ${
              activeDir === 'UP' ? 'fill-[#9E9E9E] scale-95' : 'fill-[#525252]'
            }`}
            aria-hidden="true"
          >
            <polygon points="12,5 21,18 3,18" />
          </svg>
        </button>

        {/* DOWN button */}
        <button
          type="button"
          aria-label="Move Down"
          onClick={handleButtonClick('DOWN')}
          disabled={disabled}
          className={`absolute bottom-[2px] left-1/2 -translate-x-1/2 w-[64px] sm:w-[70px] h-[64px] sm:h-[70px] rounded-b-[10px] flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-white ${
            activeDir === 'DOWN' ? 'bg-[#222222]' : 'bg-transparent hover:bg-[#141414]'
          }`}
        >
          <svg
            viewBox="0 0 24 24"
            className={`w-7 h-7 transition-transform ${
              activeDir === 'DOWN' ? 'fill-[#9E9E9E] scale-95' : 'fill-[#525252]'
            }`}
            aria-hidden="true"
          >
            <polygon points="12,19 21,6 3,6" />
          </svg>
        </button>

        {/* LEFT button */}
        <button
          type="button"
          aria-label="Move Left"
          onClick={handleButtonClick('LEFT')}
          disabled={disabled}
          className={`absolute left-[2px] top-1/2 -translate-y-1/2 w-[64px] sm:w-[70px] h-[64px] sm:h-[70px] rounded-l-[10px] flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-white ${
            activeDir === 'LEFT' ? 'bg-[#222222]' : 'bg-transparent hover:bg-[#141414]'
          }`}
        >
          <svg
            viewBox="0 0 24 24"
            className={`w-7 h-7 transition-transform ${
              activeDir === 'LEFT' ? 'fill-[#9E9E9E] scale-95' : 'fill-[#525252]'
            }`}
            aria-hidden="true"
          >
            <polygon points="5,12 18,3 18,21" />
          </svg>
        </button>

        {/* RIGHT button */}
        <button
          type="button"
          aria-label="Move Right"
          onClick={handleButtonClick('RIGHT')}
          disabled={disabled}
          className={`absolute right-[2px] top-1/2 -translate-y-1/2 w-[64px] sm:w-[70px] h-[64px] sm:h-[70px] rounded-r-[10px] flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-white ${
            activeDir === 'RIGHT' ? 'bg-[#222222]' : 'bg-transparent hover:bg-[#141414]'
          }`}
        >
          <svg
            viewBox="0 0 24 24"
            className={`w-7 h-7 transition-transform ${
              activeDir === 'RIGHT' ? 'fill-[#9E9E9E] scale-95' : 'fill-[#525252]'
            }`}
            aria-hidden="true"
          >
            <polygon points="19,12 6,3 6,21" />
          </svg>
        </button>

        {/* Center recessed circular detail */}
        <div
          className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[38px] h-[38px] sm:w-[42px] sm:h-[42px] rounded-full bg-[#111111] border-2 border-[#262626] flex items-center justify-center"
          aria-hidden="true"
        >
          <div className="w-[18px] h-[18px] rounded-full bg-[#1B1B1B]" />
        </div>
      </div>
    </div>
  );
};
