"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import DifficultySelector from "./DifficultySelector";
import type { Difficulty } from "@/lib/difficulty";
import { getDifficultyConfig } from "@/lib/difficulty";
import { getSavedNickname, saveNickname } from "@/lib/storage";
import type { VSChallenge } from "@/lib/vs";

interface VSSetupProps {
  onBack: () => void;
  onStartNew: (nickname: string, difficulty: Difficulty) => void;
  onStartLocal: () => void;
  challenge?: VSChallenge | null;
  onAcceptChallenge?: (nickname: string) => void;
}

export default function VSSetup({ onBack, onStartNew, onStartLocal, challenge, onAcceptChallenge }: VSSetupProps) {
  const [nickname, setNickname] = useState(() => getSavedNickname());
  const [difficulty, setDifficulty] = useState<Difficulty>(challenge?.d ?? "medium");

  const handleStart = () => {
    const name = nickname.trim();
    if (!name) return;
    saveNickname(name);
    if (challenge && onAcceptChallenge) {
      onAcceptChallenge(name);
    } else {
      onStartNew(name, difficulty);
    }
  };

  const config = challenge ? getDifficultyConfig(challenge.d) : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center gap-6 text-center container-base px-4 py-10"
    >
      {/* Header */}
      <div>
        <div
          className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
          style={{ background: "linear-gradient(135deg, var(--accent-gold), #f59e0b)" }}
        >
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="14.5 17.5 3 6 3 3 6 3 17.5 14.5" />
            <line x1="13" y1="19" x2="19" y2="13" />
            <line x1="16" y1="16" x2="20" y2="20" />
            <line x1="19" y1="21" x2="21" y2="19" />
            <polyline points="14.5 6.5 18 3 21 3 21 6 17.5 9.5" />
            <line x1="5" y1="14" x2="9" y2="18" />
            <line x1="7" y1="17" x2="4" y2="20" />
            <line x1="3" y1="19" x2="5" y2="21" />
          </svg>
        </div>
        <h2 className="font-heading font-bold text-2xl" style={{ color: "var(--text-primary)" }}>
          {challenge ? "Düelloya Davet Edildin!" : "VS Düello"}
        </h2>
        {challenge && (
          <p className="text-sm mt-2" style={{ color: "var(--text-secondary)" }}>
            <strong style={{ color: "var(--accent-gold)" }}>{challenge.n}</strong>{" "}
            seni düelloya davet etti
          </p>
        )}
      </div>

      {/* Challenge info */}
      {challenge && config && (
        <div className="elevation-1 px-5 py-4 w-full max-w-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm" style={{ color: "var(--text-secondary)" }}>Zorluk</span>
            <span
              className="text-sm font-bold px-3 py-1 rounded-full"
              style={{ background: config.color, color: "#000" }}
            >
              {config.label}
            </span>
          </div>
          <div className="flex items-center justify-between mt-2">
            <span className="text-sm" style={{ color: "var(--text-secondary)" }}>Görsel sayısı</span>
            <span className="text-sm font-bold" style={{ color: "var(--text-primary)" }}>
              {challenge.t}
            </span>
          </div>
          <div className="text-xs mt-3 text-center" style={{ color: "var(--text-tertiary)" }}>
            Rakibinin skoru oyun sonunda gösterilecek
          </div>
        </div>
      )}

      {/* Difficulty selector (only for new challenges) */}
      {!challenge && (
        <div className="w-full max-w-sm">
          <div className="text-xs font-semibold mb-2" style={{ color: "var(--text-tertiary)" }}>
            Zorluk Seç
          </div>
          <DifficultySelector selected={difficulty} onChange={setDifficulty} />
        </div>
      )}

      {/* Nickname input */}
      <div className="w-full max-w-sm">
        <div className="text-xs font-semibold mb-2" style={{ color: "var(--text-tertiary)" }}>
          Takma Adın
        </div>
        <input
          type="text"
          value={nickname}
          onChange={(e) => setNickname(e.target.value.slice(0, 16))}
          onKeyDown={(e) => e.key === "Enter" && handleStart()}
          placeholder="İsmin..."
          maxLength={16}
          className="w-full px-4 py-3 rounded-xl text-sm font-medium outline-none transition-all text-center"
          style={{
            background: "var(--bg-elevated)",
            border: "1px solid var(--border-subtle)",
            color: "var(--text-primary)",
          }}
        />
      </div>

      {/* Action buttons */}
      <div className="flex flex-col gap-3 w-full max-w-sm">
        <button
          onClick={handleStart}
          disabled={!nickname.trim()}
          className="btn-primary px-8 py-4 text-lg w-full"
          style={{ opacity: nickname.trim() ? 1 : 0.4 }}
        >
          {challenge ? "Düelloya Başla" : "Düello Oluştur"}
        </button>

        {!challenge && (
          <button
            onClick={onStartLocal}
            className="btn-secondary px-6 py-3 text-sm w-full"
          >
            Aynı Cihazda 2 Kişi Oyna
          </button>
        )}

        <button
          onClick={onBack}
          className="text-sm font-medium py-2"
          style={{ color: "var(--text-tertiary)" }}
        >
          Geri Dön
        </button>
      </div>
    </motion.div>
  );
}
