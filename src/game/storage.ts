import { Difficulty, MapId, SavedSettings } from './types';
import { MAP_BY_ID } from './maps';

const STORAGE_KEY = 'snake_classic_retro_v1';

const DEFAULT_SETTINGS: SavedSettings = {
  bestScore: 0,
  selectedMap: 'CLASSIC',
  difficulty: 'NORMAL',
  soundEnabled: true,
};

const VALID_DIFFICULTIES: Difficulty[] = ['EASY', 'NORMAL', 'HARD', 'EXTREME'];

export function loadSettings(): SavedSettings {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };

    const parsed = JSON.parse(raw) as Partial<SavedSettings>;
    const bestScore =
      typeof parsed.bestScore === 'number' && Number.isFinite(parsed.bestScore) && parsed.bestScore >= 0
        ? Math.floor(parsed.bestScore)
        : 0;
    const selectedMap: MapId =
      typeof parsed.selectedMap === 'string' && parsed.selectedMap in MAP_BY_ID
        ? (parsed.selectedMap as MapId)
        : 'CLASSIC';
    const difficulty: Difficulty =
      typeof parsed.difficulty === 'string' && VALID_DIFFICULTIES.includes(parsed.difficulty as Difficulty)
        ? (parsed.difficulty as Difficulty)
        : 'NORMAL';
    const soundEnabled = typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true;

    return { bestScore, selectedMap, difficulty, soundEnabled };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings: SavedSettings): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota or private-mode errors gracefully
  }
}
