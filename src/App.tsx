import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DPad } from './components/DPad';
import { DifficultyScreen } from './components/DifficultyScreen';
import { GameCanvas } from './components/GameCanvas';
import { GameOverOverlay } from './components/GameOverOverlay';
import { MainMenu } from './components/MainMenu';
import { MapSelectScreen } from './components/MapSelectScreen';
import { PauseOverlay } from './components/PauseOverlay';
import { PausePixelIcon, SoundOffPixelIcon, SoundOnPixelIcon } from './components/PixelIcons';
import {
  getObstacleSet,
  getPlayableCells,
  isOppositeDirection,
  MAP_BY_ID,
  pointKey,
  spawnFood,
} from './game/maps';
import { soundEngine } from './game/sound';
import { loadSettings, saveSettings } from './game/storage';
import {
  DIFFICULTY_MAP,
  Difficulty,
  Direction,
  GRID_COLS,
  GRID_ROWS,
  MapId,
  Point,
  ScreenState,
} from './game/types';

const DIRECTION_VECTORS: Record<Direction, Point> = {
  UP: { x: 0, y: -1 },
  DOWN: { x: 0, y: 1 },
  LEFT: { x: -1, y: 0 },
  RIGHT: { x: 1, y: 0 },
};

export default function App() {
  const initialSettings = useMemo(() => loadSettings(), []);

  const [screen, setScreen] = useState<ScreenState>('MENU');
  const [selectedMap, setSelectedMap] = useState<MapId>(initialSettings.selectedMap);
  const [difficulty, setDifficulty] = useState<Difficulty>(initialSettings.difficulty);
  const [bestScore, setBestScore] = useState<number>(initialSettings.bestScore);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(initialSettings.soundEnabled);

  // Live gameplay state for rendering
  const activeMap = MAP_BY_ID[selectedMap];
  const [snake, setSnake] = useState<Point[]>(() => activeMap.startSnake.map((p) => ({ ...p })));
  const [direction, setDirection] = useState<Direction>(activeMap.startDirection);
  const [food, setFood] = useState<Point | null>(null);
  const [score, setScore] = useState<number>(0);
  const [crashed, setCrashed] = useState<boolean>(false);
  const [isNewRecord, setIsNewRecord] = useState<boolean>(false);
  const [isVictory, setIsVictory] = useState<boolean>(false);

  // Authoritative mutable refs for zero-drift 60fps requestAnimationFrame tick loop
  const snakeRef = useRef<Point[]>(snake);
  const directionRef = useRef<Direction>(direction);
  const inputQueueRef = useRef<Direction[]>([]);
  const foodRef = useRef<Point | null>(food);
  const scoreRef = useRef<number>(0);
  const bestScoreRef = useRef<number>(bestScore);
  const crashedRef = useRef<boolean>(false);
  const obstacleSetRef = useRef<Set<string>>(getObstacleSet(activeMap));
  const playableCellsRef = useRef<Point[]>(getPlayableCells(activeMap));
  const crashTimeoutRef = useRef<number | null>(null);

  // Keep sound engine & localStorage synced
  useEffect(() => {
    soundEngine.setEnabled(soundEnabled);
    saveSettings({
      bestScore,
      selectedMap,
      difficulty,
      soundEnabled,
    });
  }, [bestScore, selectedMap, difficulty, soundEnabled]);

  useEffect(() => {
    bestScoreRef.current = bestScore;
  }, [bestScore]);

  const clearCrashTimeout = useCallback(() => {
    if (crashTimeoutRef.current !== null) {
      window.clearTimeout(crashTimeoutRef.current);
      crashTimeoutRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearCrashTimeout();
  }, [clearCrashTimeout]);

  const startNewGame = useCallback(
    (mapIdOverride?: MapId) => {
      clearCrashTimeout();
      const targetMapId = mapIdOverride ?? selectedMap;
      const mapDef = MAP_BY_ID[targetMapId];
      const obsSet = getObstacleSet(mapDef);
      const playable = getPlayableCells(mapDef);
      const initialSnake = mapDef.startSnake.map((p) => ({ ...p }));
      const initialFood = spawnFood(playable, initialSnake);

      obstacleSetRef.current = obsSet;
      playableCellsRef.current = playable;
      snakeRef.current = initialSnake;
      directionRef.current = mapDef.startDirection;
      inputQueueRef.current = [];
      foodRef.current = initialFood;
      scoreRef.current = 0;
      crashedRef.current = false;

      setSnake(initialSnake);
      setDirection(mapDef.startDirection);
      setFood(initialFood);
      setScore(0);
      setCrashed(false);
      setIsNewRecord(false);
      setIsVictory(false);
      setScreen('PLAYING');
      soundEngine.playStart();
    },
    [clearCrashTimeout, selectedMap]
  );

  const enqueueDirection = useCallback(
    (nextDir: Direction) => {
      if (screen !== 'PLAYING' || crashedRef.current) return;

      const queue = inputQueueRef.current;
      const referenceDir = queue.length > 0 ? queue[queue.length - 1] : directionRef.current;

      if (nextDir === referenceDir || isOppositeDirection(referenceDir, nextDir)) {
        return;
      }

      if (queue.length < 2) {
        queue.push(nextDir);
        soundEngine.playTurn();
      } else {
        queue[1] = nextDir;
      }
    },
    [screen]
  );

  const handlePause = useCallback(() => {
    if (screen !== 'PLAYING' || crashedRef.current) return;
    soundEngine.playPause();
    setScreen('PAUSED');
  }, [screen]);

  const handleResume = useCallback(() => {
    if (screen !== 'PAUSED') return;
    soundEngine.playResume();
    setScreen('PLAYING');
  }, [screen]);

  const handleBackToMenu = useCallback(() => {
    clearCrashTimeout();
    soundEngine.playClick();
    setCrashed(false);
    crashedRef.current = false;
    setScreen('MENU');
  }, [clearCrashTimeout]);

  const handleToggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      soundEngine.setEnabled(next);
      if (next) {
        soundEngine.playClick();
      }
      return next;
    });
  }, []);

  // Reliable requestAnimationFrame timed game loop
  useEffect(() => {
    if (screen !== 'PLAYING') return;

    const tickMs = DIFFICULTY_MAP[difficulty].tickMs;
    let frameId = 0;
    let lastTime = performance.now();
    let accumulator = 0;

    const stepGame = () => {
      if (crashedRef.current) return;

      // Consume next buffered turn
      if (inputQueueRef.current.length > 0) {
        const queued = inputQueueRef.current.shift()!;
        if (!isOppositeDirection(directionRef.current, queued)) {
          directionRef.current = queued;
        }
      }

      const currentDir = directionRef.current;
      const vec = DIRECTION_VECTORS[currentDir];
      const currentSnake = snakeRef.current;
      const head = currentSnake[0];
      const nextHead: Point = { x: head.x + vec.x, y: head.y + vec.y };

      // Check outer wall collision
      const hitWall =
        nextHead.x < 0 ||
        nextHead.x >= GRID_COLS ||
        nextHead.y < 0 ||
        nextHead.y >= GRID_ROWS;

      // Check obstacle collision
      const hitObstacle = obstacleSetRef.current.has(pointKey(nextHead.x, nextHead.y));

      // Check food match
      const currentFood = foodRef.current;
      const willEat =
        currentFood !== null && nextHead.x === currentFood.x && nextHead.y === currentFood.y;

      // Check self collision (tail vacates its cell unless eating)
      const bodyToCheck = willEat
        ? currentSnake
        : currentSnake.slice(0, currentSnake.length - 1);
      const hitSelf = bodyToCheck.some(
        (seg) => seg.x === nextHead.x && seg.y === nextHead.y
      );

      if (hitWall || hitObstacle || hitSelf) {
        crashedRef.current = true;
        setDirection(currentDir);
        setCrashed(true);
        soundEngine.playGameOver();

        crashTimeoutRef.current = window.setTimeout(() => {
          setScreen('GAME_OVER');
        }, 320);
        return;
      }

      const nextSnake = willEat
        ? [nextHead, ...currentSnake]
        : [nextHead, ...currentSnake.slice(0, currentSnake.length - 1)];

      snakeRef.current = nextSnake;
      setSnake(nextSnake);
      setDirection(currentDir);

      if (willEat) {
        const nextScore = scoreRef.current + 10;
        scoreRef.current = nextScore;
        setScore(nextScore);
        soundEngine.playEat();

        if (nextScore > bestScoreRef.current) {
          bestScoreRef.current = nextScore;
          setBestScore(nextScore);
          setIsNewRecord(true);
        }

        const nextFood = spawnFood(playableCellsRef.current, nextSnake);
        foodRef.current = nextFood;
        setFood(nextFood);

        if (nextFood === null) {
          // Player filled every single playable cell!
          crashedRef.current = true;
          setIsVictory(true);
          soundEngine.playStart();
          crashTimeoutRef.current = window.setTimeout(() => {
            setScreen('GAME_OVER');
          }, 300);
        }
      }
    };

    const loop = (now: number) => {
      const delta = Math.min(now - lastTime, tickMs * 2);
      lastTime = now;

      if (!crashedRef.current) {
        accumulator += delta;
        while (accumulator >= tickMs && !crashedRef.current) {
          accumulator -= tickMs;
          stepGame();
        }
      }

      if (!crashedRef.current) {
        frameId = window.requestAnimationFrame(loop);
      }
    };

    frameId = window.requestAnimationFrame(loop);
    return () => {
      window.cancelAnimationFrame(frameId);
    };
  }, [screen, difficulty]);

  // Desktop keyboard controls (Arrow keys, WASD, Pause/Resume, Quick Start)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key;

      if (
        key === 'ArrowUp' ||
        key === 'ArrowDown' ||
        key === 'ArrowLeft' ||
        key === 'ArrowRight' ||
        key === ' '
      ) {
        if (screen === 'PLAYING' || screen === 'PAUSED' || screen === 'GAME_OVER') {
          e.preventDefault();
        }
      }

      if (screen === 'PLAYING') {
        switch (key) {
          case 'ArrowUp':
          case 'w':
          case 'W':
            enqueueDirection('UP');
            break;
          case 'ArrowDown':
          case 's':
          case 'S':
            enqueueDirection('DOWN');
            break;
          case 'ArrowLeft':
          case 'a':
          case 'A':
            enqueueDirection('LEFT');
            break;
          case 'ArrowRight':
          case 'd':
          case 'D':
            enqueueDirection('RIGHT');
            break;
          case 'p':
          case 'P':
          case 'Escape':
          case ' ':
            handlePause();
            break;
        }
      } else if (screen === 'PAUSED') {
        if (key === 'p' || key === 'P' || key === 'Escape' || key === ' ' || key === 'Enter') {
          e.preventDefault();
          handleResume();
        }
      } else if (screen === 'GAME_OVER') {
        if (key === 'Enter' || key === ' ') {
          e.preventDefault();
          startNewGame();
        } else if (key === 'Escape') {
          e.preventDefault();
          handleBackToMenu();
        }
      } else if (screen === 'MAP_SELECT' || screen === 'DIFFICULTY') {
        if (key === 'Escape') {
          e.preventDefault();
          handleBackToMenu();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [screen, enqueueDirection, handlePause, handleResume, startNewGame, handleBackToMenu]);

  const isGameView = screen === 'PLAYING' || screen === 'PAUSED' || screen === 'GAME_OVER';

  return (
    <main className="min-h-[100dvh] w-full bg-[#0B0B0B] flex items-center justify-center p-2 sm:p-4 overflow-x-hidden">
      {/* Handheld Vintage Gaming Console Frame */}
      <section
        aria-label="Snake Classic Handheld Console"
        className="w-full max-w-[396px] bg-[#151515] border-2 border-[#2A2A2A] rounded-[28px] px-3.5 pt-3.5 pb-4 sm:px-4 sm:pt-4 sm:pb-5 flex flex-col items-center"
      >
        {/* Minimal handheld top bezel & speaker vent lines */}
        <div className="w-full flex items-center justify-between px-2 pb-2.5" aria-hidden="true">
          <span className="text-[7px] text-[#7A7A7A] tracking-widest">SNAKE CLASSIC</span>
          <div className="flex items-center gap-1">
            <span className="w-4 h-[2px] bg-[#2C2C2C]" />
            <span className="w-4 h-[2px] bg-[#2C2C2C]" />
            <span className="w-4 h-[2px] bg-[#2C2C2C]" />
          </div>
        </div>

        {/* Recessed Monochrome Green LCD Display Window */}
        <div className="w-full bg-[#000000] p-[6px] rounded-[10px]">
          <div className="relative w-full h-[388px] sm:h-[404px] bg-[#91A75E] overflow-hidden border-2 border-[#637448]">
            {screen === 'MENU' && (
              <MainMenu
                selectedMap={selectedMap}
                difficulty={difficulty}
                bestScore={bestScore}
                soundEnabled={soundEnabled}
                onStart={() => startNewGame()}
                onOpenMaps={() => {
                  soundEngine.playClick();
                  setScreen('MAP_SELECT');
                }}
                onOpenDifficulty={() => {
                  soundEngine.playClick();
                  setScreen('DIFFICULTY');
                }}
                onConfirmExit={() => {
                  soundEngine.playPause();
                  setScreen('STANDBY');
                }}
                onToggleSound={handleToggleSound}
                onMenuClickSound={() => soundEngine.playClick()}
              />
            )}

            {screen === 'MAP_SELECT' && (
              <MapSelectScreen
                selectedMap={selectedMap}
                onSelectMap={(mapId) => {
                  soundEngine.playClick();
                  setSelectedMap(mapId);
                }}
                onStartGame={() => startNewGame()}
                onBack={handleBackToMenu}
              />
            )}

            {screen === 'DIFFICULTY' && (
              <DifficultyScreen
                difficulty={difficulty}
                onSelectDifficulty={(diff) => {
                  soundEngine.playClick();
                  setDifficulty(diff);
                }}
                onStartGame={() => startNewGame()}
                onBack={handleBackToMenu}
              />
            )}

            {screen === 'STANDBY' && (
              <div className="w-full h-full bg-[#637448] flex flex-col items-center justify-center p-6 gap-6 text-center">
                <div className="space-y-3">
                  <h1 className="text-[22px] text-[#000000] tracking-wider">SNAKE</h1>
                  <p className="text-[9px] text-[#000000] leading-relaxed">
                    CONSOLE STANDBY
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playStart();
                    setScreen('MENU');
                  }}
                  className="min-h-[48px] px-6 py-3 bg-[#363636] text-[#FFFFFF] text-[11px] tracking-wider border-2 border-[#000000] hover:bg-[#242424] active:translate-y-[1px] whitespace-nowrap cursor-pointer"
                >
                  POWER ON
                </button>
              </div>
            )}

            {isGameView && (
              <div className="relative w-full h-full flex flex-col bg-[#91A75E] p-2.5 sm:p-3">
                {/* Gameplay Top HUD Bar */}
                <header className="flex items-center justify-between pb-2 mb-1.5 shrink-0">
                  <div className="text-[12px] sm:text-[13px] text-[#000000] tracking-tight tabular-nums whitespace-nowrap">
                    SCORE: {score}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handleToggleSound}
                      aria-label={soundEnabled ? 'Mute sound' : 'Unmute sound'}
                      className="min-w-[36px] min-h-[36px] flex items-center justify-center border-2 border-[#000000] bg-[#91A75E] text-[#000000] hover:bg-[#829653] active:bg-[#637448] cursor-pointer focus-visible:outline-2 focus-visible:outline-black"
                    >
                      {soundEnabled ? (
                        <SoundOnPixelIcon className="w-4 h-4" />
                      ) : (
                        <SoundOffPixelIcon className="w-4 h-4" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={screen === 'PAUSED' ? handleResume : handlePause}
                      aria-label={screen === 'PAUSED' ? 'Resume game' : 'Pause game'}
                      className="min-w-[36px] min-h-[36px] flex items-center justify-center border-2 border-[#000000] bg-[#91A75E] text-[#000000] hover:bg-[#829653] active:bg-[#637448] cursor-pointer focus-visible:outline-2 focus-visible:outline-black"
                    >
                      <PausePixelIcon className="w-4 h-4" />
                    </button>
                  </div>
                </header>

                {/* Square Black-Bordered LCD Game Playfield */}
                <div className="flex-1 min-h-0 flex items-center justify-center">
                  <div className="w-[min(100%,318px)] sm:w-[min(100%,334px)] aspect-square border-[3px] border-[#000000] bg-[#91A75E]">
                    <GameCanvas
                      snake={snake}
                      direction={direction}
                      food={food}
                      obstacles={activeMap.obstacles}
                      crashed={crashed}
                      onSwipeDirection={enqueueDirection}
                    />
                  </div>
                </div>

                {/* Pause Overlay */}
                {screen === 'PAUSED' && (
                  <PauseOverlay
                    score={score}
                    bestScore={bestScore}
                    onContinue={handleResume}
                    onBackToMenu={handleBackToMenu}
                  />
                )}

                {/* Game Over Overlay */}
                {screen === 'GAME_OVER' && (
                  <GameOverOverlay
                    score={score}
                    bestScore={bestScore}
                    isNewRecord={isNewRecord}
                    isVictory={isVictory}
                    onRestart={() => startNewGame()}
                    onMainMenu={handleBackToMenu}
                  />
                )}
              </div>
            )}
          </div>
        </div>

        {/* Physical Console Lower Deck: Cross-Shaped D-Pad */}
        <div className="w-full pt-2 flex flex-col items-center">
          <DPad onDirection={enqueueDirection} disabled={screen !== 'PLAYING'} />

          {/* Subtle keyboard hint on desktop only (clean, unboxed monochrome text) */}
          <p className="hidden sm:block text-[7px] text-[#5C5C5C] tracking-wider mt-1">
            ARROWS / WASD TO MOVE · P TO PAUSE
          </p>
        </div>
      </section>
    </main>
  );
}
