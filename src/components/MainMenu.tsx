import React, { useState } from 'react';
import { Difficulty, MapId } from '../game/types';
import { SoundOffPixelIcon, SoundOnPixelIcon } from './PixelIcons';
import { PWAInstallButton } from './PWAInstallButton';

interface MainMenuProps {
  selectedMap: MapId;
  difficulty: Difficulty;
  bestScore: number;
  soundEnabled: boolean;
  onStart: () => void;
  onOpenMaps: () => void;
  onOpenDifficulty: () => void;
  onConfirmExit: () => void;
  onToggleSound: () => void;
  onMenuClickSound: () => void;
}

export const MainMenu: React.FC<MainMenuProps> = ({
  selectedMap,
  difficulty,
  bestScore,
  soundEnabled,
  onStart,
  onOpenMaps,
  onOpenDifficulty,
  onConfirmExit,
  onToggleSound,
  onMenuClickSound,
}) => {
  const [showExitConfirm, setShowExitConfirm] = useState(false);

  return (
    <div className="relative w-full h-full bg-[#91A75E] flex flex-col justify-between p-4 sm:p-5">
      {/* Top utility row */}
      <div className="flex items-center justify-between">
        <span className="text-[9px] text-[#000000] tracking-tight tabular-nums">
          HI:{bestScore}
        </span>
        <button
          type="button"
          onClick={onToggleSound}
          aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
          title={soundEnabled ? 'Sound ON' : 'Sound OFF'}
          className="min-w-[36px] min-h-[36px] flex items-center justify-center border-2 border-[#000000] bg-[#91A75E] text-[#000000] hover:bg-[#829653] active:bg-[#637448] transition-colors focus-visible:outline-2 focus-visible:outline-black cursor-pointer"
        >
          {soundEnabled ? (
            <SoundOnPixelIcon className="w-4 h-4" />
          ) : (
            <SoundOffPixelIcon className="w-4 h-4" />
          )}
        </button>
      </div>

      {/* Center hero title + 4 vertical retro buttons */}
      <div className="flex flex-col items-center justify-center flex-1 gap-5 sm:gap-6">
        <div className="text-center">
          <h1 className="text-[32px] sm:text-[38px] leading-none text-[#000000] tracking-[0.06em]">
            SNAKE
          </h1>
          <div className="mt-2.5 flex items-center justify-center gap-1.5" aria-hidden="true">
            <span className="w-2.5 h-2.5 bg-[#000000] inline-block" />
            <span className="w-2.5 h-2.5 bg-[#000000] inline-block" />
            <span className="w-2.5 h-2.5 bg-[#000000] inline-block" />
            <span className="w-2.5 h-2.5 bg-[#000000] inline-block" />
            <span className="w-1.5 h-1.5 bg-[#637448] inline-block mx-1" />
            <span className="w-2.5 h-2.5 bg-[#000000] inline-block" />
          </div>
        </div>

        <nav
          aria-label="Main menu"
          className="w-full max-w-[232px] flex flex-col gap-3"
        >
          <button
            type="button"
            onClick={onStart}
            className="w-full min-h-[46px] px-4 py-3 bg-[#363636] text-[#FFFFFF] text-[12px] sm:text-[13px] tracking-wider border-2 border-[#000000] hover:bg-[#242424] active:translate-y-[1px] transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-black cursor-pointer"
          >
            START
          </button>

          <button
            type="button"
            onClick={onOpenMaps}
            className="w-full min-h-[46px] px-4 py-3 bg-[#363636] text-[#FFFFFF] text-[12px] sm:text-[13px] tracking-wider border-2 border-[#000000] hover:bg-[#242424] active:translate-y-[1px] transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-black cursor-pointer"
          >
            SELECT MAP
          </button>

          <button
            type="button"
            onClick={onOpenDifficulty}
            className="w-full min-h-[46px] px-4 py-3 bg-[#363636] text-[#FFFFFF] text-[12px] sm:text-[13px] tracking-wider border-2 border-[#000000] hover:bg-[#242424] active:translate-y-[1px] transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-black cursor-pointer"
          >
            DIFFICULTY
          </button>

          <button
            type="button"
            onClick={() => {
              onMenuClickSound();
              setShowExitConfirm(true);
            }}
            className="w-full min-h-[46px] px-4 py-3 bg-[#363636] text-[#FFFFFF] text-[12px] sm:text-[13px] tracking-wider border-2 border-[#000000] hover:bg-[#242424] active:translate-y-[1px] transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-black cursor-pointer"
          >
            EXIT
          </button>

          <PWAInstallButton />
        </nav>
      </div>

      {/* Clean unboxed footer metadata */}
      <div className="pt-2 border-t-2 border-[#637448] flex items-center justify-between text-[8px] sm:text-[9px] text-[#000000]">
        <span className="truncate">MAP: {selectedMap}</span>
        <span aria-hidden="true">/</span>
        <span className="whitespace-nowrap">{difficulty}</span>
      </div>

      {/* Retro LCD Exit Confirmation Dialog */}
      {showExitConfirm && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="exit-dialog-title"
          className="absolute inset-0 bg-[#91A75E] flex flex-col items-center justify-center p-5 z-20"
        >
          <div className="w-full max-w-[260px] border-[3px] border-[#000000] bg-[#91A75E] p-5 flex flex-col items-center gap-5">
            <h2
              id="exit-dialog-title"
              className="text-[14px] text-[#000000] text-center leading-relaxed"
            >
              EXIT GAME?
            </h2>
            <p className="text-[9px] text-[#000000] text-center leading-relaxed">
              POWER DOWN CONSOLE TO STANDBY SCREEN
            </p>
            <div className="w-full flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setShowExitConfirm(false);
                  onConfirmExit();
                }}
                className="w-full min-h-[44px] bg-[#363636] text-[#FFFFFF] text-[11px] border-2 border-[#000000] hover:bg-[#242424] active:translate-y-[1px] whitespace-nowrap cursor-pointer"
              >
                YES, POWER OFF
              </button>
              <button
                type="button"
                onClick={() => {
                  onMenuClickSound();
                  setShowExitConfirm(false);
                }}
                className="w-full min-h-[44px] bg-[#91A75E] text-[#000000] text-[11px] border-2 border-[#000000] hover:bg-[#829653] active:translate-y-[1px] whitespace-nowrap cursor-pointer"
              >
                CANCEL
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
