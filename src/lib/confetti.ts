import confetti from 'canvas-confetti';

const STATIONERY_COLORS = [
  '#E8B4B8', // Blush Rose
  '#C87A82', // Deep Muted Rose
  '#FAF6F0', // Warm Cream
  '#E6C78E', // Warm Honey Gold
  '#A3B899', // Soft Sage Green
];

/**
 * Fires a graceful, warm-toned confetti burst when an application is explicitly submitted.
 * Respects prefers-reduced-motion.
 */
export function triggerSubmissionConfetti(): void {
  if (typeof window === 'undefined') return;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
    return;
  }

  confetti({
    particleCount: 55,
    spread: 68,
    startVelocity: 32,
    gravity: 0.85,
    ticks: 210,
    origin: {x: 0.5, y: 0.62},
    colors: STATIONERY_COLORS,
    scalar: 0.95,
    zIndex: 100,
  });

  window.setTimeout(() => {
    confetti({
      particleCount: 28,
      angle: 60,
      spread: 52,
      startVelocity: 26,
      gravity: 0.9,
      origin: {x: 0.25, y: 0.65},
      colors: STATIONERY_COLORS,
      scalar: 0.88,
      zIndex: 100,
    });
    confetti({
      particleCount: 28,
      angle: 120,
      spread: 52,
      startVelocity: 26,
      gravity: 0.9,
      origin: {x: 0.75, y: 0.65},
      colors: STATIONERY_COLORS,
      scalar: 0.88,
      zIndex: 100,
    });
  }, 160);
}
