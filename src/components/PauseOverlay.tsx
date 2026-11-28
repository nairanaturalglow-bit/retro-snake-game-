import React from 'react';
import { TrophyPixelIcon } from './PixelIcons';

interface PauseOverlayProps {
  score: number;
  bestScore: number;
  onContinue: () => void;
  onBackToMenu: () => void;
}

export const PauseOverlay: React.FC<PauseOverlayProps> = ({
  score,
  bestScore,
  onContinue,
  onBackToMenu,
}) => {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pause-heading"
      className="absolute inset-0 bg-[#91A75E] z-20 flex flex-col items-center justify-center p-5 gap-5"
    >
      <h2
        id="pause-heading"
        className="text-[24px] sm:text-[28px] text-[#000000] tracking-[0.08em]"
      >
        PAUSE
      </h2>

      <div className="flex flex-col items-center gap-3 py-1">
        <TrophyPixelIcon className="w-12 h-12 text-[#000000]" />

        <div className="flex flex-col items-center gap-2 text-[#000000] text-[11px] sm:text-[12px] tabular-nums">
          <div>SCORE: {score}</div>
          <div>RECORD: {bestScore}</div>
        </div>
      </div>

      <div className="w-full max-w-[230px] flex flex-col gap-3 mt-1">
        <button
          type="button"
          onClick={onContinue}
          className="w-full min-h-[46px] px-4 py-3 bg-[#363636] text-[#FFFFFF] text-[11px] sm:text-[12px] tracking-wider border-2 border-[#000000] hover:bg-[#242424] active:translate-y-[1px] whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-black"
        >
          CONTINUE
        </button>

        <button
          type="button"
          onClick={onBackToMenu}
          className="w-full min-h-[46px] px-4 py-3 bg-[#363636] text-[#FFFFFF] text-[11px] sm:text-[12px] tracking-wider border-2 border-[#000000] hover:bg-[#242424] active:translate-y-[1px] whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-black"
        >
          BACK TO MENU
        </button>
      </div>
    </div>
  );
};
