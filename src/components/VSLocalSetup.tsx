"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import DifficultySelector from "./DifficultySelector";
import type { Difficulty } from "@/lib/difficulty";
import { getSavedNickname, saveNickname } from "@/lib/storage";

interface VSLocalSetupProps {
  onBack: () => void;
  onStart: (p1Name: string, p2Name: string, difficulty: Difficulty) => void;
}

export default function VSLocalSetup({ onBack, onStart }: VSLocalSetupProps) {
  const [p1Name, setP1Name] = useState(() => getSavedNickname());
  const [p2Name, setP2Name] = useState("");
  const [difficulty, setDifficulty] = useState<Difficulty>("medium");

  const handleStart = () => {
    const n1 = p1Name.trim();
    const n2 = p2Name.trim();
    if (!n1 || !n2) return;
    if (n1.toLowerCase() === n2.toLowerCase()) return; // same name guard
    saveNickname(n1);
    onStart(n1, n2, difficulty);
  };

  const ready = p1Name.trim() && p2Name.trim() && p1Name.trim().toLowerCase() !== p2Name.trim().toLowerCase();

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center gap-6 text-center container-base px-4 py-10"
    >
      {/* Header icon */}
      <div>
        <div
          className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
          style={{ background: "linear-gradient(135deg, var(--accent-purple), var(--accent-teal))" }}
        >
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
            <circle cx="8.5" cy="7" r="4" />
            <path d="M20 8v6" /><path d="M23 11h-6" />
          </svg>
        </div>
        <h2 className="font-heading font-bold text-2xl" style={{ color: "var(--text-primary)" }}>
          Yerel Düello
        </h2>
        <p className="text-sm mt-2" style={{ color: "var(--text-secondary)" }}>
          Aynı cihazda sırayla oynayın, skorlarınızı karşılaştırın
        </p>
      </div>

      {/* Player names */}
      <div className="w-full max-w-sm flex flex-col gap-3">
        <div>
          <div className="text-xs font-semibold mb-1.5 flex items-center gap-1.5 justify-center">
            <div className="w-2 h-2 rounded-full" style={{ background: "var(--accent-teal)" }} />
            <span style={{ color: "var(--accent-teal)" }}>Oyuncu 1</span>
          </div>
          <input
            type="text"
            value={p1Name}
            onChange={(e) => setP1Name(e.target.value.slice(0, 16))}
            placeholder="İsim..."
            maxLength={16}
            className="w-full px-4 py-3 rounded-xl text-sm font-medium outline-none text-center"
            style={{
              background: "var(--bg-elevated)",
              border: "1px solid var(--border-subtle)",
              color: "var(--text-primary)",
            }}
          />
        </div>
        <div
          className="text-lg font-heading font-bold"
          style={{ color: "var(--accent-gold)" }}
        >
          VS
        </div>
        <div>
          <div className="text-xs font-semibold mb-1.5 flex items-center gap-1.5 justify-center">
            <div className="w-2 h-2 rounded-full" style={{ background: "var(--accent-purple)" }} />
            <span style={{ color: "var(--accent-purple)" }}>Oyuncu 2</span>
          </div>
          <input
            type="text"
            value={p2Name}
            onChange={(e) => setP2Name(e.target.value.slice(0, 16))}
            onKeyDown={(e) => e.key === "Enter" && handleStart()}
            placeholder="İsim..."
            maxLength={16}
            className="w-full px-4 py-3 rounded-xl text-sm font-medium outline-none text-center"
            style={{
              background: "var(--bg-elevated)",
              border: "1px solid var(--border-subtle)",
              color: "var(--text-primary)",
            }}
          />
        </div>
      </div>

      {/* Same name warning */}
      {p1Name.trim() && p2Name.trim() && p1Name.trim().toLowerCase() === p2Name.trim().toLowerCase() && (
        <p className="text-xs" style={{ color: "var(--color-danger)" }}>
          İki oyuncu aynı ismi kullanamaz
        </p>
      )}

      {/* Difficulty */}
      <div className="w-full max-w-sm">
        <div className="text-xs font-semibold mb-2" style={{ color: "var(--text-tertiary)" }}>
          Zorluk
        </div>
        <DifficultySelector selected={difficulty} onChange={setDifficulty} />
      </div>

      {/* Actions */}
      <div className="flex flex-col gap-3 w-full max-w-sm">
        <button
          onClick={handleStart}
          disabled={!ready}
          className="btn-primary px-8 py-4 text-lg w-full"
          style={{ opacity: ready ? 1 : 0.4 }}
        >
          Düelloya Başla
        </button>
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
