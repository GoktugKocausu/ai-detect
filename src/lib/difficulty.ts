export type Difficulty = "easy" | "medium" | "hard";

export interface DifficultyConfig {
  key: Difficulty;
  label: string;
  description: string;
  timerDuration: number;
  roundSize: number;
  speedDuration: number;
  scoreMultiplier: number;
  color: string;
}

export const DIFFICULTIES: Record<Difficulty, DifficultyConfig> = {
  easy: {
    key: "easy",
    label: "Kolay",
    description: "10sn süre, 8 görsel",
    timerDuration: 10,
    roundSize: 8,
    speedDuration: 90,
    scoreMultiplier: 1,
    color: "var(--color-success)",
  },
  medium: {
    key: "medium",
    label: "Orta",
    description: "7sn süre, 10 görsel",
    timerDuration: 7,
    roundSize: 10,
    speedDuration: 60,
    scoreMultiplier: 1.5,
    color: "var(--accent-gold)",
  },
  hard: {
    key: "hard",
    label: "Zor",
    description: "4sn süre, 15 görsel",
    timerDuration: 4,
    roundSize: 15,
    speedDuration: 40,
    scoreMultiplier: 2,
    color: "var(--color-danger)",
  },
};

export function getDifficultyConfig(d: Difficulty): DifficultyConfig {
  return DIFFICULTIES[d];
}

const DIFFICULTY_KEY = "ai-detect-difficulty";

export function getSavedDifficulty(): Difficulty {
  try {
    const val = localStorage.getItem(DIFFICULTY_KEY);
    if (val === "easy" || val === "medium" || val === "hard") return val;
  } catch {}
  return "medium";
}

export function saveDifficulty(d: Difficulty): void {
  try {
    localStorage.setItem(DIFFICULTY_KEY, d);
  } catch {}
}
