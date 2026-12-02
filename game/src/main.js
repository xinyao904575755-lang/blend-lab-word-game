// Boot and the one loop: the timer ticks while a round is being answered, the
// renderer paints whatever screen the state is on, and input changes the state.
//
// ?seed=N fixes the blend deck. ?shot=start|play|end (with &seed=N) stages
// that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.

import { createRandom } from './random.js';
import { createGameState, startGame, tickClock } from './state.js';
import { createInput } from './input.js';
import { render, renderTimerOnly } from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const status = document.getElementById('status');

/** The status line screen readers announce. */
function announce(message) {
  status.textContent = message;
}

/** Paint a staged screenshot scene: no loop, no timer, just the frame. */
function runShot(name) {
  const { state } = stageShot(name, createRandom(seed));
  let painted = 0;
  function paint() {
    render(state);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

/** The live game: timer loop, input, best-score persistence. */
function runGame() {
  const BEST_KEY = 'blend-lab.best';
  const state = createGameState(createRandom(seed));
  try {
    state.bestScore = Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    state.bestScore = 0;
  }

  function saveBest() {
    try {
      window.localStorage.setItem(BEST_KEY, String(Math.max(state.bestScore, state.score)));
    } catch {
      // Storage can be off (private windows): the best score then lasts this visit only.
    }
  }

  function handleChange(intent) {
    if (intent === 'start' || intent === 'restart') {
      startGame(state);
      announce('Playing. Round 1 of 12. Twenty seconds on the clock.');
    }
    render(state);
    if (state.screen === 'end') {
      saveBest();
      state.bestScore = Math.max(state.bestScore, state.score);
      render(state);
      announce(`Game over. Final score ${state.score}.`);
    }
  }

  createInput(state, handleChange, announce);

  let last = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.25);
    last = now;
    if (tickClock(state, dt) === 'timeout') {
      announce(state.feedback.headline);
      render(state);
    } else if (state.screen === 'play') {
      // Keep the timer bar and clock moving; a full repaint would wipe the
      // guess box while the player is typing, so only the timer repaints.
      renderTimerOnly(state);
    }
  }

  // Leaving the tab pauses the clock rather than letting it run out unseen.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) last = performance.now();
  });

  render(state);
  announce('Blend Lab. Press Start blending, or type your first blend.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
