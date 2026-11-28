import React from 'react';
import { MAPS } from '../game/maps';
import { MapId } from '../game/types';
import { MapPreview } from './MapPreview';
import { CheckPixelIcon } from './PixelIcons';

interface MapSelectScreenProps {
  selectedMap: MapId;
  onSelectMap: (mapId: MapId) => void;
  onStartGame: () => void;
  onBack: () => void;
}

export const MapSelectScreen: React.FC<MapSelectScreenProps> = ({
  selectedMap,
  onSelectMap,
  onStartGame,
  onBack,
}) => {
  return (
    <div className="w-full h-full bg-[#91A75E] flex flex-col p-3 sm:p-3.5">
      {/* Header */}
      <div className="flex items-center justify-between pb-2 mb-2 border-b-2 border-[#000000]">
        <h2 className="text-[12px] sm:text-[13px] text-[#000000] tracking-wide whitespace-nowrap">
          SELECT MAP
        </h2>
        <span className="text-[8px] text-[#000000] whitespace-nowrap">
          {selectedMap}
        </span>
      </div>

      {/* 3-column grid of all 12 maps */}
      <div className="flex-1 overflow-y-auto lcd-scroll pr-0.5">
        <div className="grid grid-cols-3 gap-2">
          {MAPS.map((map) => {
            const isSelected = map.id === selectedMap;
            return (
              <button
                key={map.id}
                type="button"
                onClick={() => onSelectMap(map.id)}
                aria-pressed={isSelected}
                className={`flex flex-col items-center p-1.5 border-2 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-black ${
                  isSelected
                    ? 'border-[#000000] bg-[#000000] text-[#FFFFFF]'
                    : 'border-[#637448] bg-[#869B56] text-[#000000] hover:border-[#000000]'
                }`}
              >
                <div className="relative w-full aspect-square border border-[#000000] bg-[#91A75E] overflow-hidden">
                  <MapPreview map={map} selected={isSelected} />
                  {isSelected && (
                    <span
                      className="absolute top-0 right-0 bg-[#000000] text-[#91A75E] p-0.5 leading-none"
                      aria-label="Selected"
                    >
                      <CheckPixelIcon className="w-2.5 h-2.5" />
                    </span>
                  )}
                </div>
                <span className="mt-1.5 text-[7px] sm:text-[8px] leading-tight tracking-tight truncate w-full text-center">
                  {map.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Action bar */}
      <div className="pt-2.5 mt-2 border-t-2 border-[#000000] grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[42px] px-3 py-2 bg-[#363636] text-[#FFFFFF] text-[10px] border-2 border-[#000000] hover:bg-[#242424] active:translate-y-[1px] whitespace-nowrap cursor-pointer"
        >
          BACK
        </button>
        <button
          type="button"
          onClick={onStartGame}
          className="min-h-[42px] px-3 py-2 bg-[#000000] text-[#FFFFFF] text-[10px] border-2 border-[#000000] hover:bg-[#242424] active:translate-y-[1px] whitespace-nowrap cursor-pointer"
        >
          PLAY MAP
        </button>
      </div>
    </div>
  );
};
