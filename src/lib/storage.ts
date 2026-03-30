import { getTodayKey } from "./daily";
import type { Difficulty } from "./difficulty";

// ─── Types ───────────────────────────────────────────────
export interface DailyResult {
  score: number;
  total: number;
  answers: boolean[];
  completedAt: string;
}

export interface GameStats {
  daily: {
    lastPlayedDate: string | null;
    currentStreak: number;
    maxStreak: number;
    history: Record<string, DailyResult>;
  };
  totalGamesPlayed: number;
  totalCorrect: number;
  totalQuestions: number;
  personalBest: number;
  freePlay: {
    gamesPlayed: number;
    bestScore: number;
  };
  speed: {
    gamesPlayed: number;
    bestScore: number;
    bestCombo: number;
  };
}

const STORAGE_KEY = "ai-detect-stats";

function defaultStats(): GameStats {
  return {
    daily: { lastPlayedDate: null, currentStreak: 0, maxStreak: 0, history: {} },
    totalGamesPlayed: 0,
    totalCorrect: 0,
    totalQuestions: 0,
    personalBest: 0,
    freePlay: { gamesPlayed: 0, bestScore: 0 },
    speed: { gamesPlayed: 0, bestScore: 0, bestCombo: 0 },
  };
}

// ─── Read / Write ────────────────────────────────────────
export function getStats(): GameStats {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultStats();
    return { ...defaultStats(), ...JSON.parse(raw) };
  } catch {
    return defaultStats();
  }
}

function saveStats(stats: GameStats): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
  } catch {}
}

// ─── Queries ─────────────────────────────────────────────
export function hasPlayedToday(): boolean {
  return getStats().daily.lastPlayedDate === getTodayKey();
}

export function getTodayResult(): DailyResult | null {
  const stats = getStats();
  return stats.daily.history[getTodayKey()] || null;
}

// ─── Mutations ───────────────────────────────────────────
export function saveDailyResult(score: number, total: number, answers: boolean[]): GameStats {
  const stats = getStats();
  const today = getTodayKey();

  // Streak logic
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  if (stats.daily.lastPlayedDate === yesterday) {
    stats.daily.currentStreak++;
  } else if (stats.daily.lastPlayedDate !== today) {
    stats.daily.currentStreak = 1;
  }
  stats.daily.maxStreak = Math.max(stats.daily.maxStreak, stats.daily.currentStreak);
  stats.daily.lastPlayedDate = today;
  stats.daily.history[today] = { score, total, answers, completedAt: new Date().toISOString() };

  // Global stats
  stats.totalGamesPlayed++;
  stats.totalCorrect += score;
  stats.totalQuestions += total;
  stats.personalBest = Math.max(stats.personalBest, score);

  saveStats(stats);
  return stats;
}

export function saveFreePlayResult(score: number, total: number): GameStats {
  const stats = getStats();
  stats.totalGamesPlayed++;
  stats.totalCorrect += score;
  stats.totalQuestions += total;
  stats.personalBest = Math.max(stats.personalBest, score);
  stats.freePlay.gamesPlayed++;
  stats.freePlay.bestScore = Math.max(stats.freePlay.bestScore, score);
  saveStats(stats);
  return stats;
}

export function saveSpeedResult(score: number, total: number, maxCombo: number): GameStats {
  const stats = getStats();
  stats.totalGamesPlayed++;
  stats.totalCorrect += score;
  stats.totalQuestions += total;
  stats.personalBest = Math.max(stats.personalBest, score);
  if (!stats.speed) stats.speed = { gamesPlayed: 0, bestScore: 0, bestCombo: 0 };
  stats.speed.gamesPlayed++;
  stats.speed.bestScore = Math.max(stats.speed.bestScore, score);
  stats.speed.bestCombo = Math.max(stats.speed.bestCombo, maxCombo);
  saveStats(stats);
  return stats;
}

// ─── Share Text ──────────────────────────────────────────
export function getShareText(dailyNumber: number, score: number, total: number, answers: boolean[]): string {
  const grid = answers.map((a) => (a ? "🟩" : "🟥")).join("");
  return `AI mi Gerçek mi? #${dailyNumber} ${score}/${total}\n${grid}`;
}

// ─── Leaderboard ────────────────────────────────────────
export interface LeaderboardEntry {
  nickname: string;
  score: number;
  total: number;
  time: number; // seconds to complete
  date: string;
  difficulty?: Difficulty;
}

const LB_KEY = "ai-detect-leaderboard";
const NICKNAME_KEY = "ai-detect-nickname";

export function getLeaderboard(): LeaderboardEntry[] {
  try {
    const raw = localStorage.getItem(LB_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as LeaderboardEntry[];
  } catch {
    return [];
  }
}

export function addToLeaderboard(entry: LeaderboardEntry): LeaderboardEntry[] {
  const lb = getLeaderboard();
  lb.push(entry);
  lb.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.time - b.time; // faster is better on tie
  });
  const trimmed = lb.slice(0, 50); // keep top 50
  try {
    localStorage.setItem(LB_KEY, JSON.stringify(trimmed));
  } catch {}
  return trimmed;
}

export function getSavedNickname(): string {
  try {
    return localStorage.getItem(NICKNAME_KEY) || "";
  } catch {
    return "";
  }
}

export function saveNickname(name: string): void {
  try {
    localStorage.setItem(NICKNAME_KEY, name);
  } catch {}
}

// ─── Achievements ───────────────────────────────────────
export interface UnlockedAchievement {
  id: string;
  unlockedAt: string;
}

export interface AchievementState {
  unlocked: UnlockedAchievement[];
}

const ACH_KEY = "ai-detect-achievements";

export function getAchievementState(): AchievementState {
  try {
    const raw = localStorage.getItem(ACH_KEY);
    if (!raw) return { unlocked: [] };
    return JSON.parse(raw) as AchievementState;
  } catch {
    return { unlocked: [] };
  }
}

export function saveAchievementUnlock(id: string): void {
  const state = getAchievementState();
  if (state.unlocked.some((u) => u.id === id)) return;
  state.unlocked.push({ id, unlockedAt: new Date().toISOString() });
  try {
    localStorage.setItem(ACH_KEY, JSON.stringify(state));
  } catch {}
}
