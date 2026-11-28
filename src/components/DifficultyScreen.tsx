import React from 'react';
import { DIFFICULTY_CONFIGS, Difficulty } from '../game/types';

interface DifficultyScreenProps {
  difficulty: Difficulty;
  onSelectDifficulty: (diff: Difficulty) => void;
  onStartGame: () => void;
  onBack: () => void;
}

export const DifficultyScreen: React.FC<DifficultyScreenProps> = ({
  difficulty,
  onSelectDifficulty,
  onStartGame,
  onBack,
}) => {
  return (
    <div className="w-full h-full bg-[#91A75E] flex flex-col justify-between p-4 sm:p-5">
      {/* Header */}
      <div className="pb-2.5 border-b-2 border-[#000000] flex items-center justify-between">
        <h2 className="text-[13px] sm:text-[14px] text-[#000000] tracking-wide whitespace-nowrap">
          DIFFICULTY
        </h2>
        <span className="text-[8px] text-[#000000] whitespace-nowrap">SPEED</span>
      </div>

      {/* 4 Difficulty Modes */}
      <div className="flex flex-col gap-3 my-auto py-3">
        {DIFFICULTY_CONFIGS.map((cfg) => {
          const isSelected = cfg.id === difficulty;
          return (
            <button
              key={cfg.id}
              type="button"
              onClick={() => onSelectDifficulty(cfg.id)}
              aria-pressed={isSelected}
              className={`w-full min-h-[50px] px-3.5 py-2.5 border-2 border-[#000000] flex items-center justify-between transition-colors cursor-pointer active:translate-y-[1px] focus-visible:outline-2 focus-visible:outline-black ${
                isSelected
                  ? 'bg-[#000000] text-[#FFFFFF]'
                  : 'bg-[#363636] text-[#FFFFFF] hover:bg-[#242424]'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-[11px] w-3 text-left shrink-0" aria-hidden="true">
                  {isSelected ? '>' : ''}
                </span>
                <div className="text-left">
                  <div className="text-[11px] sm:text-[12px] tracking-wider whitespace-nowrap">
                    {cfg.label}
                  </div>
                  <div
                    className={`text-[7px] mt-1 whitespace-nowrap ${
                      isSelected ? 'text-[#91A75E]' : 'text-[#BDBDBD]'
                    }`}
                  >
                    {cfg.description}
                  </div>
                </div>
              </div>

              {/* Pixel speed bar indicator */}
              <div className="flex items-end gap-1 shrink-0" aria-hidden="true">
                {[1, 2, 3, 4].map((bar) => (
                  <span
                    key={bar}
                    className={`w-2 border border-[#FFFFFF] ${
                      bar <= cfg.speedBars
                        ? isSelected
                          ? 'bg-[#91A75E] border-[#91A75E]'
                          : 'bg-[#FFFFFF]'
                        : 'bg-transparent opacity-40'
                    }`}
                    style={{ height: `${6 + bar * 4}px` }}
                  />
                ))}
              </div>
            </button>
          );
        })}
      </div>

      {/* Action buttons */}
      <div className="pt-2.5 border-t-2 border-[#000000] grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[44px] px-3 py-2 bg-[#363636] text-[#FFFFFF] text-[10px] border-2 border-[#000000] hover:bg-[#242424] active:translate-y-[1px] whitespace-nowrap cursor-pointer"
        >
          BACK
        </button>
        <button
          type="button"
          onClick={onStartGame}
          className="min-h-[44px] px-3 py-2 bg-[#000000] text-[#FFFFFF] text-[10px] border-2 border-[#000000] hover:bg-[#242424] active:translate-y-[1px] whitespace-nowrap cursor-pointer"
        >
          START
        </button>
      </div>
    </div>
  );
};
