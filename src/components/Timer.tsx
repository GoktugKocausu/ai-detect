"use client";

import { useEffect, useState } from "react";

interface TimerProps {
  duration: number;
  isRunning: boolean;
  onTimeout: () => void;
}

export default function Timer({ duration, isRunning, onTimeout }: TimerProps) {
  const [timeLeft, setTimeLeft] = useState(duration);

  useEffect(() => { setTimeLeft(duration); }, [duration]);

  useEffect(() => {
    if (!isRunning) return;
    if (timeLeft <= 0) { onTimeout(); return; }
    const timer = setTimeout(() => setTimeLeft((t) => t - 0.05), 50);
    return () => clearTimeout(timer);
  }, [isRunning, timeLeft, onTimeout]);

  const pct = (timeLeft / duration) * 100;
  const isLow = timeLeft < 3;

  return (
    <div className="flex items-center gap-3">
      <div className="flex-1 h-2.5 rounded-full overflow-hidden" style={{ background: "var(--bg-elevated)" }}>
        <div
          className="h-full timer-bar"
          style={{
            width: `${pct}%`,
            transitionDuration: "50ms",
            background:
              pct > 50
                ? "linear-gradient(90deg, var(--accent-teal), #06b6d4)"
                : pct > 25
                  ? "linear-gradient(90deg, #eab308, #f59e0b)"
                  : "linear-gradient(90deg, #ef4444, #dc2626)",
          }}
        />
      </div>
      <span
        className="font-mono font-bold text-sm w-10 text-right tabular-nums"
        style={{
          color: isLow ? "var(--color-danger)" : "var(--text-secondary)",
          animation: isLow ? "pulseGlow 0.5s ease-in-out infinite" : "none",
        }}
      >
        {Math.max(0, timeLeft).toFixed(1)}
      </span>
    </div>
  );
}
