"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import type { VSResult } from "@/lib/vs";
import { getDifficultyConfig } from "@/lib/difficulty";
import { fireConfetti, fireStars } from "@/lib/confetti";

interface VSResultScreenProps {
  result: VSResult;
  onRematch: () => void;
  onHome: () => void;
  shareUrl?: string;
}

export default function VSResultScreen({ result, onRematch, onHome, shareUrl }: VSResultScreenProps) {
  const { player1, player2, difficulty } = result;
  const config = getDifficultyConfig(difficulty);
  const [copied, setCopied] = useState(false);

  // P2 hasn't played yet — this is P1's share screen
  const isWaitingForP2 = player2.name === "???" || player2.total === 0;

  const p1Won = !isWaitingForP2 && player1.score > player2.score;
  const p2Won = !isWaitingForP2 && player2.score > player1.score;
  const tie = !isWaitingForP2 && player1.score === player2.score;

  // Tie-breaker: if scores equal, faster player wins
  const tieByTime = tie && player1.time > 0 && player2.time > 0 && player1.time !== player2.time;
  const tieWinner = tieByTime
    ? player1.time < player2.time ? player1 : player2
    : null;

  const winner = isWaitingForP2
    ? null
    : tie
      ? tieWinner
      : p1Won ? player1 : player2;

  const perfectTie = tie && !tieWinner;

  useEffect(() => {
    if (isWaitingForP2) return;
    if (winner) fireConfetti();
    if (perfectTie) fireStars();
  }, [winner, perfectTie, isWaitingForP2]);

  const handleCopyLink = async () => {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  const handleWhatsApp = () => {
    if (!shareUrl) return;
    const text = `${player1.name} seni düelloya davet etti! ${config.label} modda ${player1.score}/${player1.total} yaptı. Geçebilir misin? ${shareUrl}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank");
  };

  const handleNativeShare = async () => {
    if (!shareUrl) return;
    if (navigator.share) {
      await navigator.share({ title: "AI mi Gerçek mi? Düello", url: shareUrl });
    } else {
      handleCopyLink();
    }
  };

  // ── P1 waiting for P2 (share screen) ──
  if (isWaitingForP2) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex flex-col items-center gap-6 text-center container-base px-4 py-6"
      >
        {/* Score showcase */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 300, damping: 15 }}
        >
          <div
            className="w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-3"
            style={{ background: "linear-gradient(135deg, var(--accent-gold), #f59e0b)" }}
          >
            <span className="font-heading font-black text-2xl" style={{ color: "#000" }}>
              {player1.name.charAt(0).toUpperCase()}
            </span>
          </div>
          <h2 className="font-heading font-bold text-xl" style={{ color: "var(--text-primary)" }}>
            Düello Oluşturuldu!
          </h2>
          <div className="mt-2 flex items-center justify-center gap-3">
            <span className="font-heading font-black text-3xl gradient-text">
              {player1.score}/{player1.total}
            </span>
            {player1.time > 0 && (
              <span className="text-sm" style={{ color: "var(--text-tertiary)" }}>
                {player1.time}sn
              </span>
            )}
          </div>
          <span
            className="inline-block mt-2 px-3 py-1 rounded-full text-xs font-bold"
            style={{ background: config.color, color: "#000" }}
          >
            {config.label}
          </span>
        </motion.div>

        {/* Share section */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="elevation-2 p-5 w-full max-w-sm"
        >
          <p className="text-sm font-semibold mb-1" style={{ color: "var(--text-primary)" }}>
            Rakibine linki gönder
          </p>
          <p className="text-xs mb-4" style={{ color: "var(--text-tertiary)" }}>
            Aynı görselleri çözsün, skorlarınızı karşılaştırın!
          </p>

          {shareUrl && (
            <div className="flex flex-col gap-2">
              <button onClick={handleCopyLink} className="btn-primary px-6 py-3 text-sm w-full">
                {copied ? "Kopyalandı!" : "Linki Kopyala"}
              </button>
              <button
                onClick={handleWhatsApp}
                className="btn-secondary px-6 py-3 text-sm w-full flex items-center justify-center gap-2"
                style={{ color: "#25D366" }}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                </svg>
                WhatsApp ile Gönder
              </button>
              <button onClick={handleNativeShare} className="btn-secondary px-6 py-3 text-sm w-full">
                Paylaş
              </button>
            </div>
          )}
        </motion.div>

        <div className="flex gap-3">
          <button onClick={onRematch} className="btn-secondary px-6 py-3 text-sm">
            Yeni Düello
          </button>
          <button onClick={onHome} className="btn-secondary px-6 py-3 text-sm">
            Ana Menü
          </button>
        </div>
      </motion.div>
    );
  }

  // ── Both players done — comparison screen ──
  const players = [
    { player: player1, isWinner: winner === player1, color: "var(--accent-teal)" },
    { player: player2, isWinner: winner === player2, color: "var(--accent-purple)" },
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-col items-center gap-6 text-center container-base px-4 py-6"
    >
      {/* Title */}
      <div>
        <h2 className="font-heading font-bold text-xl" style={{ color: "var(--text-primary)" }}>
          {perfectTie ? "Tam Berabere!" : tieByTime ? "Süre Farkıyla!" : "Kazanan!"}
        </h2>
        {winner && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 300, damping: 15, delay: 0.2 }}
            className="text-2xl font-heading font-black mt-2 gradient-text"
          >
            {winner.name}
          </motion.div>
        )}
        {tieByTime && (
          <p className="text-xs mt-1" style={{ color: "var(--text-tertiary)" }}>
            Aynı skor, ama {winner?.name} daha hızlıydı!
          </p>
        )}
        <span
          className="inline-block mt-2 px-3 py-1 rounded-full text-xs font-bold"
          style={{ background: config.color, color: "#000" }}
        >
          {config.label}
        </span>
      </div>

      {/* Player comparison */}
      <div className="flex gap-4 w-full max-w-sm">
        {players.map(({ player, isWinner, color }) => (
          <motion.div
            key={player.name}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex-1 elevation-2 p-4 flex flex-col items-center gap-3"
            style={{
              border: isWinner ? `2px solid ${color}` : "1px solid var(--border-subtle)",
              boxShadow: isWinner ? `0 0 20px ${color}33` : "none",
            }}
          >
            <div
              className="w-12 h-12 rounded-full flex items-center justify-center font-heading font-black text-lg"
              style={{ background: color, color: "#000" }}
            >
              {player.name.charAt(0).toUpperCase()}
            </div>
            <div className="text-sm font-bold truncate w-full" style={{ color: "var(--text-primary)" }}>
              {player.name}
            </div>
            <div className="font-heading font-black text-2xl" style={{ color: isWinner ? color : "var(--text-secondary)" }}>
              {player.score}/{player.total}
            </div>
            {player.time > 0 && (
              <div className="text-xs" style={{ color: "var(--text-tertiary)" }}>
                {player.time}sn
              </div>
            )}
            {isWinner && (
              <span className="text-xs font-bold px-2 py-0.5 rounded-full" style={{ background: color, color: "#000" }}>
                {tieByTime ? "Daha Hızlı!" : "Kazandı!"}
              </span>
            )}
          </motion.div>
        ))}
      </div>

      {/* Score difference */}
      {!perfectTie && Math.abs(player1.score - player2.score) > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-xs font-semibold px-4 py-2 rounded-full"
          style={{ background: "var(--bg-glass)", color: "var(--text-secondary)" }}
        >
          {Math.abs(player1.score - player2.score)} soru farkla kazandı
        </motion.div>
      )}

      {/* Answer comparison grid */}
      {player1.answers.length > 0 && player2.answers.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="w-full max-w-sm"
        >
          <div className="text-xs font-semibold mb-3" style={{ color: "var(--text-tertiary)" }}>
            Cevap Karşılaştırması
          </div>
          <div className="flex items-center justify-center gap-8 mb-2">
            <span className="text-[10px] font-bold" style={{ color: "var(--accent-teal)" }}>
              {player1.name}
            </span>
            <span className="text-[10px]" style={{ color: "var(--text-muted)" }}>Soru</span>
            <span className="text-[10px] font-bold" style={{ color: "var(--accent-purple)" }}>
              {player2.name}
            </span>
          </div>
          <div className="flex flex-col gap-1">
            {player1.answers.map((a1, i) => {
              const a2 = player2.answers[i] ?? false;
              return (
                <div key={i} className="flex items-center gap-2 justify-center">
                  <div
                    className="w-6 h-3 rounded-sm"
                    style={{ background: a1 ? "var(--color-success)" : "var(--color-danger)" }}
                  />
                  <span className="text-[10px] w-4 text-center" style={{ color: "var(--text-muted)" }}>
                    {i + 1}
                  </span>
                  <div
                    className="w-6 h-3 rounded-sm"
                    style={{ background: a2 ? "var(--color-success)" : "var(--color-danger)" }}
                  />
                </div>
              );
            })}
          </div>
        </motion.div>
      )}

      {/* Actions */}
      <div className="flex gap-3">
        <button onClick={onRematch} className="btn-primary px-8 py-4 text-lg">
          Tekrar Düello
        </button>
        <button onClick={onHome} className="btn-secondary px-6 py-4 text-lg">
          Ana Menü
        </button>
      </div>
    </motion.div>
  );
}
