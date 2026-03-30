"use client";

import { motion, AnimatePresence } from "framer-motion";
import {
  ACHIEVEMENTS,
  getAchievementProgress,
  type AchievementDef,
} from "@/lib/achievements";
import { getAchievementState } from "@/lib/storage";

interface AchievementPanelProps {
  open: boolean;
  onClose: () => void;
}

const rarityColors: Record<string, string> = {
  common: "var(--text-secondary)",
  rare: "var(--accent-teal)",
  epic: "var(--accent-purple)",
  legendary: "var(--accent-gold)",
};

export default function AchievementPanel({ open, onClose }: AchievementPanelProps) {
  const state = getAchievementState();
  const unlockedIds = new Set(state.unlocked.map((u) => u.id));
  const unlockedCount = unlockedIds.size;
  const totalCount = ACHIEVEMENTS.length;

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50"
            style={{ background: "rgba(0,0,0,0.6)", backdropFilter: "blur(4px)" }}
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className="fixed inset-x-4 top-[10vh] bottom-[10vh] sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2 sm:w-full sm:max-w-md z-50 overflow-y-auto elevation-3 p-6 flex flex-col gap-5"
          >
            {/* Header */}
            <div className="flex items-center justify-between">
              <h2 className="font-heading font-bold text-lg gradient-text">
                Başarımlar
              </h2>
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-full flex items-center justify-center"
                style={{ background: "var(--bg-glass)", color: "var(--text-tertiary)" }}
              >
                ✕
              </button>
            </div>

            {/* Summary */}
            <div className="flex items-center gap-3">
              <div className="flex-1">
                <div className="text-sm font-bold" style={{ color: "var(--text-primary)" }}>
                  {unlockedCount}/{totalCount} açıldı
                </div>
                <div
                  className="h-2 rounded-full mt-1.5 overflow-hidden"
                  style={{ background: "var(--bg-elevated)" }}
                >
                  <motion.div
                    className="h-full rounded-full"
                    style={{
                      background: "linear-gradient(90deg, var(--accent-teal), var(--accent-purple))",
                    }}
                    initial={{ width: 0 }}
                    animate={{ width: `${(unlockedCount / totalCount) * 100}%` }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                  />
                </div>
              </div>
            </div>

            {/* Achievement Grid */}
            <div className="grid grid-cols-1 gap-3">
              {ACHIEVEMENTS.map((ach) => {
                const unlocked = unlockedIds.has(ach.id);
                return (
                  <AchievementCard key={ach.id} achievement={ach} unlocked={unlocked} />
                );
              })}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

function AchievementCard({
  achievement,
  unlocked,
}: {
  achievement: AchievementDef;
  unlocked: boolean;
}) {
  const { current, max } = getAchievementProgress(achievement);
  const hasProgress = achievement.maxProgress !== undefined;
  const color = rarityColors[achievement.rarity];

  return (
    <div
      className="flex items-center gap-3 px-4 py-3 rounded-xl transition-all"
      style={{
        background: unlocked ? "var(--bg-glass-strong)" : "var(--bg-glass)",
        border: `1px solid ${unlocked ? color : "var(--border-subtle)"}`,
        opacity: unlocked ? 1 : 0.45,
      }}
    >
      <div className="text-2xl w-9 text-center shrink-0">
        {unlocked ? achievement.icon : "🔒"}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span
            className="text-sm font-bold truncate"
            style={{ color: unlocked ? "var(--text-primary)" : "var(--text-tertiary)" }}
          >
            {achievement.title}
          </span>
          <span
            className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-full shrink-0"
            style={{
              background: unlocked ? color : "var(--bg-elevated)",
              color: unlocked ? "#000" : "var(--text-muted)",
            }}
          >
            {achievement.rarity === "common"
              ? "C"
              : achievement.rarity === "rare"
              ? "R"
              : achievement.rarity === "epic"
              ? "E"
              : "L"}
          </span>
        </div>
        <div className="text-xs mt-0.5" style={{ color: "var(--text-tertiary)" }}>
          {unlocked ? achievement.description : "???"}
        </div>
        {hasProgress && !unlocked && (
          <div className="mt-1.5 flex items-center gap-2">
            <div
              className="flex-1 h-1.5 rounded-full overflow-hidden"
              style={{ background: "var(--bg-elevated)" }}
            >
              <div
                className="h-full rounded-full transition-all"
                style={{
                  width: `${Math.min((current / max) * 100, 100)}%`,
                  background: color,
                }}
              />
            </div>
            <span className="text-[10px] font-mono shrink-0" style={{ color: "var(--text-muted)" }}>
              {current}/{max}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
