"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { getDailyNumber } from "@/lib/daily";
import {
  saveDailyResult,
  saveFreePlayResult,
  getShareText,
  addToLeaderboard,
  getSavedNickname,
  saveNickname,
  type GameStats,
} from "@/lib/storage";
import { playPerfect } from "@/lib/sounds";
import { fireConfetti, fireStars } from "@/lib/confetti";
import { getDifficultyConfig, type Difficulty } from "@/lib/difficulty";

interface ResultScreenProps {
  correct: number;
  total: number;
  answers: boolean[];
  mode: "free" | "daily";
  onRestart: () => void;
  alreadyPlayed?: boolean;
  elapsedTime?: number;
  onGameEnd?: (ctx: { score: number; total: number; mode: "daily" | "free" }) => void;
  difficulty?: Difficulty;
}

const RANKS = [
  { min: 100, title: "Baş Müfettiş", label: "S", gradient: "linear-gradient(135deg, #fbbf24, #f59e0b)" },
  { min: 80, title: "Kıdemli Ajan", label: "A", gradient: "linear-gradient(135deg, var(--accent-teal), #06b6d4)" },
  { min: 60, title: "Dedektif", label: "B", gradient: "linear-gradient(135deg, var(--accent-purple), #8b5cf6)" },
  { min: 40, title: "Aday Memur", label: "C", gradient: "linear-gradient(135deg, #60a5fa, #3b82f6)" },
  { min: 0, title: "Çaylak", label: "D", gradient: "linear-gradient(135deg, #9ca3af, #6b7280)" },
];

function getRank(pct: number) {
  return RANKS.find((r) => pct >= r.min) || RANKS[RANKS.length - 1];
}

function getCountdownToMidnight(): string {
  const now = new Date();
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(0, 0, 0, 0);
  const diff = tomorrow.getTime() - now.getTime();
  const h = Math.floor(diff / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  const s = Math.floor((diff % 60000) / 1000);
  return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
}

export default function ResultScreen({
  correct,
  total,
  answers,
  mode,
  onRestart,
  alreadyPlayed,
  elapsedTime = 0,
  onGameEnd,
  difficulty = "medium",
}: ResultScreenProps) {
  const pct = Math.round((correct / total) * 100);
  const rank = getRank(pct);
  const [displayCount, setDisplayCount] = useState(0);
  const [countdown, setCountdown] = useState(getCountdownToMidnight());
  const [copied, setCopied] = useState(false);
  const [stats, setStats] = useState<GameStats | null>(null);
  const [nickname, setNickname] = useState(() => getSavedNickname());
  const [submitted, setSubmitted] = useState(false);

  const dailyNum = getDailyNumber();

  useEffect(() => {
    if (alreadyPlayed) return;
    if (mode === "daily") {
      const s = saveDailyResult(correct, total, answers);
      setStats(s);
    } else {
      const s = saveFreePlayResult(correct, total);
      setStats(s);
    }
    if (pct === 100) { fireConfetti(); fireStars(); playPerfect(); }
    else if (pct >= 80) { fireConfetti(); }
    onGameEnd?.({ score: correct, total, mode });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (displayCount >= correct) return;
    const timer = setTimeout(() => setDisplayCount((c) => c + 1), 120);
    return () => clearTimeout(timer);
  }, [displayCount, correct]);

  useEffect(() => {
    if (mode !== "daily") return;
    const interval = setInterval(() => setCountdown(getCountdownToMidnight()), 1000);
    return () => clearInterval(interval);
  }, [mode]);

  const shareText =
    mode === "daily"
      ? getShareText(dailyNum, correct, total, answers)
      : `AI mi Gerçek mi? oyununda ${correct}/${total} doğru bildim! (${rank.title})`;

  const handleShare = async () => {
    const fullText = shareText + "\nSen de dene:";
    if (navigator.share) {
      await navigator.share({ title: "AI mi Gerçek mi?", text: fullText, url: window.location.href });
    } else {
      window.open(
        `https://twitter.com/intent/tweet?text=${encodeURIComponent(fullText + " " + window.location.href)}`,
        "_blank"
      );
    }
  };

  const handleWhatsApp = () => {
    const fullText = shareText + "\nSen de dene: " + window.location.href;
    window.open(`https://wa.me/?text=${encodeURIComponent(fullText)}`, "_blank");
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  const handleSubmitScore = () => {
    const name = nickname.trim();
    if (!name || submitted) return;
    saveNickname(name);
    addToLeaderboard({
      nickname: name,
      score: correct,
      total,
      time: elapsedTime,
      date: new Date().toISOString().slice(0, 10),
      difficulty,
    });
    setSubmitted(true);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-col items-center gap-8 text-center container-base px-4"
    >
      {/* Result Card */}
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 200, damping: 20, delay: 0.1 }}
        className="elevation-3 w-full max-w-sm p-8 flex flex-col items-center gap-5"
      >
        {/* Rank */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 300, damping: 15, delay: 0.3 }}
          className="w-20 h-20 rounded-2xl flex items-center justify-center font-heading font-black text-3xl"
          style={{ background: rank.gradient, color: "#000" }}
        >
          {rank.label}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="px-5 py-1.5 rounded-full text-sm font-bold"
          style={{ background: rank.gradient, color: "#000" }}
        >
          {rank.title}
        </motion.div>

        {/* Score */}
        <div>
          <div className="font-heading font-black" style={{ fontSize: "var(--fs-hero)" }}>
            <span className="gradient-text">{alreadyPlayed ? correct : displayCount}</span>
            <span style={{ color: "var(--text-tertiary)" }}>/{total}</span>
          </div>
          <p className="text-sm mt-1" style={{ color: "var(--text-secondary)" }}>
            %{pct} başarı oranı
            {elapsedTime > 0 && (
              <span style={{ color: "var(--text-tertiary)" }}> &middot; {elapsedTime}sn</span>
            )}
            {mode !== "daily" && (
              <span
                className="inline-block ml-2 px-2 py-0.5 rounded-full text-[10px] font-bold"
                style={{
                  background: getDifficultyConfig(difficulty).color,
                  color: "#000",
                }}
              >
                {getDifficultyConfig(difficulty).label}
              </span>
            )}
          </p>
        </div>

        {/* Progress ring */}
        <svg width="80" height="80" viewBox="0 0 80 80" className="-mt-2">
          <circle cx="40" cy="40" r="35" fill="none" stroke="var(--bg-elevated)" strokeWidth="6" />
          <motion.circle
            cx="40" cy="40" r="35"
            fill="none"
            strokeWidth="6"
            strokeLinecap="round"
            stroke="url(#ringGrad)"
            strokeDasharray={`${2 * Math.PI * 35}`}
            strokeDashoffset={`${2 * Math.PI * 35}`}
            animate={{ strokeDashoffset: `${2 * Math.PI * 35 * (1 - pct / 100)}` }}
            transition={{ delay: 0.6, duration: 1.2, ease: "easeOut" }}
            transform="rotate(-90 40 40)"
          />
          <defs>
            <linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="var(--accent-teal)" />
              <stop offset="100%" stopColor="var(--accent-purple)" />
            </linearGradient>
          </defs>
        </svg>
      </motion.div>

      {/* Answer Grid */}
      {answers.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="flex flex-col items-center gap-2"
        >
          {mode === "daily" && (
            <div className="text-xs font-semibold" style={{ color: "var(--text-tertiary)" }}>
              Bulmaca #{dailyNum}
            </div>
          )}
          <div className="flex gap-1.5">
            {answers.map((a, i) => (
              <motion.div
                key={i}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.8 + i * 0.06 }}
                className="w-5 h-5 rounded"
                style={{ background: a ? "var(--color-success)" : "var(--color-danger)" }}
              />
            ))}
          </div>
        </motion.div>
      )}

      {/* Leaderboard Entry */}
      {!alreadyPlayed && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9 }}
          className="w-full max-w-sm"
        >
          {submitted ? (
            <div
              className="elevation-1 px-5 py-4 text-sm font-semibold text-center"
              style={{ color: "var(--color-success)" }}
            >
              Skor tablosuna eklendi!
            </div>
          ) : (
            <div className="elevation-1 p-4 flex flex-col gap-3">
              <div className="text-xs font-semibold" style={{ color: "var(--text-tertiary)" }}>
                Skor Tablosuna Kayıt Ol
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value.slice(0, 16))}
                  onKeyDown={(e) => e.key === "Enter" && handleSubmitScore()}
                  placeholder="Takma adın..."
                  maxLength={16}
                  className="flex-1 px-4 py-2.5 rounded-xl text-sm font-medium outline-none transition-all"
                  style={{
                    background: "var(--bg-elevated)",
                    border: "1px solid var(--border-subtle)",
                    color: "var(--text-primary)",
                  }}
                />
                <button
                  onClick={handleSubmitScore}
                  disabled={!nickname.trim()}
                  className="btn-primary px-5 py-2.5 text-sm"
                  style={{ opacity: nickname.trim() ? 1 : 0.4 }}
                >
                  Kaydet
                </button>
              </div>
            </div>
          )}
        </motion.div>
      )}

      {/* Streak */}
      {mode === "daily" && stats && stats.daily.currentStreak > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1 }}
          className="flex gap-4"
        >
          <div className="elevation-1 px-5 py-3 text-center">
            <div className="text-lg font-heading font-black" style={{ color: "var(--accent-gold)" }}>
              {stats.daily.currentStreak}
            </div>
            <div className="text-[10px]" style={{ color: "var(--text-tertiary)" }}>Mevcut Seri</div>
          </div>
          <div className="elevation-1 px-5 py-3 text-center">
            <div className="text-lg font-heading font-black" style={{ color: "var(--accent-purple)" }}>
              {stats.daily.maxStreak}
            </div>
            <div className="text-[10px]" style={{ color: "var(--text-tertiary)" }}>En Uzun</div>
          </div>
        </motion.div>
      )}

      {/* Countdown */}
      {mode === "daily" && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.1 }}
          className="flex flex-col items-center gap-1"
        >
          <span className="text-xs" style={{ color: "var(--text-tertiary)" }}>Sonraki Bulmaca</span>
          <span className="text-xl font-mono font-bold" style={{ color: "var(--accent-teal)" }}>
            {countdown}
          </span>
        </motion.div>
      )}

      {/* Share */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.2 }}
        className="flex gap-3 flex-wrap justify-center"
      >
        <button onClick={handleCopy} className="btn-secondary flex items-center gap-2 px-5 py-3 text-sm">
          {copied ? "Kopyalandı" : "Kopyala"}
        </button>
        <button onClick={handleShare} className="btn-secondary flex items-center gap-2 px-5 py-3 text-sm">
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
          </svg>
          Paylaş
        </button>
        <button onClick={handleWhatsApp} className="btn-secondary flex items-center gap-2 px-5 py-3 text-sm" style={{ color: "#25D366" }}>
          WA
        </button>
      </motion.div>

      {/* CTA */}
      <motion.button
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.4 }}
        onClick={onRestart}
        className="btn-primary px-10 py-4 text-lg"
      >
        {mode === "daily" ? "Ana Menü" : "Tekrar Oyna"}
      </motion.button>
    </motion.div>
  );
}
