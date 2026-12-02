// Input: keyboard and mouse wiring. Typing goes to the guess box; Enter mixes
// the guess (or moves to the next blend once feedback is showing); the buttons
// do the same for the mouse. Focus returns to the guess box after each round.

import { advanceRound, submitGuess } from './state.js';
import { SCREEN_END, SCREEN_PLAY } from './state.js';

/**
 * Wire the page's controls to `state`, calling `onChange` after every state
 * change so the caller can repaint. Returns a handle to focus the guess box.
 */
export function createInput(state, onChange, announce) {
  const guessInput = document.getElementById('guess-input');
  const guessForm = document.getElementById('guess-form');
  const nextButton = document.getElementById('next-button');
  const startButton = document.getElementById('start-button');
  const againButton = document.getElementById('again-button');

  function focusGuess() {
    if (state.screen === SCREEN_PLAY && state.phase === 'answering') {
      guessInput.focus();
    }
  }

  function mixGuess() {
    const result = submitGuess(state, guessInput.value);
    if (result === 'empty') {
      announce('Type a blend first, then press Enter or Mix it.');
      return;
    }
    if (result === 'ignored') return;
    if (result === 'correct') {
      announce(`Correct! ${state.feedback.headline} ${state.feedback.points} points.`);
    } else if (result === 'wrong-again') {
      announce(state.feedback.detail);
      guessInput.select();
    } else if (result === 'revealed') {
      announce(state.feedback.headline);
    }
    onChange();
  }

  function nextBlend() {
    advanceRound(state);
    onChange();
    if (state.screen === SCREEN_PLAY) {
      guessInput.value = '';
      focusGuess();
    } else if (state.screen === SCREEN_END) {
      againButton.focus();
    }
  }

  guessForm.addEventListener('submit', (event) => {
    event.preventDefault();
    if (state.phase === 'feedback') nextBlend();
    else mixGuess();
  });

  nextButton.addEventListener('click', nextBlend);

  // Enter on the results screen starts a fresh game.
  againButton.addEventListener('click', () => {
    onChange('restart');
  });

  // Enter on the start screen starts the game.
  startButton.addEventListener('click', () => {
    onChange('start');
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && state.screen === SCREEN_PLAY && state.phase === 'feedback') {
      // The form submit already handles Enter inside the input; this covers
      // Enter pressed while focus sits on the Next button.
      if (document.activeElement === nextButton) nextBlend();
    }
  });

  return { focusGuess };
}
