// Screenshot scenes behind ?shot=start|play|end (with &seed=N). Each scene is
// built from a real game state and painted by the same renderers the live game
// uses, so the frame is what a short game really looks like — and the same
// seed always gives the same frame.
//
//   start — the how-to-play screen, before the first game.
//   play  — mid-game: round 4 of 12, a correct blend just mixed, the fusion
//           breakdown and the points on screen, score and streak live.
//   end   — the results screen after a finished game: final score, accuracy,
//           best streak and the list of blends the player bottled.
//
// The scenes use a fixed deck (scripted blends first, then the rest of the
// deck in file order) instead of the shuffled one, so every blend the scene
// needs is guaranteed to be in the game.

import { BLENDS, ROUNDS_PER_GAME, SECONDS_PER_ROUND } from './blends.js';
import { advanceRound, createGameState, startGame, submitGuess } from './state.js';

/** The blends the scenes script, in the order they are played. */
const SCENE_BLENDS = ['brunch', 'motel', 'frenemy', 'smog'];

/** The fixed scene deck: scripted blends first, then the rest, twelve total. */
function sceneDeck() {
  const scripted = SCENE_BLENDS.map((answer) => BLENDS.find((blend) => blend.answer === answer));
  const rest = BLENDS.filter((blend) => !SCENE_BLENDS.includes(blend.answer));
  return [...scripted, ...rest].slice(0, ROUNDS_PER_GAME);
}

/**
 * Stage `name` on a fresh state and return the state to draw. The play and
 * end scenes are driven through the real rules, so score, streak, dots and
 * feedback are earned by the state machine, not typed in.
 */
export function stageShot(name, random) {
  const state = createGameState(random);

  if (name !== 'play' && name !== 'end') {
    return { state, screen: 'start' };
  }

  state.bestScore = 1180;
  startGame(state);
  state.deck = sceneDeck();

  // Rounds 1–3, scripted through the real state machine: two correct blends,
  // then one missed blend, so the round dots show two green and one red.
  const scripted = [
    { answer: 'brunch', correct: true },
    { answer: 'motel', correct: true },
    { answer: 'frenemy', correct: false },
  ];
  for (const step of scripted) {
    if (step.correct) {
      state.secondsLeft = 14;
      submitGuess(state, step.answer);
    } else {
      submitGuess(state, 'wrongguess');
      submitGuess(state, 'alsowrong');
    }
    advanceRound(state);
  }

  if (name === 'play') {
    // Round 4: the scene blend, answered correctly with 13 seconds left.
    state.secondsLeft = 13;
    submitGuess(state, 'smog');
    return { state, screen: 'play' };
  }

  // End scene: answer the scene blend, then every remaining round correctly,
  // and let the last round close the game onto the results screen.
  state.secondsLeft = 13;
  submitGuess(state, 'smog');
  advanceRound(state);
  while (state.screen === 'play') {
    const blend = state.deck[state.roundIndex];
    state.secondsLeft = SECONDS_PER_ROUND - 6;
    submitGuess(state, blend.answer);
    advanceRound(state);
  }
  return { state, screen: 'end' };
}
