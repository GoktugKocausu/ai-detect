import confetti from "canvas-confetti";

export function fireConfetti() {
  // Side cannons
  const end = Date.now() + 800;
  const colors = ["#2dd4bf", "#a78bfa", "#f472b6", "#fbbf24"];

  (function frame() {
    confetti({
      particleCount: 3,
      angle: 60,
      spread: 55,
      origin: { x: 0, y: 0.7 },
      colors,
    });
    confetti({
      particleCount: 3,
      angle: 120,
      spread: 55,
      origin: { x: 1, y: 0.7 },
      colors,
    });
    if (Date.now() < end) requestAnimationFrame(frame);
  })();
}

export function fireStars() {
  confetti({
    particleCount: 60,
    spread: 100,
    origin: { y: 0.6 },
    shapes: ["star"],
    colors: ["#fbbf24", "#f59e0b", "#eab308"],
    scalar: 1.2,
  });
}

export function fireAchievementConfetti() {
  confetti({
    particleCount: 40,
    spread: 70,
    origin: { x: 0.5, y: 0.3 },
    colors: ["#a78bfa", "#fbbf24", "#2dd4bf"],
    scalar: 0.9,
  });
}
