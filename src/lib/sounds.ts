// Web Audio API sound effects — no external files needed

let audioCtx: AudioContext | null = null;
let soundEnabled = true;

const STORAGE_KEY = "ai-detect-sound";

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    audioCtx = new AudioContext();
  }
  return audioCtx;
}

export function isSoundEnabled(): boolean {
  if (typeof window === "undefined") return true;
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored !== null) soundEnabled = stored === "1";
  return soundEnabled;
}

export function toggleSound(): boolean {
  soundEnabled = !soundEnabled;
  localStorage.setItem(STORAGE_KEY, soundEnabled ? "1" : "0");
  return soundEnabled;
}

function playTone(freq: number, duration: number, type: OscillatorType = "sine", gain = 0.15) {
  if (!isSoundEnabled()) return;
  const ctx = getCtx();
  if (!ctx) return;
  if (ctx.state === "suspended") ctx.resume();

  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  g.gain.setValueAtTime(gain, ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
  osc.connect(g).connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + duration);
}

export function playCorrect() {
  playTone(523, 0.12, "sine", 0.12);  // C5
  setTimeout(() => playTone(659, 0.12, "sine", 0.12), 80);  // E5
  setTimeout(() => playTone(784, 0.2, "sine", 0.15), 160);  // G5
}

export function playWrong() {
  playTone(220, 0.15, "square", 0.08);  // A3
  setTimeout(() => playTone(185, 0.25, "square", 0.06), 120);  // F#3
}

export function playTimeout() {
  playTone(330, 0.3, "triangle", 0.1);  // E4
  setTimeout(() => playTone(262, 0.4, "triangle", 0.08), 200);  // C4
}

export function playPerfect() {
  const notes = [523, 659, 784, 1047]; // C5 E5 G5 C6
  notes.forEach((freq, i) => {
    setTimeout(() => playTone(freq, 0.25, "sine", 0.12), i * 120);
  });
}

export function playClick() {
  playTone(800, 0.05, "sine", 0.06);
}

export function playAchievement() {
  playTone(659, 0.15, "sine", 0.12);  // E5
  setTimeout(() => playTone(784, 0.15, "sine", 0.12), 100);  // G5
  setTimeout(() => playTone(1047, 0.3, "sine", 0.15), 200);  // C6
  setTimeout(() => playTone(1319, 0.4, "sine", 0.1), 350);   // E6
}
