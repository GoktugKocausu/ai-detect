"use client";

import { motion } from "framer-motion";
import { getDailyNumber } from "@/lib/daily";
import { getStats, hasPlayedToday, getTodayResult } from "@/lib/storage";
import DifficultySelector from "./DifficultySelector";
import CategoryPicker from "./CategoryPicker";
import { getDifficultyConfig, type Difficulty } from "@/lib/difficulty";
import { images, type ImageCategory } from "@/data/images";

interface HomeMenuProps {
  onFreePlay: () => void;
  onDailyPlay: () => void;
  onSpeedPlay: () => void;
  onVSPlay?: () => void;
  difficulty?: Difficulty;
  onDifficultyChange?: (d: Difficulty) => void;
  category?: ImageCategory | "karisik";
  onCategoryChange?: (c: ImageCategory | "karisik") => void;
}

const stagger = {
  animate: { transition: { staggerChildren: 0.08 } },
};

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

// SVG icon components
function IconCalendar() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  );
}
function IconShuffle() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="16 3 21 3 21 8" /><line x1="4" y1="20" x2="21" y2="3" /><polyline points="21 16 21 21 16 21" /><line x1="15" y1="15" x2="21" y2="21" /><line x1="4" y1="4" x2="9" y2="9" />
    </svg>
  );
}
function IconZap() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
    </svg>
  );
}

function IconSwords() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="14.5 17.5 3 6 3 3 6 3 17.5 14.5" />
      <line x1="13" y1="19" x2="19" y2="13" />
      <line x1="16" y1="16" x2="20" y2="20" />
      <line x1="19" y1="21" x2="21" y2="19" />
      <polyline points="14.5 6.5 18 3 21 3 21 6 17.5 9.5" />
      <line x1="5" y1="14" x2="9" y2="18" />
      <line x1="7" y1="17" x2="4" y2="20" />
      <line x1="3" y1="19" x2="5" y2="21" />
    </svg>
  );
}

export default function HomeMenu({ onFreePlay, onDailyPlay, onSpeedPlay, onVSPlay, difficulty = "medium", onDifficultyChange, category = "karisik", onCategoryChange }: HomeMenuProps) {
  const stats = getStats();
  const played = hasPlayedToday();
  const todayResult = getTodayResult();
  const dailyNum = getDailyNumber();
  const diffConfig = getDifficultyConfig(difficulty);

  return (
    <motion.div variants={stagger} initial="initial" animate="animate">
      {/* ── HERO ── */}
      <section className="min-h-0 py-10 sm:py-16 flex items-center">
        <div className="container-wide w-full">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center">
            <motion.div variants={fadeUp} className="flex flex-col gap-6 text-center lg:text-left">
              <div>
                <h1
                  className="font-heading font-black gradient-text leading-[0.95] tracking-tight"
                  style={{ fontSize: "var(--fs-display)" }}
                >
                  AI mi
                  <br />
                  Gerçek mi?
                </h1>
                <p
                  className="mt-4 max-w-md mx-auto lg:mx-0 leading-relaxed"
                  style={{ color: "var(--text-secondary)", fontSize: "var(--fs-body)" }}
                >
                  Yapay zeka üretimi görselleri gerçek fotoğraflardan
                  ayırabilir misin? <strong style={{ color: "var(--text-primary)" }}>Gözlerini test et.</strong>
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 justify-center lg:justify-start">
                <button onClick={onDailyPlay} className="btn-primary px-8 py-4 text-base sm:text-lg">
                  {played ? "Sonucunu Gör" : "Günlük Bulmaca"}
                </button>
                <button onClick={onFreePlay} className="btn-secondary px-8 py-4 text-base sm:text-lg">
                  Hemen Oyna
                </button>
              </div>

              <div className="flex gap-8 justify-center lg:justify-start mt-2">
                {[
                  { value: `${images.length}+`, label: "görsel" },
                  { value: "4", label: "mod" },
                  { value: `${diffConfig.timerDuration}s`, label: "süre" },
                ].map((s) => (
                  <div key={s.label}>
                    <span className="font-heading font-black text-lg" style={{ color: "var(--accent-teal)" }}>
                      {s.value}
                    </span>
                    <span className="text-xs ml-1.5" style={{ color: "var(--text-tertiary)" }}>
                      {s.label}
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Visual showcase — mosaic grid */}
            <motion.div
              variants={fadeUp}
              className="relative hidden sm:block w-full"
            >
              <div className="grid grid-cols-3 gap-2.5 lg:gap-3">
                {/* Row 1: tall left, 2 stacked right */}
                <motion.div
                  className="row-span-2 image-frame relative overflow-hidden group cursor-pointer"
                  style={{ aspectRatio: "3/4" }}
                  animate={{ y: [0, -4, 0] }}
                  transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                  whileHover={{ scale: 1.02 }}
                >
                  <img src="/images/real/real_001.jpg" alt="" className="w-full h-full object-cover rounded-xl" />
                  <div className="absolute inset-0 rounded-xl bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                </motion.div>

                <motion.div
                  className="image-frame relative overflow-hidden group cursor-pointer"
                  style={{ aspectRatio: "1/1" }}
                  animate={{ y: [0, -5, 0] }}
                  transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut", delay: 0.4 }}
                  whileHover={{ scale: 1.02 }}
                >
                  <img src="/images/ai/ai_010.jpg" alt="" className="w-full h-full object-cover rounded-xl" />
                  <div className="absolute inset-0 rounded-xl bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                </motion.div>

                <motion.div
                  className="image-frame relative overflow-hidden group cursor-pointer"
                  style={{ aspectRatio: "1/1" }}
                  animate={{ y: [0, -6, 0] }}
                  transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut", delay: 0.8 }}
                  whileHover={{ scale: 1.02 }}
                >
                  <img src="/images/real/real_030.jpg" alt="" className="w-full h-full object-cover rounded-xl" />
                  <div className="absolute inset-0 rounded-xl bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                </motion.div>

                {/* Row 2 (cont): 2 images next to the tall one */}
                <motion.div
                  className="image-frame relative overflow-hidden group cursor-pointer"
                  style={{ aspectRatio: "1/1" }}
                  animate={{ y: [0, -4, 0] }}
                  transition={{ duration: 4.8, repeat: Infinity, ease: "easeInOut", delay: 1.2 }}
                  whileHover={{ scale: 1.02 }}
                >
                  <img src="/images/ai/ai_025.jpg" alt="" className="w-full h-full object-cover rounded-xl" />
                  <div className="absolute inset-0 rounded-xl bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                </motion.div>

                <motion.div
                  className="image-frame relative overflow-hidden group cursor-pointer"
                  style={{ aspectRatio: "1/1" }}
                  animate={{ y: [0, -5, 0] }}
                  transition={{ duration: 3.8, repeat: Infinity, ease: "easeInOut", delay: 0.6 }}
                  whileHover={{ scale: 1.02 }}
                >
                  <img src="/images/ai/ai_050.jpg" alt="" className="w-full h-full object-cover rounded-xl" />
                  <div className="absolute inset-0 rounded-xl bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                </motion.div>

                {/* Row 3: 3 landscape images */}
                <motion.div
                  className="image-frame relative overflow-hidden group cursor-pointer"
                  style={{ aspectRatio: "1/1" }}
                  animate={{ y: [0, -3, 0] }}
                  transition={{ duration: 4.3, repeat: Infinity, ease: "easeInOut", delay: 1.5 }}
                  whileHover={{ scale: 1.02 }}
                >
                  <img src="/images/real/real_010.jpg" alt="" className="w-full h-full object-cover rounded-xl" />
                  <div className="absolute inset-0 rounded-xl bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                </motion.div>

                <motion.div
                  className="image-frame relative overflow-hidden group cursor-pointer"
                  style={{ aspectRatio: "1/1" }}
                  animate={{ y: [0, -5, 0] }}
                  transition={{ duration: 4.6, repeat: Infinity, ease: "easeInOut", delay: 0.2 }}
                  whileHover={{ scale: 1.02 }}
                >
                  <img src="/images/ai/ai_030.jpg" alt="" className="w-full h-full object-cover rounded-xl" />
                  <div className="absolute inset-0 rounded-xl bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                </motion.div>

                <motion.div
                  className="image-frame relative overflow-hidden group cursor-pointer"
                  style={{ aspectRatio: "1/1" }}
                  animate={{ y: [0, -4, 0] }}
                  transition={{ duration: 5.2, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                  whileHover={{ scale: 1.02 }}
                >
                  <img src="/images/real/real_040.jpg" alt="" className="w-full h-full object-cover rounded-xl" />
                  <div className="absolute inset-0 rounded-xl bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                </motion.div>
              </div>

              {/* Overlay text */}
              <div className="absolute bottom-3 left-0 right-0 text-center">
                <span
                  className="inline-block px-4 py-1.5 rounded-full text-xs font-bold"
                  style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(8px)", border: "1px solid var(--border-subtle)", color: "var(--text-secondary)" }}
                >
                  Hangisi AI, hangisi gerçek?
                </span>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <div className="section-divider mx-auto" style={{ maxWidth: "80%" }} />

      {/* ── MODES ── */}
      <section style={{ paddingBlock: "var(--section-gap)" }}>
        <div className="container-wide">
          <motion.div variants={fadeUp} className="text-center mb-10">
            <h2 className="font-heading font-bold" style={{ fontSize: "var(--fs-h2)", color: "var(--text-primary)" }}>
              Bir Mod Seç
            </h2>
            <p className="mt-2" style={{ color: "var(--text-tertiary)", fontSize: "var(--fs-small)" }}>
              Her biri farklı bir deneyim sunuyor
            </p>
          </motion.div>

          {onDifficultyChange && (
            <motion.div variants={fadeUp} className="max-w-md mx-auto mb-6">
              <DifficultySelector selected={difficulty} onChange={onDifficultyChange} />
            </motion.div>
          )}

          {onCategoryChange && (
            <motion.div variants={fadeUp} className="max-w-2xl mx-auto mb-8">
              <CategoryPicker selected={category} onChange={onCategoryChange} />
            </motion.div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 max-w-3xl mx-auto">
            {/* Daily */}
            <motion.button variants={fadeUp} onClick={onDailyPlay} className="mode-card mode-card-daily p-6 text-left flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <div className="w-11 h-11 rounded-xl flex items-center justify-center" style={{ background: "rgba(167, 139, 250, 0.1)", color: "var(--accent-purple)" }}>
                  <IconCalendar />
                </div>
                <span
                  className="text-xs font-bold px-3 py-1.5 rounded-full"
                  style={{
                    background: played ? "rgba(34, 197, 94, 0.12)" : "rgba(167, 139, 250, 0.12)",
                    color: played ? "var(--color-success)" : "var(--accent-purple)",
                  }}
                >
                  {played ? "Tamamlandı" : "Yeni"}
                </span>
              </div>
              <div>
                <h3 className="font-heading font-bold text-lg" style={{ color: "var(--text-primary)" }}>
                  Günlük Meydan Okuma
                </h3>
                <p className="text-xs mt-1.5 leading-relaxed" style={{ color: "var(--text-tertiary)" }}>
                  Bulmaca #{dailyNum} &middot; Herkes aynı 10 görseli çözer
                </p>
              </div>
              {played && todayResult ? (
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold" style={{ color: "var(--accent-teal)" }}>
                    {todayResult.score}/{todayResult.total}
                  </span>
                  <div className="flex gap-0.5">
                    {todayResult.answers.map((a, i) => (
                      <div key={i} className="w-2 h-2 rounded-sm" style={{ background: a ? "var(--color-success)" : "var(--color-danger)" }} />
                    ))}
                  </div>
                </div>
              ) : stats.daily.currentStreak > 0 ? (
                <div className="text-xs font-semibold" style={{ color: "var(--accent-gold)" }}>
                  {stats.daily.currentStreak} gün seri
                </div>
              ) : null}
            </motion.button>

            {/* Free Play */}
            <motion.button variants={fadeUp} onClick={onFreePlay} className="mode-card mode-card-free p-6 text-left flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <div className="w-11 h-11 rounded-xl flex items-center justify-center" style={{ background: "rgba(45, 212, 191, 0.1)", color: "var(--accent-teal)" }}>
                  <IconShuffle />
                </div>
                <span className="text-xs font-bold px-3 py-1.5 rounded-full" style={{ background: "rgba(45, 212, 191, 0.12)", color: "var(--accent-teal)" }}>
                  Sınırsız
                </span>
              </div>
              <div>
                <h3 className="font-heading font-bold text-lg" style={{ color: "var(--text-primary)" }}>Serbest Oyna</h3>
                <p className="text-xs mt-1.5 leading-relaxed" style={{ color: "var(--text-tertiary)" }}>
                  Rastgele {diffConfig.roundSize} görsel &middot; İstediğin kadar tekrarla
                </p>
              </div>
              {stats.freePlay.gamesPlayed > 0 && (
                <div className="text-xs font-semibold" style={{ color: "var(--text-secondary)" }}>
                  {stats.freePlay.gamesPlayed} oyun &middot; En iyi: {stats.freePlay.bestScore}/{diffConfig.roundSize}
                </div>
              )}
            </motion.button>

            {/* Speed */}
            <motion.button variants={fadeUp} onClick={onSpeedPlay} className="mode-card mode-card-speed p-6 text-left flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <div className="w-11 h-11 rounded-xl flex items-center justify-center" style={{ background: "rgba(244, 114, 182, 0.1)", color: "var(--accent-pink)" }}>
                  <IconZap />
                </div>
                <span className="text-xs font-bold px-3 py-1.5 rounded-full" style={{ background: "rgba(244, 114, 182, 0.12)", color: "var(--accent-pink)" }}>
                  {diffConfig.speedDuration} Saniye
                </span>
              </div>
              <div>
                <h3 className="font-heading font-bold text-lg" style={{ color: "var(--text-primary)" }}>Hız Modu</h3>
                <p className="text-xs mt-1.5 leading-relaxed" style={{ color: "var(--text-tertiary)" }}>
                  Zamana karşı yarış &middot; Kombo sistemi ile puan katla
                </p>
              </div>
            </motion.button>

            {/* VS Mode */}
            {onVSPlay && (
              <motion.button variants={fadeUp} onClick={onVSPlay} className="mode-card mode-card-vs p-6 text-left flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <div className="w-11 h-11 rounded-xl flex items-center justify-center" style={{ background: "rgba(251, 191, 36, 0.1)", color: "var(--accent-gold)" }}>
                    <IconSwords />
                  </div>
                  <span className="text-xs font-bold px-3 py-1.5 rounded-full" style={{ background: "rgba(251, 191, 36, 0.12)", color: "var(--accent-gold)" }}>
                    Düello
                  </span>
                </div>
                <div>
                  <h3 className="font-heading font-bold text-lg" style={{ color: "var(--text-primary)" }}>VS Modu</h3>
                  <p className="text-xs mt-1.5 leading-relaxed" style={{ color: "var(--text-tertiary)" }}>
                    Arkadaşını düelloya davet et &middot; Aynı görseller, aynı kurallar
                  </p>
                </div>
              </motion.button>
            )}
          </div>
        </div>
      </section>

      {/* ── TIPS (compact) ── */}
      <section style={{ paddingBlock: "var(--section-gap)" }}>
        <div className="container-base">
          <motion.div variants={fadeUp} className="elevation-2 p-6 sm:p-8">
            <h3 className="font-heading font-bold text-center mb-5" style={{ fontSize: "var(--fs-h3)", color: "var(--text-primary)" }}>
              AI Görselleri Nasıl Anlaşılır?
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {[
                "Aşırı pürüzsüz cilt dokusu",
                "Garip el ve parmak yapıları",
                "Bulanık veya tutarsız arka plan",
                "Simetrik olmayan aksesuarlar",
                "Işık yansımalarında tutarsızlık",
                "Metinler okunaksız veya saçma",
              ].map((hint, i) => (
                <div
                  key={i}
                  className="flex items-center gap-3 px-4 py-2.5 rounded-xl"
                  style={{ background: "var(--bg-glass)" }}
                >
                  <div className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: "var(--accent-purple)" }} />
                  <span className="text-sm" style={{ color: "var(--text-secondary)" }}>{hint}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>
    </motion.div>
  );
}
