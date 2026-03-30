"use client";

import { motion, AnimatePresence } from "framer-motion";
import { getStats } from "@/lib/storage";

interface StatsPanelProps {
  open: boolean;
  onClose: () => void;
}

export default function StatsPanel({ open, onClose }: StatsPanelProps) {
  const stats = getStats();
  const accuracy =
    stats.totalQuestions > 0
      ? Math.round((stats.totalCorrect / stats.totalQuestions) * 100)
      : 0;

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
              <h2 className="font-heading font-bold text-xl gradient-text">İstatistikler</h2>
              <button
                onClick={onClose}
                className="w-9 h-9 rounded-xl flex items-center justify-center transition-colors"
                style={{ background: "var(--bg-elevated)", color: "var(--text-tertiary)" }}
              >
                ✕
              </button>
            </div>

            {/* Main Stats */}
            <div className="grid grid-cols-2 gap-3">
              {[
                { value: stats.totalGamesPlayed, label: "Toplam Oyun", color: "var(--accent-teal)" },
                { value: `%${accuracy}`, label: "Başarı Oranı", color: "var(--accent-purple)" },
                { value: stats.personalBest, label: "En İyi Skor", color: "var(--accent-pink)" },
                { value: stats.totalCorrect, label: "Doğru Cevap", color: "var(--color-success)" },
              ].map((s) => (
                <div key={s.label} className="elevation-1 p-4 text-center">
                  <div className="text-2xl font-heading font-black" style={{ color: s.color }}>{s.value}</div>
                  <div className="text-xs mt-1" style={{ color: "var(--text-tertiary)" }}>{s.label}</div>
                </div>
              ))}
            </div>

            {/* Daily Stats */}
            <div>
              <h3 className="text-sm font-heading font-semibold mb-3" style={{ color: "var(--text-secondary)" }}>
                Günlük Meydan Okuma
              </h3>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { value: stats.daily.currentStreak, label: "Mevcut Seri", color: "var(--accent-gold)" },
                  { value: stats.daily.maxStreak, label: "En Uzun Seri", color: "var(--accent-purple)" },
                  { value: Object.keys(stats.daily.history).length, label: "Gün Oynandı", color: "var(--accent-teal)" },
                ].map((s) => (
                  <div key={s.label} className="elevation-1 p-3 text-center">
                    <div className="text-lg font-heading font-black" style={{ color: s.color }}>
                      {s.value}
                    </div>
                    <div className="text-[10px] mt-1 leading-tight" style={{ color: "var(--text-tertiary)" }}>
                      {s.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Free Play */}
            {stats.freePlay.gamesPlayed > 0 && (
              <div>
                <h3 className="text-sm font-heading font-semibold mb-3" style={{ color: "var(--text-secondary)" }}>
                  Serbest Oyun
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  <div className="elevation-1 p-3 text-center">
                    <div className="text-lg font-heading font-black" style={{ color: "var(--accent-teal)" }}>
                      {stats.freePlay.gamesPlayed}
                    </div>
                    <div className="text-[10px] mt-1" style={{ color: "var(--text-tertiary)" }}>Oyun Sayısı</div>
                  </div>
                  <div className="elevation-1 p-3 text-center">
                    <div className="text-lg font-heading font-black" style={{ color: "var(--accent-purple)" }}>
                      {stats.freePlay.bestScore}/10
                    </div>
                    <div className="text-[10px] mt-1" style={{ color: "var(--text-tertiary)" }}>En İyi Skor</div>
                  </div>
                </div>
              </div>
            )}

            {/* History */}
            {Object.keys(stats.daily.history).length > 0 && (
              <div>
                <h3 className="text-sm font-heading font-semibold mb-3" style={{ color: "var(--text-secondary)" }}>
                  Son Günler
                </h3>
                <div className="flex flex-col gap-2 max-h-36 overflow-y-auto">
                  {Object.entries(stats.daily.history)
                    .sort(([a], [b]) => b.localeCompare(a))
                    .slice(0, 7)
                    .map(([date, result]) => (
                      <div
                        key={date}
                        className="flex items-center justify-between px-3 py-2.5 rounded-xl"
                        style={{ background: "var(--bg-elevated)" }}
                      >
                        <span className="text-xs font-mono" style={{ color: "var(--text-tertiary)" }}>
                          {date}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="flex gap-0.5">
                            {result.answers.map((a, i) => (
                              <span key={i} className="w-1.5 h-3 rounded-sm inline-block" style={{ background: a ? "var(--color-success)" : "var(--color-danger)" }} />
                            ))}
                          </span>
                          <span className="text-xs font-bold" style={{ color: "var(--accent-teal)" }}>
                            {result.score}/{result.total}
                          </span>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
