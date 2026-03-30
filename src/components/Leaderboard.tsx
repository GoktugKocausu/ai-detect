"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { getLeaderboard, type LeaderboardEntry } from "@/lib/storage";
import { DIFFICULTIES, type Difficulty } from "@/lib/difficulty";

interface LeaderboardProps {
  open: boolean;
  onClose: () => void;
}

const MEDAL_COLORS = [
  { bg: "linear-gradient(135deg, #fbbf24, #f59e0b)", text: "#000" },
  { bg: "linear-gradient(135deg, #94a3b8, #cbd5e1)", text: "#000" },
  { bg: "linear-gradient(135deg, #d97706, #b45309)", text: "#000" },
];

type FilterKey = "all" | Difficulty;

const FILTERS: { key: FilterKey; label: string }[] = [
  { key: "all", label: "Tümü" },
  { key: "easy", label: "Kolay" },
  { key: "medium", label: "Orta" },
  { key: "hard", label: "Zor" },
];

export default function Leaderboard({ open, onClose }: LeaderboardProps) {
  const allEntries = getLeaderboard();
  const [filter, setFilter] = useState<FilterKey>("all");

  const entries =
    filter === "all"
      ? allEntries
      : allEntries.filter((e) => (e.difficulty ?? "medium") === filter);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40"
            style={{ background: "rgba(0, 0, 0, 0.7)", backdropFilter: "blur(6px)" }}
          />

          <motion.div
            initial={{ opacity: 0, y: 60, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className="fixed inset-x-4 top-[8%] z-50 mx-auto max-w-md elevation-3 p-6 flex flex-col gap-5 overflow-y-auto"
            style={{ maxHeight: "85vh" }}
          >
            {/* Header */}
            <div className="flex items-center justify-between">
              <h2 className="font-heading font-bold text-xl gradient-text">Skor Tablosu</h2>
              <button
                onClick={onClose}
                className="w-9 h-9 rounded-xl flex items-center justify-center transition-colors"
                style={{ background: "var(--bg-elevated)", color: "var(--text-tertiary)" }}
              >
                ✕
              </button>
            </div>

            {/* Filter tabs */}
            <div className="flex gap-1.5 p-1 rounded-xl" style={{ background: "var(--bg-elevated)" }}>
              {FILTERS.map((f) => (
                <button
                  key={f.key}
                  onClick={() => setFilter(f.key)}
                  className="flex-1 px-2 py-1.5 rounded-lg text-xs font-bold transition-all"
                  style={{
                    background: filter === f.key ? "var(--bg-glass-strong)" : "transparent",
                    color: filter === f.key ? "var(--text-primary)" : "var(--text-tertiary)",
                    border: filter === f.key ? "1px solid var(--border-subtle)" : "1px solid transparent",
                  }}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {entries.length === 0 ? (
              <div className="text-center py-12">
                <div
                  className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
                  style={{ background: "var(--bg-elevated)" }}
                >
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--text-tertiary)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" /><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
                    <path d="M4 22h16" /><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
                    <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
                    <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
                  </svg>
                </div>
                <p className="text-sm font-semibold" style={{ color: "var(--text-secondary)" }}>
                  Henüz skor yok
                </p>
                <p className="text-xs mt-1" style={{ color: "var(--text-tertiary)" }}>
                  Oyun bitince takma adınla tabloya girebilirsin
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                {entries.map((entry, i) => {
                  const diff = entry.difficulty ?? "medium";
                  const diffConfig = DIFFICULTIES[diff];
                  return (
                    <motion.div
                      key={`${entry.nickname}-${entry.date}-${i}`}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.03 }}
                      className="flex items-center gap-3 px-3 py-2.5 rounded-xl"
                      style={{
                        background: i < 3 ? "var(--bg-glass-strong)" : "var(--bg-elevated)",
                        border: i < 3 ? "1px solid var(--border-subtle)" : "none",
                      }}
                    >
                      {/* Rank */}
                      {i < 3 ? (
                        <div
                          className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-black shrink-0"
                          style={{ background: MEDAL_COLORS[i].bg, color: MEDAL_COLORS[i].text }}
                        >
                          {i + 1}
                        </div>
                      ) : (
                        <div
                          className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold shrink-0"
                          style={{ background: "var(--bg-card)", color: "var(--text-tertiary)" }}
                        >
                          {i + 1}
                        </div>
                      )}

                      {/* Name */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-sm font-bold truncate" style={{ color: "var(--text-primary)" }}>
                            {entry.nickname}
                          </span>
                          <span
                            className="text-[8px] font-bold px-1.5 py-0.5 rounded-full shrink-0"
                            style={{ background: diffConfig.color, color: "#000" }}
                          >
                            {diffConfig.label}
                          </span>
                        </div>
                        <div className="text-[10px]" style={{ color: "var(--text-tertiary)" }}>
                          {entry.date} &middot; {entry.time}sn
                        </div>
                      </div>

                      {/* Score */}
                      <div className="text-right shrink-0">
                        <div
                          className="text-sm font-heading font-black"
                          style={{ color: i < 3 ? "var(--accent-teal)" : "var(--text-secondary)" }}
                        >
                          {entry.score}/{entry.total}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
