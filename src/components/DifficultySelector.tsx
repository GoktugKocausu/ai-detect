"use client";

import { motion } from "framer-motion";
import { DIFFICULTIES, type Difficulty } from "@/lib/difficulty";

interface DifficultySelectorProps {
  selected: Difficulty;
  onChange: (d: Difficulty) => void;
}

const keys: Difficulty[] = ["easy", "medium", "hard"];

export default function DifficultySelector({ selected, onChange }: DifficultySelectorProps) {
  return (
    <div className="flex gap-2">
      {keys.map((key) => {
        const config = DIFFICULTIES[key];
        const isSelected = selected === key;
        return (
          <button
            key={key}
            onClick={() => onChange(key)}
            className="relative flex-1 px-3 py-2.5 rounded-xl text-center transition-all"
            style={{
              background: isSelected ? config.color : "var(--bg-glass)",
              border: `1.5px solid ${isSelected ? config.color : "var(--border-subtle)"}`,
              color: isSelected ? "#000" : "var(--text-secondary)",
            }}
          >
            {isSelected && (
              <motion.div
                layoutId="difficulty-indicator"
                className="absolute inset-0 rounded-xl"
                style={{ background: config.color, opacity: 0.15 }}
                transition={{ type: "spring", stiffness: 400, damping: 30 }}
              />
            )}
            <div className="relative">
              <div className="text-sm font-bold">{config.label}</div>
              <div
                className="text-[10px] mt-0.5"
                style={{ color: isSelected ? "rgba(0,0,0,0.6)" : "var(--text-muted)" }}
              >
                {config.description}
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}
