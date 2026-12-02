// Rendering: every screen is painted from the state object, so the live game
// and the staged screenshot scenes go through exactly the same code. Nothing
// here changes state — it only writes the DOM.

import { ROUNDS_PER_GAME, SECONDS_PER_ROUND } from './blends.js';
import { currentBlend, gameSummary } from './state.js';
import { verdictForScore } from './scoring.js';

const $ = (id) => document.getElementById(id);

const SCREENS = {
  start: 'screen-start',
  play: 'screen-play',
  end: 'screen-end',
};

function showScreen(name) {
  for (const [key, id] of Object.entries(SCREENS)) {
    $(id).hidden = key !== name;
  }
}

/** The fusion line shown after a correct blend: "br + unch = brunch". */
export function fusionLine(blend) {
  return { partA: blend.partA, partB: blend.partB, answer: blend.answer };
}

function renderRoundDots(state) {
  const dots = $('round-dots');
  dots.textContent = '';
  for (let i = 0; i < ROUNDS_PER_GAME; i += 1) {
    const dot = document.createElement('span');
    dot.className = 'round-dot';
    if (i < state.roundResults.length) {
      dot.classList.add(state.roundResults[i] === 'correct' ? 'done-correct' : 'done-missed');
      dot.title = `Round ${i + 1}: ${state.roundResults[i]}`;
    } else if (i === state.roundIndex) {
      dot.classList.add('current');
      dot.title = `Round ${i + 1}: in progress`;
    }
    dots.appendChild(dot);
  }
}

function renderTimer(state) {
  const bar = $('timer-bar');
  const fraction = Math.max(0, state.secondsLeft / SECONDS_PER_ROUND);
  bar.style.width = `${fraction * 100}%`;
  bar.classList.toggle('low', state.secondsLeft <= 5);
  $('timer-text').textContent = `${Math.ceil(state.secondsLeft)}s`;
}

function renderFeedback(state) {
  const box = $('feedback');
  const hint = $('hint-line');
  const next = $('next-button');
  const input = $('guess-input');
  const mix = $('mix-button');

  if (state.phase === 'answering' && state.feedback === null) {
    box.hidden = true;
    box.textContent = '';
    hint.hidden = true;
    next.hidden = true;
    input.disabled = false;
    mix.disabled = false;
    return;
  }

  if (state.feedback === null) return;
  const feedback = state.feedback;
  const blend = currentBlend(state);

  if (feedback.kind === 'wrong') {
    // A wrong first guess: keep the input live, show the hint, no Next button.
    hint.hidden = false;
    hint.textContent = feedback.detail;
    box.hidden = false;
    box.className = 'feedback wrong';
    box.textContent = '';
    const head = document.createElement('div');
    head.className = 'feedback-head';
    head.textContent = feedback.headline;
    box.appendChild(head);
    input.disabled = false;
    mix.disabled = false;
    next.hidden = true;
    return;
  }

  // Correct or revealed: lock the input, keep the player's guess in the box,
  // show the fusion, offer Next.
  hint.hidden = true;
  box.hidden = false;
  box.className = `feedback ${feedback.kind}`;
  box.textContent = '';
  input.value = state.lastGuess;
  const head = document.createElement('div');
  head.className = 'feedback-head';
  head.textContent = feedback.headline;
  box.appendChild(head);

  const fusion = document.createElement('div');
  fusion.className = 'fusion';
  fusion.append('How it fused: ');
  const partA = document.createElement('span');
  partA.className = 'part-a';
  partA.textContent = blend.partA;
  const partB = document.createElement('span');
  partB.className = 'part-b';
  partB.textContent = blend.partB;
  fusion.append(partA, ' + ', partB, ' = ', blend.answer);
  box.appendChild(fusion);

  const note = document.createElement('div');
  if (feedback.kind === 'correct') {
    note.className = 'points';
    note.textContent = `+${feedback.points} points`;
  } else {
    note.textContent = feedback.detail;
  }
  box.appendChild(note);

  input.disabled = true;
  mix.disabled = true;
  next.hidden = false;
}

/** Paint only the timer bar and clock: the one thing that moves every frame.
 * Kept separate from render() so the per-frame repaint never touches the
 * guess box while the player is typing in it. */
export function renderTimerOnly(state) {
  if (state.screen !== 'play') return;
  renderTimer(state);
}

export function renderStartScreen(state) {
  showScreen('start');
  $('best-score-start').textContent = String(state.bestScore);
}

export function renderPlayScreen(state) {
  showScreen('play');
  const blend = currentBlend(state);
  if (blend === null) return;

  $('hud-score').textContent = String(state.score);
  $('hud-streak').textContent = `${state.streak} 🔥`;
  $('hud-round').textContent = `${state.roundIndex + 1} / ${ROUNDS_PER_GAME}`;
  $('hud-best').textContent = String(Math.max(state.bestScore, state.score));
  renderTimer(state);
  renderRoundDots(state);

  $('clue-text').textContent = blend.clue;
  $('source-a').textContent = blend.sourceA;
  $('source-b').textContent = blend.sourceB;

  if (state.phase === 'answering' && state.feedback === null) {
    $('guess-input').value = '';
  }
  renderFeedback(state);
}

export function renderEndScreen(state) {
  showScreen('end');
  const summary = gameSummary(state);
  $('final-score').textContent = String(summary.score);
  $('final-verdict').textContent = verdictForScore(summary.score);
  $('stat-correct').textContent = `${summary.correct} / ${summary.played}`;
  $('stat-accuracy').textContent = `${summary.accuracy}%`;
  $('stat-streak').textContent = String(summary.bestStreak);
  $('best-score-end').textContent = String(Math.max(state.bestScore, summary.score));

  const list = $('best-blends-list');
  list.textContent = '';
  for (const blend of summary.solvedBlends) {
    const item = document.createElement('li');
    const answer = document.createElement('span');
    answer.className = 'blend-answer';
    answer.textContent = blend.answer;
    item.append(answer, ` = ${blend.sourceA} + ${blend.sourceB}`);
    list.appendChild(item);
  }
  $('no-blends-note').hidden = summary.solvedBlends.length > 0;
}

/** Paint whichever screen the state is on. */
export function render(state) {
  if (state.screen === 'start') renderStartScreen(state);
  else if (state.screen === 'play') renderPlayScreen(state);
  else renderEndScreen(state);
}
