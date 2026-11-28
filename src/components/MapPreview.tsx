import React from 'react';
import { GRID_COLS, GRID_ROWS, MapDefinition } from '../game/types';

interface MapPreviewProps {
  map: MapDefinition;
  selected?: boolean;
}

export const MapPreview: React.FC<MapPreviewProps> = ({ map, selected = false }) => {
  return (
    <svg
      viewBox={`0 0 ${GRID_COLS} ${GRID_ROWS}`}
      shapeRendering="crispEdges"
      className="w-full h-full block pixel-render"
      aria-hidden="true"
    >
      {/* LCD background */}
      <rect
        x={0}
        y={0}
        width={GRID_COLS}
        height={GRID_ROWS}
        fill={selected ? '#9DB468' : '#91A75E'}
      />

      {/* Subtle classic pixel border inset inside preview */}
      <rect
        x={0}
        y={0}
        width={GRID_COLS}
        height={GRID_ROWS}
        fill="none"
        stroke="#637448"
        strokeWidth="0.4"
      />

      {/* Obstacles matching exact gameplay coordinates */}
      {map.obstacles.map((pt) => (
        <rect
          key={`${pt.x}-${pt.y}`}
          x={pt.x + 0.08}
          y={pt.y + 0.08}
          width={0.84}
          height={0.84}
          fill="#000000"
        />
      ))}

      {/* Miniature snake silhouette so empty CLASSIC map still reads clearly */}
      {map.startSnake.map((seg, idx) => (
        <rect
          key={`s-${idx}`}
          x={seg.x + 0.15}
          y={seg.y + 0.15}
          width={0.7}
          height={0.7}
          fill="#637448"
        />
      ))}
    </svg>
  );
};
