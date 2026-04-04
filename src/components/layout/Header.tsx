"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { getStats } from "@/lib/storage";
import { isSoundEnabled, toggleSound } from "@/lib/sounds";

interface HeaderProps {
  onHome: () => void;
  onStats: () => void;
  onLeaderboard: () => void;
  onAchievements: () => void;
}

export default function Header({ onHome, onStats, onLeaderboard, onAchievements }: HeaderProps) {
  const stats = getStats();
  const [soundOn, setSoundOn] = useState(isSoundEnabled);
  const streak = stats.daily.currentStreak;

  return (
    <header className="site-header">
      <div className="container-wide flex items-center justify-between h-14 sm:h-16">
        <div className="flex items-center gap-2.5">
          <button onClick={onHome} className="flex items-center group">
            <span
              className="font-heading font-bold text-base sm:text-lg transition-colors"
              style={{
                background: "linear-gradient(135deg, var(--accent-teal), var(--accent-purple))",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}
            >
              AI mi Gerçek mi?
            </span>
          </button>
          <a
            href="https://www.instagram.com/avarit.ai"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] sm:text-xs transition-opacity hover:opacity-80"
            style={{
              background: "rgba(164, 123, 250, 0.1)",
              border: "1px solid rgba(164, 123, 250, 0.2)",
              color: "var(--accent-purple)",
            }}
          >
            <span>powered by</span>
            <span className="font-bold">avarit.ai</span>
          </a>
        </div>

        <div className="flex items-center gap-2">
          <AnimatePresence>
            {streak > 0 && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold"
                style={{
                  background: "rgba(251, 191, 36, 0.1)",
                  border: "1px solid rgba(251, 191, 36, 0.2)",
                  color: "var(--accent-gold)",
                }}
              >
                <span>{streak}</span>
                <span style={{ color: "var(--text-tertiary)" }}>seri</span>
              </motion.div>
            )}
          </AnimatePresence>

          <button
            onClick={onAchievements}
            className="w-9 h-9 rounded-xl flex items-center justify-center transition-colors"
            style={{
              background: "var(--bg-glass)",
              border: "1px solid var(--border-subtle)",
              color: "var(--text-secondary)",
            }}
            title="Başarımlar"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="8" r="6" /><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11" />
            </svg>
          </button>

          <button
            onClick={onLeaderboard}
            className="w-9 h-9 rounded-xl flex items-center justify-center transition-colors"
            style={{
              background: "var(--bg-glass)",
              border: "1px solid var(--border-subtle)",
              color: "var(--text-secondary)",
            }}
            title="Skor Tablosu"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" /><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
              <path d="M4 22h16" /><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
              <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
              <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
            </svg>
          </button>

          <button
            onClick={onStats}
            className="w-9 h-9 rounded-xl flex items-center justify-center transition-colors"
            style={{
              background: "var(--bg-glass)",
              border: "1px solid var(--border-subtle)",
              color: "var(--text-secondary)",
            }}
            title="İstatistikler"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 20V10" /><path d="M12 20V4" /><path d="M6 20v-6" />
            </svg>
          </button>

          <button
            onClick={() => setSoundOn(toggleSound())}
            className="w-9 h-9 rounded-xl flex items-center justify-center transition-colors"
            style={{
              background: "var(--bg-glass)",
              border: "1px solid var(--border-subtle)",
              color: soundOn ? "var(--accent-teal)" : "var(--text-tertiary)",
            }}
            title={soundOn ? "Sesi kapat" : "Sesi aç"}
          >
            {soundOn ? (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" /><path d="M19.07 4.93a10 10 0 0 1 0 14.14" /><path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
              </svg>
            ) : (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" /><line x1="23" y1="9" x2="17" y2="15" /><line x1="17" y1="9" x2="23" y2="15" />
              </svg>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
