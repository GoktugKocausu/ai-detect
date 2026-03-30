import { images, type ImageItem } from "@/data/images";
import { mulberry32, seededShuffle } from "./prng";
import type { Difficulty } from "./difficulty";
import { getDifficultyConfig } from "./difficulty";

// ─── Types ───────────────────────────────────────────────
export interface VSChallenge {
  v: 1;
  s: number;       // seed
  d: Difficulty;    // difficulty
  n: string;        // Player 1 nickname
  sc: number;       // Player 1 score
  t: number;        // total images
  tm: number;       // Player 1 time (seconds)
  a: string;        // Player 1 answers as binary "1100110101"
}

export interface VSResult {
  player1: { name: string; score: number; total: number; time: number; answers: boolean[] };
  player2: { name: string; score: number; total: number; time: number; answers: boolean[] };
  difficulty: Difficulty;
}

// ─── Seeded Image Selection ──────────────────────────────
export function createVSSeed(): number {
  return Math.floor(Math.random() * 2147483647);
}

export function getVSImages(seed: number, difficulty: Difficulty): ImageItem[] {
  const config = getDifficultyConfig(difficulty);
  const count = config.roundSize;
  const rng = mulberry32(seed);

  const aiImages = images.filter((img) => img.isAI);
  const realImages = images.filter((img) => !img.isAI);

  const half = Math.floor(count / 2);
  const selectedAI = seededShuffle(aiImages, rng).slice(0, half);
  const selectedReal = seededShuffle(realImages, rng).slice(0, count - half);

  return seededShuffle([...selectedAI, ...selectedReal], rng);
}

// ─── URL Encoding ────────────────────────────────────────
function toBase64Url(str: string): string {
  return btoa(str).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(str: string): string {
  let s = str.replace(/-/g, "+").replace(/_/g, "/");
  while (s.length % 4) s += "=";
  return atob(s);
}

export function encodeVSChallenge(challenge: VSChallenge): string {
  return toBase64Url(JSON.stringify(challenge));
}

export function decodeVSChallenge(encoded: string): VSChallenge | null {
  try {
    const raw = JSON.parse(fromBase64Url(encoded));
    if (
      raw.v !== 1 ||
      typeof raw.s !== "number" ||
      !["easy", "medium", "hard"].includes(raw.d) ||
      typeof raw.n !== "string" ||
      typeof raw.sc !== "number" ||
      typeof raw.t !== "number" ||
      typeof raw.tm !== "number" ||
      typeof raw.a !== "string"
    ) {
      return null;
    }
    return raw as VSChallenge;
  } catch {
    return null;
  }
}

export function generateVSShareURL(challenge: VSChallenge): string {
  const encoded = encodeVSChallenge(challenge);
  const base = typeof window !== "undefined" ? window.location.origin : "";
  return `${base}?vs=${encoded}`;
}

export function generateVSWhatsAppText(challenge: VSChallenge): string {
  const config = getDifficultyConfig(challenge.d);
  return `${challenge.n} seni düelloya davet etti! ${config.label} modda ${challenge.sc}/${challenge.t} yaptı. Geçebilir misin?`;
}

export function answersToString(answers: boolean[]): string {
  return answers.map((a) => (a ? "1" : "0")).join("");
}

export function stringToAnswers(str: string): boolean[] {
  return str.split("").map((c) => c === "1");
}
