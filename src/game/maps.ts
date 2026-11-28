import { Direction, GRID_COLS, GRID_ROWS, MapDefinition, MapId, Point } from './types';

export function pointKey(x: number, y: number): string {
  return `${x},${y}`;
}

function addLine(set: Set<string>, x1: number, y1: number, x2: number, y2: number): void {
  const dx = Math.sign(x2 - x1);
  const dy = Math.sign(y2 - y1);
  let x = x1;
  let y = y1;
  set.add(pointKey(x, y));
  while (x !== x2 || y !== y2) {
    x += dx;
    y += dy;
    set.add(pointKey(x, y));
  }
}

function addRect(set: Set<string>, x: number, y: number, w: number, h: number): void {
  for (let ix = x; ix < x + w; ix++) {
    for (let iy = y; iy < y + h; iy++) {
      set.add(pointKey(ix, iy));
    }
  }
}

function toPoints(set: Set<string>): Point[] {
  const pts: Point[] = [];
  for (const key of set) {
    const [xs, ys] = key.split(',');
    const x = Number(xs);
    const y = Number(ys);
    if (x >= 0 && x < GRID_COLS && y >= 0 && y < GRID_ROWS) {
      pts.push({ x, y });
    }
  }
  return pts;
}

function buildBorders(): Point[] {
  const s = new Set<string>();
  addLine(s, 0, 0, GRID_COLS - 1, 0);
  addLine(s, 0, GRID_ROWS - 1, GRID_COLS - 1, GRID_ROWS - 1);
  addLine(s, 0, 0, 0, GRID_ROWS - 1);
  addLine(s, GRID_COLS - 1, 0, GRID_COLS - 1, GRID_ROWS - 1);
  return toPoints(s);
}

function buildOutri(): Point[] {
  const s = new Set<string>();
  // Four outer corner L-brackets
  addLine(s, 0, 0, 4, 0);
  addLine(s, 0, 0, 0, 4);

  addLine(s, 16, 0, 20, 0);
  addLine(s, 20, 0, 20, 4);

  addLine(s, 0, 20, 4, 20);
  addLine(s, 0, 16, 0, 20);

  addLine(s, 16, 20, 20, 20);
  addLine(s, 20, 16, 20, 20);
  return toPoints(s);
}

function buildMeq(): Point[] {
  const s = new Set<string>();
  // Bold central cross
  addLine(s, 10, 4, 10, 16);
  addLine(s, 4, 10, 16, 10);
  return toPoints(s);
}

function buildBelting(): Point[] {
  const s = new Set<string>();
  // Separated horizontal and vertical belt barriers
  addLine(s, 2, 4, 8, 4);
  addLine(s, 16, 3, 16, 8);
  addLine(s, 12, 16, 18, 16);
  addLine(s, 4, 12, 4, 17);
  addLine(s, 11, 4, 11, 8);
  addLine(s, 9, 12, 9, 16);
  return toPoints(s);
}

function buildMaze(): Point[] {
  const s = new Set<string>();
  // Upper maze corridors
  addLine(s, 3, 3, 8, 3);
  addLine(s, 3, 3, 3, 7);
  addLine(s, 12, 3, 17, 3);
  addLine(s, 17, 3, 17, 7);

  // Center T/bracket walls
  addLine(s, 7, 7, 13, 7);
  addLine(s, 10, 3, 10, 5);

  // Lower maze corridors (row 10 kept open across full width for safe start)
  addLine(s, 3, 13, 3, 17);
  addLine(s, 3, 17, 8, 17);
  addLine(s, 17, 13, 17, 17);
  addLine(s, 12, 17, 17, 17);
  addLine(s, 7, 13, 13, 13);
  addLine(s, 10, 15, 10, 17);
  return toPoints(s);
}

function buildEcho(): Point[] {
  const s = new Set<string>();
  // Two horizontal parallel barriers
  addLine(s, 3, 6, 17, 6);
  addLine(s, 3, 14, 17, 14);
  return toPoints(s);
}

function buildSeek(): Point[] {
  const s = new Set<string>();
  // Four separated inset corner barriers
  addLine(s, 3, 3, 7, 3);
  addLine(s, 3, 3, 3, 7);

  addLine(s, 13, 3, 17, 3);
  addLine(s, 17, 3, 17, 7);

  addLine(s, 3, 17, 7, 17);
  addLine(s, 3, 13, 3, 17);

  addLine(s, 13, 17, 17, 17);
  addLine(s, 17, 13, 17, 17);
  return toPoints(s);
}

function buildCrossing(): Point[] {
  const s = new Set<string>();
  // Four vertical barriers
  addLine(s, 4, 4, 4, 16);
  addLine(s, 8, 4, 8, 16);
  addLine(s, 12, 4, 12, 16);
  addLine(s, 16, 4, 16, 16);
  return toPoints(s);
}

function buildFrontier(): Point[] {
  const s = new Set<string>();
  // Inner rectangular fortress with four centered openings
  // Top wall (open 9..11)
  addLine(s, 3, 3, 8, 3);
  addLine(s, 12, 3, 17, 3);
  // Bottom wall (open 9..11)
  addLine(s, 3, 17, 8, 17);
  addLine(s, 12, 17, 17, 17);
  // Left wall (open 9..11)
  addLine(s, 3, 3, 3, 8);
  addLine(s, 3, 12, 3, 17);
  // Right wall (open 9..11)
  addLine(s, 17, 3, 17, 8);
  addLine(s, 17, 12, 17, 17);
  return toPoints(s);
}

function buildFrenzy(): Point[] {
  const s = new Set<string>();
  // Multiple small separated 2x2 obstacle blocks
  addRect(s, 3, 3, 2, 2);
  addRect(s, 9, 3, 3, 2);
  addRect(s, 16, 3, 2, 2);

  addRect(s, 6, 7, 2, 2);
  addRect(s, 13, 7, 2, 2);

  addRect(s, 6, 12, 2, 2);
  addRect(s, 13, 12, 2, 2);

  addRect(s, 3, 16, 2, 2);
  addRect(s, 9, 16, 3, 2);
  addRect(s, 16, 16, 2, 2);
  return toPoints(s);
}

function buildAlleys(): Point[] {
  const s = new Set<string>();
  // Multiple staggered horizontal alley barriers
  addLine(s, 2, 4, 15, 4);
  addLine(s, 5, 8, 18, 8);
  addLine(s, 2, 12, 15, 12);
  addLine(s, 5, 16, 18, 16);
  return toPoints(s);
}

const CENTER_START: Point[] = [
  { x: 7, y: 10 },
  { x: 6, y: 10 },
  { x: 5, y: 10 },
];

const TOP_CORRIDOR_START: Point[] = [
  { x: 5, y: 1 },
  { x: 4, y: 1 },
  { x: 3, y: 1 },
];

const UPPER_LANE_START: Point[] = [
  { x: 5, y: 2 },
  { x: 4, y: 2 },
  { x: 3, y: 2 },
];

export const MAPS: MapDefinition[] = [
  {
    id: 'CLASSIC',
    name: 'CLASSIC',
    description: 'OPEN PLAYFIELD',
    obstacles: [],
    startSnake: CENTER_START,
    startDirection: 'RIGHT',
  },
  {
    id: 'BORDERS',
    name: 'BORDERS',
    description: 'INNER WALL FRAME',
    obstacles: buildBorders(),
    startSnake: CENTER_START,
    startDirection: 'RIGHT',
  },
  {
    id: 'OUTRI',
    name: 'OUTRI',
    description: 'FOUR CORNERS',
    obstacles: buildOutri(),
    startSnake: CENTER_START,
    startDirection: 'RIGHT',
  },
  {
    id: 'MEQ',
    name: 'MEQ',
    description: 'CENTRAL CROSS',
    obstacles: buildMeq(),
    startSnake: UPPER_LANE_START,
    startDirection: 'RIGHT',
  },
  {
    id: 'BELTING',
    name: 'BELTING',
    description: 'BELT BARRIERS',
    obstacles: buildBelting(),
    startSnake: CENTER_START,
    startDirection: 'RIGHT',
  },
  {
    id: 'MAZE',
    name: 'MAZE',
    description: 'INTERNAL WALLS',
    obstacles: buildMaze(),
    startSnake: CENTER_START,
    startDirection: 'RIGHT',
  },
  {
    id: 'ECHO',
    name: 'ECHO',
    description: 'DUAL HORIZONTAL',
    obstacles: buildEcho(),
    startSnake: CENTER_START,
    startDirection: 'RIGHT',
  },
  {
    id: 'SEEK',
    name: 'SEEK',
    description: 'CORNER POCKETS',
    obstacles: buildSeek(),
    startSnake: CENTER_START,
    startDirection: 'RIGHT',
  },
  {
    id: 'CROSSING',
    name: 'CROSSING',
    description: 'FOUR VERTICALS',
    obstacles: buildCrossing(),
    startSnake: TOP_CORRIDOR_START,
    startDirection: 'RIGHT',
  },
  {
    id: 'FRONTIER',
    name: 'FRONTIER',
    description: 'GATED FORTRESS',
    obstacles: buildFrontier(),
    startSnake: CENTER_START,
    startDirection: 'RIGHT',
  },
  {
    id: 'FRENZY',
    name: 'FRENZY',
    description: 'SCATTER BLOCKS',
    obstacles: buildFrenzy(),
    startSnake: CENTER_START,
    startDirection: 'RIGHT',
  },
  {
    id: 'ALLEYS',
    name: 'ALLEYS',
    description: 'ALLEY BARRIERS',
    obstacles: buildAlleys(),
    startSnake: CENTER_START,
    startDirection: 'RIGHT',
  },
];

export const MAP_BY_ID: Record<MapId, MapDefinition> = MAPS.reduce(
  (acc, map) => {
    acc[map.id] = map;
    return acc;
  },
  {} as Record<MapId, MapDefinition>
);

export function getObstacleSet(map: MapDefinition): Set<string> {
  const set = new Set<string>();
  for (const pt of map.obstacles) {
    set.add(pointKey(pt.x, pt.y));
  }
  return set;
}

/**
 * Computes all cells reachable from the snake's starting head position (ignoring snake body)
 * so food never spawns inside enclosed obstacle cells.
 */
export function getPlayableCells(map: MapDefinition): Point[] {
  const obstacleSet = getObstacleSet(map);
  const visited = new Set<string>();
  const queue: Point[] = [map.startSnake[0]];
  const reachable: Point[] = [];
  visited.add(pointKey(map.startSnake[0].x, map.startSnake[0].y));

  const dirs: Point[] = [
    { x: 1, y: 0 },
    { x: -1, y: 0 },
    { x: 0, y: 1 },
    { x: 0, y: -1 },
  ];

  while (queue.length > 0) {
    const curr = queue.shift()!;
    reachable.push(curr);

    for (const d of dirs) {
      const nx = curr.x + d.x;
      const ny = curr.y + d.y;
      if (nx < 0 || nx >= GRID_COLS || ny < 0 || ny >= GRID_ROWS) continue;
      const k = pointKey(nx, ny);
      if (visited.has(k) || obstacleSet.has(k)) continue;
      visited.add(k);
      queue.push({ x: nx, y: ny });
    }
  }

  return reachable;
}

export function spawnFood(playableCells: Point[], snake: Point[]): Point | null {
  const occupied = new Set<string>();
  for (const seg of snake) {
    occupied.add(pointKey(seg.x, seg.y));
  }

  const free: Point[] = [];
  for (const cell of playableCells) {
    if (!occupied.has(pointKey(cell.x, cell.y))) {
      free.push(cell);
    }
  }

  if (free.length === 0) {
    return null;
  }

  const idx = Math.floor(Math.random() * free.length);
  return free[idx];
}

export function isOppositeDirection(a: Direction, b: Direction): boolean {
  return (
    (a === 'UP' && b === 'DOWN') ||
    (a === 'DOWN' && b === 'UP') ||
    (a === 'LEFT' && b === 'RIGHT') ||
    (a === 'RIGHT' && b === 'LEFT')
  );
}
