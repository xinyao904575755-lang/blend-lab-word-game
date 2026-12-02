// The game state machine: one object holds everything the screens show, and
// these functions are the only way it changes — start a game, guess a blend,
// run the clock out, move to the next round. Rendering never mutates state.

import {
  GUESSES_PER_ROUND,
  ROUNDS_PER_GAME,
  SECONDS_PER_ROUND,
  createBlendDeck,
  isCorrectGuess,
} from './blends.js';
import { accuracyPercent, pointsForCorrectGuess } from './scoring.js';

export const SCREEN_START = 'start';
export const SCREEN_PLAY = 'play';
export const SCREEN_END = 'end';

/** A fresh state: on the start screen, no game in progress. */
export function createGameState(random) {
  return {
    random,
    screen: SCREEN_START,
    deck: [],
    roundIndex: 0,
    score: 0,
    streak: 0,
    bestStreak: 0,
    correctCount: 0,
    secondsLeft: SECONDS_PER_ROUND,
    guessesLeft: GUESSES_PER_ROUND,
    /** 'answering' | 'feedback' — feedback locks the input until Next. */
    phase: 'answering',
    /** The last feedback to show: { kind, headline, detail, points } or null. */
    feedback: null,
    /** Rounds already finished: 'correct' | 'missed', one per round played. */
    roundResults: [],
    /** Blends answered correctly, in the order they were solved. */
    solvedBlends: [],
    /** The last guess the player typed, kept in the box after feedback. */
    lastGuess: '',
    bestScore: 0,
  };
}

/** The blend of the current round, or null when no game is running. */
export function currentBlend(state) {
  return state.deck[state.roundIndex] ?? null;
}

/** Deal a fresh shuffled deck and open round one. */
export function startGame(state) {
  state.deck = createBlendDeck(state.random);
  state.roundIndex = 0;
  state.score = 0;
  state.streak = 0;
  state.bestStreak = 0;
  state.correctCount = 0;
  state.secondsLeft = SECONDS_PER_ROUND;
  state.guessesLeft = GUESSES_PER_ROUND;
  state.phase = 'answering';
  state.feedback = null;
  state.roundResults = [];
  state.solvedBlends = [];
  state.screen = SCREEN_PLAY;
}

/** Open a round: full clock, full guesses, input live, no feedback showing. */
function openRound(state) {
  state.secondsLeft = SECONDS_PER_ROUND;
  state.guessesLeft = GUESSES_PER_ROUND;
  state.phase = 'answering';
  state.feedback = null;
  state.lastGuess = '';
}

/** Record a finished round and move on, or end the game after the last one. */
function finishRound(state, result) {
  state.roundResults.push(result);
  if (state.roundIndex + 1 >= ROUNDS_PER_GAME) {
    state.screen = SCREEN_END;
    return;
  }
  state.roundIndex += 1;
  openRound(state);
}

/**
 * Grade one guess. Returns 'ignored' when the input is locked, 'empty' for a
 * blank guess, 'correct', 'wrong-again' (one try left, hint shown) or
 * 'revealed' (out of tries: the answer is shown, no points).
 */
export function submitGuess(state, guess) {
  if (state.screen !== SCREEN_PLAY || state.phase !== 'answering') return 'ignored';
  const blend = currentBlend(state);
  if (blend === null) return 'ignored';
  if (guess.trim() === '') return 'empty';
  state.lastGuess = guess.trim();

  if (isCorrectGuess(guess, blend)) {
    const newStreak = state.streak + 1;
    const points = pointsForCorrectGuess(state.secondsLeft, SECONDS_PER_ROUND, newStreak);
    state.score += points;
    state.streak = newStreak;
    state.bestStreak = Math.max(state.bestStreak, newStreak);
    state.correctCount += 1;
    state.solvedBlends.push(blend);
    state.phase = 'feedback';
    state.feedback = {
      kind: 'correct',
      headline: `✓ ${blend.answer} — correct!`,
      detail: 'That is exactly the blend.',
      points,
    };
    return 'correct';
  }

  state.guessesLeft -= 1;
  if (state.guessesLeft > 0) {
    state.feedback = {
      kind: 'wrong',
      headline: `✗ Not quite — “${guess.trim()}” is not the blend.`,
      detail: `One try left. Hint: it starts with “${blend.answer[0]}” and has ${blend.answer.length} letters.`,
      points: 0,
    };
    return 'wrong-again';
  }

  state.streak = 0;
  state.phase = 'feedback';
  state.feedback = {
    kind: 'reveal',
    headline: `The blend was “${blend.answer}”.`,
    detail: 'Out of tries — the answer is revealed, no points this round.',
    points: 0,
  };
  return 'revealed';
}

/** Advance after feedback: record the round's result and open the next round. */
export function advanceRound(state) {
  if (state.screen !== SCREEN_PLAY || state.phase !== 'feedback') return;
  const lastWasCorrect = state.feedback !== null && state.feedback.kind === 'correct';
  finishRound(state, lastWasCorrect ? 'correct' : 'missed');
}

/**
 * Tick the round clock down by `dt` seconds. Returns 'timeout' once, when the
 * clock hits zero: the answer is revealed and the round is over.
 */
export function tickClock(state, dt) {
  if (state.screen !== SCREEN_PLAY || state.phase !== 'answering') return null;
  state.secondsLeft = Math.max(0, state.secondsLeft - dt);
  if (state.secondsLeft > 0) return null;
  const blend = currentBlend(state);
  state.streak = 0;
  state.phase = 'feedback';
  state.feedback = {
    kind: 'reveal',
    headline: `Time's up! The blend was “${blend.answer}”.`,
    detail: 'The clock ran out — the answer is revealed, no points this round.',
    points: 0,
  };
  return 'timeout';
}

/** End-of-game summary for the results screen. */
export function gameSummary(state) {
  return {
    score: state.score,
    correct: state.correctCount,
    played: ROUNDS_PER_GAME,
    accuracy: accuracyPercent(state.correctCount, ROUNDS_PER_GAME),
    bestStreak: state.bestStreak,
    solvedBlends: state.solvedBlends,
  };
}
