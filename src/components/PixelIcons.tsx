import React from 'react';

interface IconProps {
  className?: string;
}

export const TrophyPixelIcon: React.FC<IconProps> = ({ className = 'w-10 h-10' }) => (
  <svg
    viewBox="0 0 16 16"
    fill="currentColor"
    shapeRendering="crispEdges"
    className={className}
    aria-hidden="true"
  >
    {/* Cup rim & body */}
    <rect x="3" y="2" width="10" height="2" />
    <rect x="4" y="4" width="8" height="3" />
    <rect x="5" y="7" width="6" height="2" />
    <rect x="6" y="9" width="4" height="1" />
    {/* Left handle */}
    <rect x="1" y="3" width="2" height="1" />
    <rect x="1" y="4" width="1" height="2" />
    <rect x="2" y="6" width="2" height="1" />
    {/* Right handle */}
    <rect x="13" y="3" width="2" height="1" />
    <rect x="14" y="4" width="1" height="2" />
    <rect x="12" y="6" width="2" height="1" />
    {/* Stem & pedestal */}
    <rect x="7" y="10" width="2" height="2" />
    <rect x="5" y="12" width="6" height="1" />
    <rect x="4" y="13" width="8" height="2" />
    {/* Inner pixel highlight cutout in LCD green */}
    <rect x="5" y="4" width="1" height="2" fill="#91A75E" />
  </svg>
);

export const PausePixelIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg
    viewBox="0 0 12 12"
    fill="currentColor"
    shapeRendering="crispEdges"
    className={className}
    aria-hidden="true"
  >
    <rect x="2" y="1" width="3" height="10" />
    <rect x="7" y="1" width="3" height="10" />
  </svg>
);

export const SoundOnPixelIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg
    viewBox="0 0 14 14"
    fill="currentColor"
    shapeRendering="crispEdges"
    className={className}
    aria-hidden="true"
  >
    <rect x="1" y="5" width="3" height="4" />
    <rect x="4" y="4" width="1" height="6" />
    <rect x="5" y="3" width="1" height="8" />
    <rect x="6" y="2" width="1" height="10" />
    {/* Waves */}
    <rect x="9" y="5" width="1" height="4" />
    <rect x="11" y="3" width="1" height="2" />
    <rect x="12" y="5" width="1" height="4" />
    <rect x="11" y="9" width="1" height="2" />
  </svg>
);

export const SoundOffPixelIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg
    viewBox="0 0 14 14"
    fill="currentColor"
    shapeRendering="crispEdges"
    className={className}
    aria-hidden="true"
  >
    <rect x="1" y="5" width="3" height="4" />
    <rect x="4" y="4" width="1" height="6" />
    <rect x="5" y="3" width="1" height="8" />
    <rect x="6" y="2" width="1" height="10" />
    {/* Pixel X */}
    <rect x="9" y="4" width="1" height="1" />
    <rect x="10" y="5" width="1" height="1" />
    <rect x="11" y="6" width="1" height="2" />
    <rect x="10" y="8" width="1" height="1" />
    <rect x="9" y="9" width="1" height="1" />
    <rect x="13" y="4" width="1" height="1" />
    <rect x="12" y="5" width="1" height="1" />
    <rect x="12" y="8" width="1" height="1" />
    <rect x="13" y="9" width="1" height="1" />
  </svg>
);

export const CheckPixelIcon: React.FC<IconProps> = ({ className = 'w-3.5 h-3.5' }) => (
  <svg
    viewBox="0 0 10 10"
    fill="currentColor"
    shapeRendering="crispEdges"
    className={className}
    aria-hidden="true"
  >
    <rect x="1" y="5" width="1" height="2" />
    <rect x="2" y="6" width="1" height="2" />
    <rect x="3" y="7" width="1" height="2" />
    <rect x="4" y="6" width="1" height="2" />
    <rect x="5" y="5" width="1" height="2" />
    <rect x="6" y="4" width="1" height="2" />
    <rect x="7" y="3" width="1" height="2" />
    <rect x="8" y="2" width="1" height="2" />
  </svg>
);
