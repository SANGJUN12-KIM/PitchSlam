import type { SessionData, RankingEntry } from './types';

const KEYS = {
  SESSIONS: 'pitchslam_sessions',
  RANKINGS: 'pitchslam_rankings',
  HIGHEST: 'pitchslam_highest',
  ONBOARDING_SEEN: 'pitchslam_onboarding_seen',
} as const;

function safeGet<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : fallback;
  } catch {
    return fallback;
  }
}

function safeSet(key: string, value: unknown): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // localStorage full or unavailable
  }
}

export const loadSessions = (): SessionData[] => safeGet(KEYS.SESSIONS, []);
export const saveSessions = (sessions: SessionData[]): void => safeSet(KEYS.SESSIONS, sessions);

export const loadRankings = (): RankingEntry[] => {
  const data = safeGet<RankingEntry[] | number[]>(KEYS.RANKINGS, []);
  // Migration: old format was number[]
  if (data.length > 0 && typeof data[0] === 'number') {
    return (data as number[]).map((pitch) => ({
      pitch,
      note: '',
      timestamp: Date.now(),
    }));
  }
  return data as RankingEntry[];
};
export const saveRankings = (rankings: RankingEntry[]): void => safeSet(KEYS.RANKINGS, rankings);

export const loadHighest = (): number => safeGet(KEYS.HIGHEST, 0);
export const saveHighest = (highest: number): void => safeSet(KEYS.HIGHEST, highest);

export const isOnboardingSeen = (): boolean => safeGet(KEYS.ONBOARDING_SEEN, false);
export const setOnboardingSeen = (): void => safeSet(KEYS.ONBOARDING_SEEN, true);

export const clearAllData = (): void => {
  if (typeof window === 'undefined') return;
  Object.values(KEYS).forEach((key) => {
    try { localStorage.removeItem(key); } catch { /* ignore */ }
  });
};
