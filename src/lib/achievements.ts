import {
  getStats,
  getAchievementState,
  saveAchievementUnlock,
  type GameStats,
} from "./storage";

// ─── Types ───────────────────────────────────────────────
export type AchievementRarity = "common" | "rare" | "epic" | "legendary";

export interface AchievementDef {
  id: string;
  icon: string;
  title: string;
  description: string;
  rarity: AchievementRarity;
  maxProgress?: number;
  check: (ctx: AchievementContext) => number;
}

export interface AchievementContext {
  stats: GameStats;
  lastGameScore?: number;
  lastGameTotal?: number;
  lastGameMode?: "daily" | "free" | "speed";
  speedCorrect?: number;
  comboMax?: number;
  hour?: number;
}

// ─── Achievement Definitions ─────────────────────────────
export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: "first_game",
    icon: "🎮",
    title: "İlk Adım",
    description: "İlk oyununu tamamla",
    rarity: "common",
    check: (ctx) => (ctx.stats.totalGamesPlayed >= 1 ? 1 : 0),
  },
  {
    id: "streak_3",
    icon: "🔥",
    title: "Ateşte Yürüyen",
    description: "3 günlük seri yakala",
    rarity: "common",
    maxProgress: 3,
    check: (ctx) => ctx.stats.daily.currentStreak,
  },
  {
    id: "streak_5",
    icon: "💪",
    title: "Kararlıyım",
    description: "5 günlük seri yakala",
    rarity: "rare",
    maxProgress: 5,
    check: (ctx) => ctx.stats.daily.currentStreak,
  },
  {
    id: "streak_10",
    icon: "👑",
    title: "Kral Seri",
    description: "10 günlük seri yakala",
    rarity: "epic",
    maxProgress: 10,
    check: (ctx) => ctx.stats.daily.currentStreak,
  },
  {
    id: "perfect_score",
    icon: "💯",
    title: "Kusursuz",
    description: "Bir oyunda tam puan al",
    rarity: "rare",
    check: (ctx) =>
      ctx.lastGameScore !== undefined &&
      ctx.lastGameTotal !== undefined &&
      ctx.lastGameScore === ctx.lastGameTotal
        ? 1
        : 0,
  },
  {
    id: "speed_demon",
    icon: "⚡",
    title: "Hız Canavarı",
    description: "Hız modunda 20+ doğru yap",
    rarity: "rare",
    check: (ctx) =>
      ctx.lastGameMode === "speed" && (ctx.speedCorrect ?? 0) >= 20 ? 1 : 0,
  },
  {
    id: "speed_legend",
    icon: "🚀",
    title: "Işık Hızı",
    description: "Hız modunda 35+ doğru yap",
    rarity: "legendary",
    check: (ctx) =>
      ctx.lastGameMode === "speed" && (ctx.speedCorrect ?? 0) >= 35 ? 1 : 0,
  },
  {
    id: "games_10",
    icon: "🎯",
    title: "Düzenli",
    description: "10 oyun tamamla",
    rarity: "common",
    maxProgress: 10,
    check: (ctx) => ctx.stats.totalGamesPlayed,
  },
  {
    id: "games_50",
    icon: "🏅",
    title: "Veteran",
    description: "50 oyun tamamla",
    rarity: "rare",
    maxProgress: 50,
    check: (ctx) => ctx.stats.totalGamesPlayed,
  },
  {
    id: "games_100",
    icon: "🏆",
    title: "Efsane",
    description: "100 oyun tamamla",
    rarity: "epic",
    maxProgress: 100,
    check: (ctx) => ctx.stats.totalGamesPlayed,
  },
  {
    id: "correct_50",
    icon: "✅",
    title: "Gözlem Gücü",
    description: "Toplam 50 doğru cevap ver",
    rarity: "common",
    maxProgress: 50,
    check: (ctx) => ctx.stats.totalCorrect,
  },
  {
    id: "correct_100",
    icon: "🧠",
    title: "Uzman Göz",
    description: "Toplam 100 doğru cevap ver",
    rarity: "rare",
    maxProgress: 100,
    check: (ctx) => ctx.stats.totalCorrect,
  },
  {
    id: "correct_500",
    icon: "🦅",
    title: "Kartal Göz",
    description: "Toplam 500 doğru cevap ver",
    rarity: "legendary",
    maxProgress: 500,
    check: (ctx) => ctx.stats.totalCorrect,
  },
  {
    id: "daily_7",
    icon: "📅",
    title: "Haftalık Ritim",
    description: "7 farklı gün günlük bulmacayı çöz",
    rarity: "rare",
    maxProgress: 7,
    check: (ctx) => Object.keys(ctx.stats.daily.history).length,
  },
  {
    id: "daily_30",
    icon: "📆",
    title: "Aylık Bağımlısı",
    description: "30 farklı gün günlük bulmacayı çöz",
    rarity: "epic",
    maxProgress: 30,
    check: (ctx) => Object.keys(ctx.stats.daily.history).length,
  },
  {
    id: "night_owl",
    icon: "🦉",
    title: "Gece Kuşu",
    description: "Gece yarısından sonra oyna (00:00-05:00)",
    rarity: "common",
    check: (ctx) => {
      const h = ctx.hour ?? new Date().getHours();
      return h >= 0 && h < 5 ? 1 : 0;
    },
  },
  {
    id: "quick_draw",
    icon: "🤠",
    title: "Çabuk Parmak",
    description: "Hız modunda 5x combo yap",
    rarity: "rare",
    check: (ctx) =>
      ctx.lastGameMode === "speed" && (ctx.comboMax ?? 0) >= 5 ? 1 : 0,
  },
];

// ─── Check & Unlock ──────────────────────────────────────
export function checkAndUnlock(ctx: AchievementContext): AchievementDef[] {
  const state = getAchievementState();
  const unlockedIds = new Set(state.unlocked.map((u) => u.id));
  const newlyUnlocked: AchievementDef[] = [];

  for (const ach of ACHIEVEMENTS) {
    if (unlockedIds.has(ach.id)) continue;
    const progress = ach.check(ctx);
    const threshold = ach.maxProgress ?? 1;
    if (progress >= threshold) {
      saveAchievementUnlock(ach.id);
      newlyUnlocked.push(ach);
    }
  }
  return newlyUnlocked;
}

// ─── Progress Helper ─────────────────────────────────────
export function getAchievementProgress(
  ach: AchievementDef
): { current: number; max: number } {
  const stats = getStats();
  const ctx: AchievementContext = { stats, hour: new Date().getHours() };
  const current = ach.check(ctx);
  const max = ach.maxProgress ?? 1;
  return { current: Math.min(current, max), max };
}
