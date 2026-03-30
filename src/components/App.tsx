"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Header from "./layout/Header";
import Footer from "./layout/Footer";
import HomeMenu from "./HomeMenu";
import Game from "./Game";
import SpeedGame from "./SpeedGame";
import StatsPanel from "./StatsPanel";
import Leaderboard from "./Leaderboard";
import AchievementPanel from "./AchievementPanel";
import AchievementToast from "./AchievementToast";
import VSSetup from "./VSSetup";
import VSLocalSetup from "./VSLocalSetup";
import VSResultScreen from "./VSResultScreen";
import { checkAndUnlock, type AchievementDef, type AchievementContext } from "@/lib/achievements";
import { getStats } from "@/lib/storage";
import { getSavedDifficulty, saveDifficulty, type Difficulty } from "@/lib/difficulty";
import { getDifficultyConfig } from "@/lib/difficulty";
import type { ImageCategory } from "@/data/images";
import {
  createVSSeed,
  getVSImages,
  encodeVSChallenge,
  decodeVSChallenge,
  generateVSShareURL,
  answersToString,
  stringToAnswers,
  type VSChallenge,
  type VSResult,
} from "@/lib/vs";
import type { ImageItem } from "@/data/images";

export type AppView =
  | "home"
  | "free-play"
  | "daily-play"
  | "speed-play"
  | "vs-setup"
  | "vs-local-setup"
  | "vs-play"
  | "vs-handoff"
  | "vs-result";

const pageVariants = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
};

export default function App() {
  const [view, setView] = useState<AppView>("home");
  const [showStats, setShowStats] = useState(false);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [showAchievements, setShowAchievements] = useState(false);
  const [achievementQueue, setAchievementQueue] = useState<AchievementDef[]>([]);
  const [difficulty, setDifficultyState] = useState<Difficulty>(() => getSavedDifficulty());
  const [category, setCategory] = useState<ImageCategory | "karisik">("karisik");

  // VS mode state
  const [vsChallenge, setVsChallenge] = useState<VSChallenge | null>(null);
  const [vsSeed, setVsSeed] = useState(0);
  const [vsDifficulty, setVsDifficulty] = useState<Difficulty>("medium");
  const [vsImages, setVsImages] = useState<ImageItem[]>([]);
  const [vsP1, setVsP1] = useState({ name: "", score: 0, total: 0, time: 0, answers: [] as boolean[] });
  const [vsP2, setVsP2] = useState({ name: "", score: 0, total: 0, time: 0, answers: [] as boolean[] });
  const [vsCurrentPlayer, setVsCurrentPlayer] = useState<1 | 2>(1);
  const [vsResult, setVsResult] = useState<VSResult | null>(null);
  const [vsShareUrl, setVsShareUrl] = useState("");
  const [vsIsLocal, setVsIsLocal] = useState(false);

  // Check URL for VS challenge on mount
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const vsParam = params.get("vs");
    if (vsParam) {
      const challenge = decodeVSChallenge(vsParam);
      if (challenge) {
        setVsChallenge(challenge);
        setView("vs-setup");
      }
      // Clean URL
      window.history.replaceState({}, "", window.location.pathname);
    }
  }, []);

  const setDifficulty = useCallback((d: Difficulty) => {
    setDifficultyState(d);
    saveDifficulty(d);
  }, []);

  const handleGameEnd = useCallback(
    (ctx: { score: number; total: number; mode: "daily" | "free" | "speed"; comboMax?: number }) => {
      const stats = getStats();
      const achCtx: AchievementContext = {
        stats,
        lastGameScore: ctx.score,
        lastGameTotal: ctx.total,
        lastGameMode: ctx.mode,
        speedCorrect: ctx.mode === "speed" ? ctx.score : undefined,
        comboMax: ctx.comboMax,
        hour: new Date().getHours(),
      };
      const newlyUnlocked = checkAndUnlock(achCtx);
      if (newlyUnlocked.length > 0) {
        setAchievementQueue((prev) => [...prev, ...newlyUnlocked]);
      }
    },
    []
  );

  const dismissAchievement = useCallback(() => {
    setAchievementQueue((prev) => prev.slice(1));
  }, []);

  // VS: Start new remote challenge
  const handleVSStartNew = useCallback((nickname: string, diff: Difficulty) => {
    const seed = createVSSeed();
    const imgs = getVSImages(seed, diff);
    setVsSeed(seed);
    setVsDifficulty(diff);
    setVsImages(imgs);
    setVsP1({ name: nickname, score: 0, total: imgs.length, time: 0, answers: [] });
    setVsCurrentPlayer(1);
    setVsIsLocal(false);
    setVsChallenge(null);
    setView("vs-play");
  }, []);

  // VS: Accept remote challenge (Player 2)
  const handleVSAcceptChallenge = useCallback((nickname: string) => {
    if (!vsChallenge) return;
    const imgs = getVSImages(vsChallenge.s, vsChallenge.d);
    setVsSeed(vsChallenge.s);
    setVsDifficulty(vsChallenge.d);
    setVsImages(imgs);
    setVsP1({
      name: vsChallenge.n,
      score: vsChallenge.sc,
      total: vsChallenge.t,
      time: vsChallenge.tm,
      answers: stringToAnswers(vsChallenge.a),
    });
    setVsP2({ name: nickname, score: 0, total: imgs.length, time: 0, answers: [] });
    setVsCurrentPlayer(2);
    setVsIsLocal(false);
    setView("vs-play");
  }, [vsChallenge]);

  // VS: Start local 2-player
  const handleVSStartLocal = useCallback((p1Name: string, p2Name: string, diff: Difficulty) => {
    const seed = createVSSeed();
    const imgs = getVSImages(seed, diff);
    setVsSeed(seed);
    setVsDifficulty(diff);
    setVsImages(imgs);
    setVsP1({ name: p1Name, score: 0, total: imgs.length, time: 0, answers: [] });
    setVsP2({ name: p2Name, score: 0, total: imgs.length, time: 0, answers: [] });
    setVsCurrentPlayer(1);
    setVsIsLocal(true);
    setVsChallenge(null);
    setView("vs-play");
  }, []);

  // VS: Game finished for current player
  const handleVSGameEnd = useCallback(
    (ctx: { score: number; total: number; mode: "daily" | "free"; answers?: boolean[]; time?: number }) => {
      const playerData = {
        score: ctx.score,
        total: ctx.total,
        time: ctx.time ?? 0,
        answers: ctx.answers ?? [],
      };

      if (vsCurrentPlayer === 1) {
        const updated = { ...vsP1, ...playerData };
        setVsP1(updated);

        if (vsIsLocal) {
          // Local: switch to player 2
          setVsCurrentPlayer(2);
          setView("vs-handoff");
        } else {
          // Remote: Player 1 done, generate share link
          const challenge: VSChallenge = {
            v: 1,
            s: vsSeed,
            d: vsDifficulty,
            n: updated.name,
            sc: updated.score,
            t: updated.total,
            tm: updated.time,
            a: answersToString(updated.answers),
          };
          const url = generateVSShareURL(challenge);
          setVsShareUrl(url);
          // Show result with share option (no P2 yet)
          setVsResult({
            player1: updated,
            player2: { name: "???", score: 0, total: 0, time: 0, answers: [] },
            difficulty: vsDifficulty,
          });
          setView("vs-result");
        }
      } else {
        // Player 2 done — show comparison
        const updatedP2 = { ...vsP2, ...playerData, name: vsP2.name };
        setVsP2(updatedP2);
        setVsResult({
          player1: vsP1,
          player2: updatedP2,
          difficulty: vsDifficulty,
        });
        setVsShareUrl("");
        setView("vs-result");
      }
    },
    [vsCurrentPlayer, vsP1, vsP2, vsSeed, vsDifficulty, vsIsLocal]
  );

  return (
    <>
      <Header
        onHome={() => { setView("home"); setVsChallenge(null); }}
        onStats={() => setShowStats(true)}
        onLeaderboard={() => setShowLeaderboard(true)}
        onAchievements={() => setShowAchievements(true)}
      />

      <main className="flex-1">
        <AnimatePresence mode="wait">
          {view === "home" && (
            <motion.div
              key="home"
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ duration: 0.3 }}
            >
              <HomeMenu
                onFreePlay={() => setView("free-play")}
                onDailyPlay={() => setView("daily-play")}
                onSpeedPlay={() => setView("speed-play")}
                onVSPlay={() => setView("vs-setup")}
                difficulty={difficulty}
                onDifficultyChange={setDifficulty}
                category={category}
                onCategoryChange={setCategory}
              />
            </motion.div>
          )}

          {(view === "free-play" || view === "daily-play") && (
            <motion.div
              key="game"
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ duration: 0.3 }}
              className="flex items-center justify-center py-6 sm:py-10"
            >
              <Game
                mode={view === "daily-play" ? "daily" : "free"}
                onBack={() => setView("home")}
                onGameEnd={handleGameEnd}
                difficulty={difficulty}
                category={category}
              />
            </motion.div>
          )}

          {view === "speed-play" && (
            <motion.div
              key="speed"
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ duration: 0.3 }}
              className="flex items-center justify-center py-6 sm:py-10"
            >
              <SpeedGame onBack={() => setView("home")} onGameEnd={handleGameEnd} difficulty={difficulty} category={category} />
            </motion.div>
          )}

          {view === "vs-setup" && (
            <motion.div
              key="vs-setup"
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ duration: 0.3 }}
            >
              <VSSetup
                onBack={() => { setView("home"); setVsChallenge(null); }}
                onStartNew={handleVSStartNew}
                onStartLocal={() => setView("vs-local-setup")}
                challenge={vsChallenge}
                onAcceptChallenge={handleVSAcceptChallenge}
              />
            </motion.div>
          )}

          {view === "vs-local-setup" && (
            <motion.div
              key="vs-local-setup"
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ duration: 0.3 }}
            >
              <VSLocalSetup
                onBack={() => setView("vs-setup")}
                onStart={handleVSStartLocal}
              />
            </motion.div>
          )}

          {view === "vs-play" && (
            <motion.div
              key={`vs-play-${vsCurrentPlayer}`}
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ duration: 0.3 }}
              className="flex items-center justify-center py-6 sm:py-10"
            >
              <Game
                mode="free"
                onBack={() => setView("home")}
                difficulty={vsDifficulty}
                preloadedImages={vsImages}
                onGameEnd={(ctx) => handleVSGameEnd(ctx)}
                isVS
                vsPlayerName={vsCurrentPlayer === 1 ? vsP1.name : vsP2.name}
              />
            </motion.div>
          )}

          {view === "vs-handoff" && (
            <motion.div
              key="vs-handoff"
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ duration: 0.3 }}
              className="flex items-center justify-center py-10"
            >
              <div className="text-center flex flex-col items-center gap-6 container-base px-4">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 300, damping: 15, delay: 0.2 }}
                  className="w-20 h-20 rounded-2xl flex items-center justify-center font-heading font-black text-3xl"
                  style={{ background: "var(--accent-purple)", color: "#000" }}
                >
                  {vsP2.name.charAt(0).toUpperCase()}
                </motion.div>
                <div>
                  <h2 className="font-heading font-bold text-xl" style={{ color: "var(--text-primary)" }}>
                    Telefonu {vsP2.name}&apos;a ver!
                  </h2>
                  <p className="text-sm mt-2" style={{ color: "var(--text-tertiary)" }}>
                    {vsP1.name} oynadı. Şimdi senin sıran!
                  </p>
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 }}
                    className="text-xs mt-3"
                    style={{ color: "var(--text-muted)" }}
                  >
                    Skorlar oyun sonunda karşılaştırılacak
                  </motion.p>
                </div>
                <motion.button
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  onClick={() => setView("vs-play")}
                  className="btn-primary px-10 py-4 text-lg"
                >
                  Başla
                </motion.button>
              </div>
            </motion.div>
          )}

          {view === "vs-result" && vsResult && (
            <motion.div
              key="vs-result"
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ duration: 0.3 }}
              className="flex items-center justify-center py-6 sm:py-10"
            >
              <VSResultScreen
                result={vsResult}
                onRematch={() => setView("vs-setup")}
                onHome={() => setView("home")}
                shareUrl={vsShareUrl || undefined}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {view === "home" && <Footer />}

      <StatsPanel open={showStats} onClose={() => setShowStats(false)} />
      <Leaderboard open={showLeaderboard} onClose={() => setShowLeaderboard(false)} />
      <AchievementPanel open={showAchievements} onClose={() => setShowAchievements(false)} />
      <AchievementToast achievements={achievementQueue} onDismiss={dismissAchievement} />
    </>
  );
}
