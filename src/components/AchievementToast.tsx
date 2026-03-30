"use client";

import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { AchievementDef } from "@/lib/achievements";
import { playAchievement } from "@/lib/sounds";
import { fireAchievementConfetti } from "@/lib/confetti";

interface AchievementToastProps {
  achievements: AchievementDef[];
  onDismiss: () => void;
}

const rarityStyles: Record<string, { border: string; glow: string }> = {
  common: { border: "var(--border-medium)", glow: "none" },
  rare: { border: "var(--accent-teal)", glow: "0 0 20px rgba(45, 212, 191, 0.2)" },
  epic: { border: "var(--accent-purple)", glow: "0 0 20px rgba(167, 139, 250, 0.3)" },
  legendary: { border: "var(--accent-gold)", glow: "0 0 30px rgba(251, 191, 36, 0.4)" },
};

export default function AchievementToast({ achievements, onDismiss }: AchievementToastProps) {
  const current = achievements[0];

  useEffect(() => {
    if (!current) return;
    playAchievement();
    if (current.rarity === "epic" || current.rarity === "legendary") {
      fireAchievementConfetti();
    }
    const timer = setTimeout(onDismiss, 3500);
    return () => clearTimeout(timer);
  }, [current, onDismiss]);

  const style = current ? rarityStyles[current.rarity] : rarityStyles.common;

  return (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[60] pointer-events-none">
      <AnimatePresence mode="wait">
        {current && (
          <motion.div
            key={current.id}
            initial={{ opacity: 0, y: -40, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className="pointer-events-auto px-5 py-4 rounded-2xl flex items-center gap-4 min-w-[280px]"
            style={{
              background: "rgba(10, 10, 10, 0.9)",
              backdropFilter: "blur(20px)",
              border: `1.5px solid ${style.border}`,
              boxShadow: style.glow,
            }}
          >
            <div className="text-3xl">{current.icon}</div>
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider" style={{ color: style.border }}>
                Başarım Açıldı!
              </div>
              <div className="text-sm font-bold" style={{ color: "var(--text-primary)" }}>
                {current.title}
              </div>
              <div className="text-xs" style={{ color: "var(--text-tertiary)" }}>
                {current.description}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
