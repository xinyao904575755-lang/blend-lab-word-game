// Scoring: every correct blend is worth 100 points, plus a time bonus for
// answering fast (up to 100) and a streak bonus for consecutive correct blends
// (10 per step of the streak, capped at 50). A revealed answer earns nothing.

export const BASE_POINTS = 100;
export const MAX_TIME_BONUS = 100;
export const STREAK_BONUS_PER_STEP = 10;
export const MAX_STREAK_BONUS = 50;

/**
 * Points for a correct guess with `secondsLeft` on the clock and a streak of
 * `streak` correct blends in a row (the streak counts this blend already).
 */
export function pointsForCorrectGuess(secondsLeft, secondsPerRound, streak) {
  const timeBonus = Math.round((secondsLeft / secondsPerRound) * MAX_TIME_BONUS);
  const streakBonus = Math.min(streak * STREAK_BONUS_PER_STEP, MAX_STREAK_BONUS);
  return BASE_POINTS + timeBonus + streakBonus;
}

/** Whole-percent accuracy from counts of correct and played rounds. */
export function accuracyPercent(correct, played) {
  if (played === 0) return 0;
  return Math.round((correct / played) * 100);
}

/** The one-line verdict shown on the end screen, by final score. */
export function verdictForScore(score) {
  if (score >= 2000) return 'Master Blender — the flask salutes you! 🧪';
  if (score >= 1500) return 'Head Word-Chemist — superb blending!';
  if (score >= 1000) return 'Skilled Blender — the lab is proud of you.';
  if (score >= 500) return 'Apprentice Blender — keep mixing!';
  return 'Lab Assistant — every chemist starts somewhere.';
}
