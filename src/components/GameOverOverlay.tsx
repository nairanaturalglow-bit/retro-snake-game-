import React from 'react';
import { TrophyPixelIcon } from './PixelIcons';

interface GameOverOverlayProps {
  score: number;
  bestScore: number;
  isNewRecord: boolean;
  isVictory: boolean;
  onRestart: () => void;
  onMainMenu: () => void;
}

export const GameOverOverlay: React.FC<GameOverOverlayProps> = ({
  score,
  bestScore,
  isNewRecord,
  isVictory,
  onRestart,
  onMainMenu,
}) => {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="gameover-heading"
      className="absolute inset-0 bg-[#91A75E] z-20 flex flex-col items-center justify-center p-5 gap-4"
    >
      <h2
        id="gameover-heading"
        className="text-[20px] sm:text-[24px] text-[#000000] tracking-[0.05em] text-center"
      >
        {isVictory ? 'YOU WIN!' : 'GAME OVER'}
      </h2>

      {isNewRecord && (
        <div className="px-2.5 py-1 bg-[#000000] text-[#91A75E] text-[9px] tracking-wider">
          NEW RECORD!
        </div>
      )}

      <div className="flex flex-col items-center gap-2.5 py-1">
        <TrophyPixelIcon className="w-11 h-11 text-[#000000]" />

        <div className="flex flex-col items-center gap-2 text-[#000000] text-[10px] sm:text-[11px] tabular-nums">
          <div>FINAL SCORE: {score}</div>
          <div>BEST RECORD: {bestScore}</div>
        </div>
      </div>

      <div className="w-full max-w-[230px] flex flex-col gap-3 mt-1">
        <button
          type="button"
          onClick={onRestart}
          className="w-full min-h-[46px] px-4 py-3 bg-[#363636] text-[#FFFFFF] text-[11px] sm:text-[12px] tracking-wider border-2 border-[#000000] hover:bg-[#242424] active:translate-y-[1px] whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-black"
        >
          RESTART
        </button>

        <button
          type="button"
          onClick={onMainMenu}
          className="w-full min-h-[46px] px-4 py-3 bg-[#363636] text-[#FFFFFF] text-[11px] sm:text-[12px] tracking-wider border-2 border-[#000000] hover:bg-[#242424] active:translate-y-[1px] whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-black"
        >
          MAIN MENU
        </button>
      </div>
    </div>
  );
};
