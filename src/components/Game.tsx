"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { getShuffledImages, type ImageItem } from "@/data/images";
import { getDailyImages } from "@/lib/daily";
import { hasPlayedToday, getTodayResult } from "@/lib/storage";
import { playCorrect, playWrong, playTimeout as playTimeoutSound } from "@/lib/sounds";
import ImageCard from "./ImageCard";
import Timer from "./Timer";
import ScoreBar from "./ScoreBar";
import ResultScreen from "./ResultScreen";
import { getDifficultyConfig, type Difficulty } from "@/lib/difficulty";
import type { ImageCategory } from "@/data/images";

type GameState = "playing" | "revealed" | "result" | "already-played";

const REVEAL_DELAY = 1800;

interface GameProps {
  mode: "free" | "daily";
  onBack: () => void;
  onGameEnd?: (ctx: { score: number; total: number; mode: "daily" | "free"; answers?: boolean[]; time?: number }) => void;
  difficulty?: Difficulty;
  category?: ImageCategory | "karisik";
  preloadedImages?: ImageItem[];
  isVS?: boolean;
  vsPlayerName?: string;
}

export default function Game({ mode, onBack, onGameEnd, difficulty = "medium", category = "karisik", preloadedImages, isVS, vsPlayerName }: GameProps) {
  const config = getDifficultyConfig(mode === "daily" ? "medium" : difficulty);
  const ROUND_SIZE = preloadedImages ? preloadedImages.length : config.roundSize;
  const TIMER_DURATION = config.timerDuration;

  const [gameState, setGameState] = useState<GameState>(() => {
    if (mode === "daily" && !isVS && hasPlayedToday()) return "already-played";
    return "playing";
  });
  const [imageList, setImageList] = useState<ImageItem[]>(() =>
    preloadedImages ?? (mode === "daily" ? getDailyImages(ROUND_SIZE) : getShuffledImages(ROUND_SIZE, category))
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [answers, setAnswers] = useState<boolean[]>([]);
  const [lastCorrect, setLastCorrect] = useState<boolean | null>(null);
  const [timerKey, setTimerKey] = useState(0);
  const startTime = useRef(Date.now());
  const vsEndCalled = useRef(false);

  const currentImage = imageList[currentIndex];
  const total = imageList.length;

  const restartGame = useCallback(() => {
    if (mode === "daily") { onBack(); return; }
    setImageList(getShuffledImages(ROUND_SIZE, category));
    setCurrentIndex(0);
    setCorrect(0);
    setAnswers([]);
    setLastCorrect(null);
    setTimerKey((k) => k + 1);
    startTime.current = Date.now();
    setGameState("playing");
  }, [mode, onBack, ROUND_SIZE, category]);

  const handleAnswer = useCallback(
    (answeredAI: boolean) => {
      if (gameState !== "playing" || !currentImage) return;
      const isCorrect = answeredAI === currentImage.isAI;
      setLastCorrect(isCorrect);
      setAnswers((prev) => [...prev, isCorrect]);
      if (isCorrect) { setCorrect((c) => c + 1); playCorrect(); }
      else { playWrong(); }
      setGameState("revealed");
    },
    [gameState, currentImage]
  );

  const handleTimeout = useCallback(() => {
    if (gameState !== "playing") return;
    setLastCorrect(false);
    setAnswers((prev) => [...prev, false]);
    playTimeoutSound();
    setGameState("revealed");
  }, [gameState]);

  useEffect(() => {
    if (gameState !== "revealed") return;
    const timeout = setTimeout(() => {
      if (currentIndex + 1 >= total) {
        setGameState("result");
      } else {
        setCurrentIndex((i) => i + 1);
        setLastCorrect(null);
        setTimerKey((k) => k + 1);
        setGameState("playing");
      }
    }, REVEAL_DELAY);
    return () => clearTimeout(timeout);
  }, [gameState, currentIndex, total]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (gameState === "playing") {
        if (e.key === "ArrowLeft" || e.key === "1") handleAnswer(false);
        if (e.key === "ArrowRight" || e.key === "2") handleAnswer(true);
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [gameState, handleAnswer]);

  if (gameState === "already-played") {
    const todayResult = getTodayResult();
    return (
      <ResultScreen
        correct={todayResult?.score ?? 0}
        total={todayResult?.total ?? ROUND_SIZE}
        answers={todayResult?.answers ?? []}
        mode="daily"
        onRestart={onBack}
        alreadyPlayed
        onGameEnd={onGameEnd}
        difficulty={difficulty}
      />
    );
  }

  // VS mode: fire onGameEnd once when game ends
  useEffect(() => {
    if (gameState === "result" && isVS && !vsEndCalled.current) {
      vsEndCalled.current = true;
      const elapsed = Math.round((Date.now() - startTime.current) / 1000);
      onGameEnd?.({ score: correct, total, mode, answers, time: elapsed });
    }
  }, [gameState, isVS, correct, total, mode, answers, onGameEnd]);

  if (gameState === "result") {
    if (isVS) {
      // VS mode shows a waiting state while parent processes the result
      return (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center justify-center gap-5 min-h-[40vh]"
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
            className="w-12 h-12 rounded-full"
            style={{ border: "3px solid var(--border-subtle)", borderTopColor: "var(--accent-gold)" }}
          />
          <div className="font-heading font-bold text-2xl gradient-text">
            {correct}/{total}
          </div>
          <p className="text-sm" style={{ color: "var(--text-tertiary)" }}>
            Sonuçlar hazırlanıyor...
          </p>
        </motion.div>
      );
    }
    const elapsed = Math.round((Date.now() - startTime.current) / 1000);
    return (
      <ResultScreen
        correct={correct}
        total={total}
        answers={answers}
        mode={mode}
        onRestart={restartGame}
        elapsedTime={elapsed}
        onGameEnd={onGameEnd}
        difficulty={difficulty}
      />
    );
  }

  const modeLabel = isVS
    ? `VS — ${vsPlayerName ?? "Oyuncu"}`
    : mode === "daily"
    ? "Günlük Bulmaca"
    : "Serbest Oyun";

  return (
    <div className="flex flex-col gap-2 sm:gap-4 w-full container-base px-4" style={{ maxHeight: "calc(100dvh - 80px)" }}>
      {/* Top bar */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-sm font-medium transition-colors"
          style={{ color: "var(--text-tertiary)" }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 12H5" /><path d="M12 19l-7-7 7-7" />
          </svg>
          <span className="hidden sm:inline">{modeLabel}</span>
        </button>

        <div
          className="font-heading font-bold text-sm px-3 py-1 rounded-lg"
          style={{ background: "var(--bg-glass)", color: "var(--text-secondary)" }}
        >
          Soru {currentIndex + 1}/{total}
        </div>

        <div className="flex items-center gap-1.5">
          <span className="font-heading font-bold text-lg" style={{ color: "var(--color-success)" }}>
            {correct}
          </span>
          <span className="text-xs" style={{ color: "var(--text-tertiary)" }}>doğru</span>
        </div>
      </div>

      {/* Score dots */}
      <ScoreBar current={currentIndex + 1} total={total} correct={correct} answers={answers} />

      {/* Timer */}
      <Timer
        key={timerKey}
        duration={TIMER_DURATION}
        isRunning={gameState === "playing"}
        onTimeout={handleTimeout}
      />

      {/* Image */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentImage?.id}
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 1.01 }}
          transition={{ duration: 0.25 }}
          className="min-h-0 flex-1"
        >
          <ImageCard
            src={currentImage?.src ?? ""}
            revealed={gameState === "revealed"}
            isCorrect={lastCorrect}
            isAI={gameState === "revealed" ? currentImage?.isAI ?? null : null}
          />
        </motion.div>
      </AnimatePresence>

      {/* Explanation */}
      <AnimatePresence>
        {gameState === "revealed" && currentImage && (
          <motion.div
            initial={{ opacity: 0, y: 8, height: 0 }}
            animate={{ opacity: 1, y: 0, height: "auto" }}
            exit={{ opacity: 0, y: -8, height: 0 }}
            className="elevation-1 px-5 py-4 text-sm text-center leading-relaxed"
            style={{
              borderColor: lastCorrect
                ? "rgba(34, 197, 94, 0.2)"
                : "rgba(239, 68, 68, 0.2)",
              color: "var(--text-secondary)",
            }}
          >
            {currentImage.explanation}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Answer Buttons */}
      <div className="grid grid-cols-2 gap-3 shrink-0">
        <button
          onClick={() => handleAnswer(false)}
          disabled={gameState !== "playing"}
          className="btn-game btn-game-real py-3 sm:py-5 text-base sm:text-lg"
        >
          <span className="flex items-center justify-center gap-2.5">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
              <circle cx="12" cy="13" r="4" />
            </svg>
            Gerçek
          </span>
          <span className="text-xs font-normal mt-1 hidden sm:block" style={{ color: "var(--text-tertiary)" }}>
            ← veya 1
          </span>
        </button>
        <button
          onClick={() => handleAnswer(true)}
          disabled={gameState !== "playing"}
          className="btn-game btn-game-ai py-3 sm:py-5 text-base sm:text-lg"
        >
          <span className="flex items-center justify-center gap-2.5">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 9.9-1" />
            </svg>
            AI
          </span>
          <span className="text-xs font-normal mt-1 hidden sm:block" style={{ color: "var(--text-tertiary)" }}>
            → veya 2
          </span>
        </button>
      </div>
    </div>
  );
}
