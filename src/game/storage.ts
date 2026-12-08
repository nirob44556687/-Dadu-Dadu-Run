import { SaveData } from './types';

const STORAGE_KEY = 'dadu_dadi_run_save_v1';

export function getTodayDateStr(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const DEFAULT_SAVE_DATA: SaveData = {
  totalCoins: 250,
  bestDistance: 0,
  bestScore: 0,
  unlockedCharacters: ['original'],
  selectedCharacter: 'original',
  purchasedItems: {
    revive_heart: 1,
    headstart_shield: 0,
    magnet_boost: 0,
  },
  missionProgress: {
    coins: 0,
    distance: 0,
    bags: 0,
    obstacles: 0,
    games: 0,
  },
  claimedMissions: [],
  dailyStreakDay: 0,
  lastDailyClaimDate: '',
  settings: {
    musicEnabled: true,
    sfxEnabled: true,
  },
};

export function loadSaveData(): SaveData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_SAVE_DATA);
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    return {
      totalCoins: typeof parsed.totalCoins === 'number' ? parsed.totalCoins : DEFAULT_SAVE_DATA.totalCoins,
      bestDistance: typeof parsed.bestDistance === 'number' ? parsed.bestDistance : 0,
      bestScore: typeof parsed.bestScore === 'number' ? parsed.bestScore : 0,
      unlockedCharacters: Array.isArray(parsed.unlockedCharacters) && parsed.unlockedCharacters.length > 0
        ? parsed.unlockedCharacters
        : ['original'],
      selectedCharacter: parsed.selectedCharacter ?? 'original',
      purchasedItems: {
        ...DEFAULT_SAVE_DATA.purchasedItems,
        ...(parsed.purchasedItems ?? {}),
      },
      missionProgress: {
        ...DEFAULT_SAVE_DATA.missionProgress,
        ...(parsed.missionProgress ?? {}),
      },
      claimedMissions: Array.isArray(parsed.claimedMissions) ? parsed.claimedMissions : [],
      dailyStreakDay: typeof parsed.dailyStreakDay === 'number' ? parsed.dailyStreakDay : 0,
      lastDailyClaimDate: typeof parsed.lastDailyClaimDate === 'string' ? parsed.lastDailyClaimDate : '',
      settings: {
        musicEnabled: parsed.settings?.musicEnabled ?? true,
        sfxEnabled: parsed.settings?.sfxEnabled ?? true,
      },
    };
  } catch {
    return structuredClone(DEFAULT_SAVE_DATA);
  }
}

export function persistSaveData(data: SaveData): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors in restricted webviews
  }
}
