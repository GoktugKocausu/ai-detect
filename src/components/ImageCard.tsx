"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface ImageCardProps {
  src: string;
  revealed: boolean;
  isCorrect: boolean | null;
  isAI: boolean | null;
}

type Orientation = "portrait" | "landscape" | "square";

export default function ImageCard({ src, revealed, isCorrect, isAI }: ImageCardProps) {
  const [imgError, setImgError] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [orientation, setOrientation] = useState<Orientation>("portrait");

  const handleLoad = useCallback((e: React.SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget;
    const ratio = img.naturalWidth / img.naturalHeight;
    if (ratio > 1.15) setOrientation("landscape");
    else if (ratio < 0.85) setOrientation("portrait");
    else setOrientation("square");
    setLoaded(true);
  }, []);

  const aspectRatio =
    orientation === "landscape" ? "4/3" :
    orientation === "square" ? "1/1" :
    "3/4";

  return (
    <motion.div
      className={`image-frame relative w-full mx-auto ${
        revealed ? (isCorrect ? "animate-correct" : "animate-wrong") : ""
      }`}
      style={{
        border: revealed
          ? isCorrect
            ? "2px solid var(--color-success)"
            : "2px solid var(--color-danger)"
          : "1px solid var(--border-medium)",
        aspectRatio,
        maxHeight: "clamp(280px, 50vh, 520px)",
      }}
      layout
    >
      {/* Loading skeleton */}
      {!loaded && !imgError && (
        <div
          className="absolute inset-0 rounded-xl"
          style={{
            background: "linear-gradient(110deg, var(--bg-card) 30%, var(--bg-elevated) 50%, var(--bg-card) 70%)",
            backgroundSize: "200% 100%",
            animation: "shimmer 1.5s ease-in-out infinite",
          }}
        />
      )}

      {imgError ? (
        <div
          className="w-full h-full flex items-center justify-center rounded-xl"
          style={{ background: "var(--bg-card)" }}
        >
          <span style={{ color: "var(--text-tertiary)" }} className="text-sm">
            Görsel yüklenemedi
          </span>
        </div>
      ) : (
        <img
          src={src}
          alt="AI mi gerçek mi?"
          className="w-full h-full object-cover transition-opacity duration-500"
          style={{ opacity: loaded ? 1 : 0 }}
          onLoad={handleLoad}
          onError={() => setImgError(true)}
          draggable={false}
        />
      )}

      {/* Pulsing border while playing */}
      {!revealed && loaded && (
        <div
          className="absolute inset-0 rounded-xl pointer-events-none"
          style={{
            boxShadow: "0 0 0 2px rgba(167, 139, 250, 0.15)",
            animation: "pulseGlow 2s ease-in-out infinite",
          }}
        />
      )}

      {/* Reveal overlay */}
      <AnimatePresence>
        {revealed && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 flex items-end justify-center p-4"
            style={{
              background: isCorrect
                ? "linear-gradient(to top, rgba(34, 197, 94, 0.25), transparent 60%)"
                : "linear-gradient(to top, rgba(239, 68, 68, 0.25), transparent 60%)",
            }}
          >
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ type: "spring", stiffness: 400, damping: 20, delay: 0.1 }}
              className="flex items-center gap-3 px-5 py-3 rounded-2xl"
              style={{
                background: "rgba(0, 0, 0, 0.75)",
                backdropFilter: "blur(12px)",
                border: `1px solid ${isCorrect ? "rgba(34, 197, 94, 0.3)" : "rgba(239, 68, 68, 0.3)"}`,
              }}
            >
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center text-xl font-black"
                style={{
                  background: isCorrect
                    ? "rgba(34, 197, 94, 0.2)"
                    : "rgba(239, 68, 68, 0.2)",
                  color: isCorrect ? "var(--color-success)" : "var(--color-danger)",
                }}
              >
                {isCorrect ? "\u2713" : "\u2717"}
              </div>
              <div>
                <div className="text-xs font-bold" style={{ color: isCorrect ? "var(--color-success)" : "var(--color-danger)" }}>
                  {isCorrect ? "Doğru!" : "Yanlış!"}
                </div>
                <div
                  className="text-sm font-bold"
                  style={{ color: isAI ? "var(--accent-purple)" : "var(--accent-teal)" }}
                >
                  {isAI ? "AI Üretimi" : "Gerçek Fotoğraf"}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
