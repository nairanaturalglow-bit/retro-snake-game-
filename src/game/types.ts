export interface Point {
  x: number;
  y: number;
}

export type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

export type Difficulty = 'EASY' | 'NORMAL' | 'HARD' | 'EXTREME';

export type MapId =
  | 'CLASSIC'
  | 'BORDERS'
  | 'OUTRI'
  | 'MEQ'
  | 'BELTING'
  | 'MAZE'
  | 'ECHO'
  | 'SEEK'
  | 'CROSSING'
  | 'FRONTIER'
  | 'FRENZY'
  | 'ALLEYS';

export type ScreenState =
  | 'MENU'
  | 'MAP_SELECT'
  | 'DIFFICULTY'
  | 'PLAYING'
  | 'PAUSED'
  | 'GAME_OVER'
  | 'STANDBY';

export interface MapDefinition {
  id: MapId;
  name: string;
  description: string;
  obstacles: Point[];
  startSnake: Point[];
  startDirection: Direction;
}

export interface DifficultyConfig {
  id: Difficulty;
  label: string;
  tickMs: number;
  speedBars: number;
  description: string;
}

export interface SavedSettings {
  bestScore: number;
  selectedMap: MapId;
  difficulty: Difficulty;
  soundEnabled: boolean;
}

export const GRID_COLS = 21;
export const GRID_ROWS = 21;

export const DIFFICULTY_CONFIGS: DifficultyConfig[] = [
  {
    id: 'EASY',
    label: 'EASY',
    tickMs: 185,
    speedBars: 1,
    description: 'SLOW PACE',
  },
  {
    id: 'NORMAL',
    label: 'NORMAL',
    tickMs: 125,
    speedBars: 2,
    description: 'CLASSIC PACE',
  },
  {
    id: 'HARD',
    label: 'HARD',
    tickMs: 82,
    speedBars: 3,
    description: 'FAST PACE',
  },
  {
    id: 'EXTREME',
    label: 'EXTREME',
    tickMs: 54,
    speedBars: 4,
    description: 'TURBO PACE',
  },
];

export const DIFFICULTY_MAP: Record<Difficulty, DifficultyConfig> = {
  EASY: DIFFICULTY_CONFIGS[0],
  NORMAL: DIFFICULTY_CONFIGS[1],
  HARD: DIFFICULTY_CONFIGS[2],
  EXTREME: DIFFICULTY_CONFIGS[3],
};
