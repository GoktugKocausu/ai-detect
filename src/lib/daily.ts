import { images, type ImageItem } from "@/data/images";
import { mulberry32, hashString, seededShuffle } from "./prng";

// ─── Daily Challenge ─────────────────────────────────────
const EPOCH = "2026-01-01"; // Puzzle #1 start date

export function getTodayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

export function getDailyNumber(): number {
  const epoch = new Date(EPOCH).getTime();
  const now = new Date(getTodayKey()).getTime();
  return Math.floor((now - epoch) / 86400000) + 1;
}

export function getDailyImages(count = 10): ImageItem[] {
  const seed = hashString(getTodayKey());
  const rng = mulberry32(seed);

  // Balanced: 5 AI + 5 real
  const aiImages = images.filter((img) => img.isAI);
  const realImages = images.filter((img) => !img.isAI);

  const half = Math.floor(count / 2);
  const selectedAI = seededShuffle(aiImages, rng).slice(0, half);
  const selectedReal = seededShuffle(realImages, rng).slice(0, count - half);

  // Mix them with the same seeded rng
  return seededShuffle([...selectedAI, ...selectedReal], rng);
}
