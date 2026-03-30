"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { getShuffledImages, type ImageItem } from "@/data/images";
import ImageCard from "./ImageCard";
import { playCorrect, playWrong, playClick } from "@/lib/sounds";
import { fireConfetti } from "@/lib/confetti";
import { saveSpeedResult } from "@/lib/storage";
import { getDifficultyConfig, type Difficulty } from "@/lib/difficulty";
import type { ImageCategory } from "@/data/images";

const POOL_SIZE = 50;

interface SpeedGameProps {
  onBack: () => void;
  onGameEnd?: (ctx: { score: number; total: number; mode: "speed"; comboMax: number }) => void;
  difficulty?: Difficulty;
  category?: ImageCategory | "karisik";
}

export default function SpeedGame({ onBack, onGameEnd, difficulty = "medium", category = "karisik" }: SpeedGameProps) {
  const GAME_DURATION = getDifficultyConfig(difficulty).speedDuration;
  const [phase, setPhase] = useState<"countdown" | "playing" | "result">("countdown");
  const [countdownNum, setCountdownNum] = useState(3);
  const [imagePool, setImagePool] = useState<ImageItem[]>(() => getShuffledImages(POOL_SIZE, category));
  const [currentIndex, setCurrentIndex] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [total, setTotal] = useState(0);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [lastCorrect, setLastCorrect] = useState<boolean | null>(null);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const feedbackTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const currentImage = imagePool[currentIndex % imagePool.length];

  useEffect(() => {
    if (phase !== "countdown") return;
    if (countdownNum <= 0) { setPhase("playing"); return; }
    const t = setTimeout(() => setCountdownNum((n) => n - 1), 1000);
    return () => clearTimeout(t);
  }, [phase, countdownNum]);

  const endTimeRef = useRef(0);
  const resultFiredRef = useRef(false);
  useEffect(() => {
    if (phase !== "playing") return;
    endTimeRef.current = Date.now() + timeLeft * 1000;
    resultFiredRef.current = false;
    let rafId: number;
    const tick = () => {
      const remaining = (endTimeRef.current - Date.now()) / 1000;
      if (remaining <= 0) {
        setTimeLeft(0);
        if (!resultFiredRef.current) {
          resultFiredRef.current = true;
          setPhase("result");
        }
        return;
      }
      setTimeLeft(remaining);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  // Save result when game ends
  useEffect(() => {
    if (phase !== "result") return;
    saveSpeedResult(correct, total, maxCombo);
    if (correct >= 20) fireConfetti();
    onGameEnd?.({ score: correct, total, mode: "speed", comboMax: maxCombo });
  }, [phase]);

  useEffect(() => {
    if (currentIndex >= imagePool.length - 5) {
      setImagePool((prev) => [...prev, ...getShuffledImages(POOL_SIZE, category)]);
    }
  }, [currentIndex, imagePool.length]);

  const handleAnswer = useCallback(
    (answeredAI: boolean) => {
      if (phase !== "playing" || !currentImage) return;
      playClick();
      const isCorrect = answeredAI === currentImage.isAI;
      setLastCorrect(isCorrect);
      setTotal((t) => t + 1);

      if (isCorrect) {
        setCorrect((c) => c + 1);
        setCombo((c) => { const next = c + 1; setMaxCombo((m) => Math.max(m, next)); return next; });
        playCorrect();
      } else {
        setCombo(0);
        playWrong();
      }

      if (feedbackTimeout.current) clearTimeout(feedbackTimeout.current);
      feedbackTimeout.current = setTimeout(() => {
        setCurrentIndex((i) => i + 1);
        setLastCorrect(null);
      }, 350);
    },
    [phase, currentImage]
  );

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (phase === "playing") {
        if (e.key === "ArrowLeft" || e.key === "1") handleAnswer(false);
        if (e.key === "ArrowRight" || e.key === "2") handleAnswer(true);
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [phase, handleAnswer]);

  const restart = () => {
    setImagePool(getShuffledImages(POOL_SIZE, category));
    setCurrentIndex(0);
    setCorrect(0);
    setTotal(0);
    setTimeLeft(GAME_DURATION);
    setCombo(0);
    setMaxCombo(0);
    setLastCorrect(null);
    setCountdownNum(3);
    setPhase("countdown");
  };

  // ── COUNTDOWN ──
  if (phase === "countdown") {
    return (
      <motion.div
        className="flex flex-col items-center justify-center gap-6 min-h-[50vh]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <div className="text-sm font-heading font-semibold" style={{ color: "var(--text-tertiary)" }}>
          Hız Modu
        </div>
        <AnimatePresence mode="wait">
          <motion.div
            key={countdownNum}
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 1.5, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="font-heading font-black gradient-text"
            style={{ fontSize: "8rem", lineHeight: 1 }}
          >
            {countdownNum || "GO!"}
          </motion.div>
        </AnimatePresence>
        <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
          {GAME_DURATION} saniyede kaç doğru yapabilirsin?
        </p>
      </motion.div>
    );
  }

  // ── RESULT ──
  if (phase === "result") {
    const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex flex-col items-center gap-6 text-center container-base px-4"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 15 }}
          className="w-20 h-20 rounded-2xl flex items-center justify-center"
          style={{ background: "linear-gradient(135deg, var(--accent-gold), #f59e0b)" }}
        >
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
          </svg>
        </motion.div>

        <div>
          <div className="text-xs font-heading font-semibold" style={{ color: "var(--text-tertiary)" }}>
            Hız Modu Sonucu
          </div>
          <div className="font-heading font-black mt-2" style={{ fontSize: "var(--fs-hero)" }}>
            <span className="gradient-text">{correct}</span>
            <span style={{ color: "var(--text-tertiary)" }}>/{total}</span>
          </div>
          <p className="mt-1" style={{ color: "var(--text-secondary)", fontSize: "var(--fs-small)" }}>
            {GAME_DURATION} saniyede &middot; %{accuracy} İsabet
          </p>
        </div>

        <div className="flex gap-4">
          {[
            { value: total, label: "Toplam", color: "var(--accent-teal)" },
            { value: `${maxCombo}x`, label: "Maks Kombo", color: "var(--accent-purple)" },
            { value: `%${accuracy}`, label: "İsabet", color: "var(--accent-pink)" },
          ].map((s) => (
            <div key={s.label} className="elevation-1 px-5 py-3 text-center">
              <div className="text-xl font-heading font-black" style={{ color: s.color }}>{s.value}</div>
              <div className="text-[10px]" style={{ color: "var(--text-tertiary)" }}>{s.label}</div>
            </div>
          ))}
        </div>

        <div className="flex gap-3">
          <button onClick={restart} className="btn-primary px-8 py-4 text-lg">Tekrar Dene</button>
          <button onClick={onBack} className="btn-secondary px-6 py-4 text-lg">Menü</button>
        </div>
      </motion.div>
    );
  }

  // ── PLAYING ──
  const pct = (timeLeft / GAME_DURATION) * 100;

  return (
    <div className="flex flex-col gap-2 sm:gap-3 w-full container-base px-4" style={{ maxHeight: "calc(100dvh - 80px)" }}>
      {/* Top bar */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-sm font-medium"
          style={{ color: "var(--text-tertiary)" }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 12H5" /><path d="M12 19l-7-7 7-7" />
          </svg>
        </button>
        <div className="flex items-center gap-4">
          {combo >= 3 && (
            <motion.span
              key={combo}
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-sm font-heading font-black"
              style={{ color: "var(--accent-pink)" }}
            >
              {combo}x KOMBO
            </motion.span>
          )}
          <div className="flex items-center gap-1.5">
            <span className="font-heading font-bold text-lg" style={{ color: "var(--color-success)" }}>
              {correct}
            </span>
            <span className="text-xs" style={{ color: "var(--text-tertiary)" }}>doğru</span>
          </div>
        </div>
        <div
          className="font-mono font-bold text-lg px-3 py-1.5 rounded-xl"
          style={{
            color: timeLeft < 10 ? "var(--color-danger)" : "var(--accent-teal)",
            background: "var(--bg-glass)",
            border: "1px solid var(--border-subtle)",
            animation: timeLeft < 10 ? "pulseGlow 0.5s ease-in-out infinite" : "none",
          }}
        >
          {Math.ceil(timeLeft)}s
        </div>
      </div>

      {/* Timer bar */}
      <div className="w-full h-2 rounded-full overflow-hidden" style={{ background: "var(--bg-elevated)" }}>
        <div
          className="h-full timer-bar"
          style={{
            width: `${pct}%`,
            transitionDuration: "50ms",
            background:
              pct > 50
                ? "linear-gradient(90deg, var(--accent-teal), #06b6d4)"
                : pct > 25
                  ? "linear-gradient(90deg, #eab308, #f59e0b)"
                  : "linear-gradient(90deg, #ef4444, #dc2626)",
          }}
        />
      </div>

      {/* Image */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -30 }}
          transition={{ duration: 0.15 }}
          className="min-h-0 flex-1"
        >
          <ImageCard
            src={currentImage?.src ?? ""}
            revealed={lastCorrect !== null}
            isCorrect={lastCorrect}
            isAI={lastCorrect !== null ? currentImage?.isAI ?? null : null}
          />
        </motion.div>
      </AnimatePresence>

      {/* Buttons */}
      <div className="grid grid-cols-2 gap-3 shrink-0">
        <button onClick={() => handleAnswer(false)} className="btn-game btn-game-real py-5 text-lg">
          <span className="flex items-center justify-center gap-2.5">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
              <circle cx="12" cy="13" r="4" />
            </svg>
            Gerçek
          </span>
        </button>
        <button onClick={() => handleAnswer(true)} className="btn-game btn-game-ai py-5 text-lg">
          <span className="flex items-center justify-center gap-2.5">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 9.9-1" />
            </svg>
            AI
          </span>
        </button>
      </div>
    </div>
  );
}
