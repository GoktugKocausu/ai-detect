"use client";

import { motion } from "framer-motion";

interface ScoreBarProps {
  current: number;
  total: number;
  correct?: number;
  answers?: boolean[];
}

export default function ScoreBar({ current, total, answers = [] }: ScoreBarProps) {
  return (
    <div className="flex items-center gap-1.5">
      {Array.from({ length: total }, (_, i) => {
        const isCompleted = i < answers.length;
        const isCurrent = i === current - 1;
        const wasCorrect = isCompleted ? answers[i] : undefined;

        return (
          <motion.div
            key={i}
            className="flex-1 h-1.5 rounded-full transition-all duration-300"
            style={{
              background: isCompleted
                ? wasCorrect
                  ? "var(--color-success)"
                  : "var(--color-danger)"
                : isCurrent
                  ? "var(--accent-purple)"
                  : "var(--border-subtle)",
              boxShadow: isCurrent ? "0 0 8px var(--accent-purple)" : "none",
              opacity: isCompleted || isCurrent ? 1 : 0.4,
            }}
            animate={isCurrent ? { scaleY: [1, 1.6, 1] } : {}}
            transition={{ duration: 0.6, repeat: Infinity, ease: "easeInOut" }}
          />
        );
      })}
    </div>
  );
}
