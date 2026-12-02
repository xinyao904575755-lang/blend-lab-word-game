// The blend deck: 16 real portmanteau words, each with its two source words, the
// definition clue the player reads, a difficulty, and the exact fusion split —
// the two slices that join to make the answer (partA + partB === answer, always).
// Every entry below was checked by hand: the answer is a genuine blend of the
// two sources, and the clue describes the answer, not the sources.

/** One blend puzzle: two words in, one blended word out. */
export const BLENDS = [
  {
    sourceA: 'breakfast', sourceB: 'lunch', answer: 'brunch',
    partA: 'br', partB: 'unch', difficulty: 'easy',
    clue: 'A late-morning meal — too late for breakfast, too early for lunch.',
  },
  {
    sourceA: 'smoke', sourceB: 'fog', answer: 'smog',
    partA: 'sm', partB: 'og', difficulty: 'easy',
    clue: 'The grey haze that hangs over a busy city.',
  },
  {
    sourceA: 'motor', sourceB: 'hotel', answer: 'motel',
    partA: 'mo', partB: 'tel', difficulty: 'easy',
    clue: 'A roadside hotel where drivers park right outside their room.',
  },
  {
    sourceA: 'spoon', sourceB: 'fork', answer: 'spork',
    partA: 'sp', partB: 'ork', difficulty: 'easy',
    clue: 'One utensil that is half spoon, half fork.',
  },
  {
    sourceA: 'friend', sourceB: 'enemy', answer: 'frenemy',
    partA: 'fren', partB: 'emy', difficulty: 'easy',
    clue: 'A friend who is secretly also a rival.',
  },
  {
    sourceA: 'hungry', sourceB: 'angry', answer: 'hangry',
    partA: 'h', partB: 'angry', difficulty: 'easy',
    clue: 'So hungry that you turn grumpy and snappy.',
  },
  {
    sourceA: 'web', sourceB: 'seminar', answer: 'webinar',
    partA: 'web', partB: 'inar', difficulty: 'medium',
    clue: 'A seminar you attend from your laptop, not a lecture hall.',
  },
  {
    sourceA: 'stay', sourceB: 'vacation', answer: 'staycation',
    partA: 'stay', partB: 'cation', difficulty: 'medium',
    clue: 'A holiday spent at home instead of travelling away.',
  },
  {
    sourceA: 'glamorous', sourceB: 'camping', answer: 'glamping',
    partA: 'glam', partB: 'ping', difficulty: 'medium',
    clue: 'Camping with a real bed, fairy lights and no soggy tent.',
  },
  {
    sourceA: 'bro', sourceB: 'romance', answer: 'bromance',
    partA: 'bro', partB: 'mance', difficulty: 'medium',
    clue: 'A close, affectionate friendship between two men.',
  },
  {
    sourceA: 'information', sourceB: 'commercial', answer: 'infomercial',
    partA: 'info', partB: 'mercial', difficulty: 'medium',
    clue: 'A TV advert so long it pretends to be a programme.',
  },
  {
    sourceA: 'labrador', sourceB: 'poodle', answer: 'labradoodle',
    partA: 'labra', partB: 'doodle', difficulty: 'medium',
    clue: 'A friendly curly-coated cross between two dog breeds.',
  },
  {
    sourceA: 'mock', sourceB: 'documentary', answer: 'mockumentary',
    partA: 'mock', partB: 'umentary', difficulty: 'hard',
    clue: 'A fake documentary that plays its jokes completely straight.',
  },
  {
    sourceA: 'giant', sourceB: 'enormous', answer: 'ginormous',
    partA: 'gi', partB: 'normous', difficulty: 'hard',
    clue: 'Bigger than big — huge on a cartoon scale.',
  },
  {
    sourceA: 'education', sourceB: 'entertainment', answer: 'edutainment',
    partA: 'edu', partB: 'tainment', difficulty: 'hard',
    clue: 'Learning disguised as a game or a show.',
  },
  {
    sourceA: 'emotion', sourceB: 'icon', answer: 'emoticon',
    partA: 'emo', partB: 'ticon', difficulty: 'hard',
    clue: 'A tiny face made of punctuation that shows how you feel.',
  },
];

/** Rounds in one game. The deck is shuffled and the first ROUNDS_PER_GAME are played. */
export const ROUNDS_PER_GAME = 12;

/** Seconds on the clock for each round. */
export const SECONDS_PER_ROUND = 20;

/** Guesses allowed per round before the answer is revealed. */
export const GUESSES_PER_ROUND = 2;

/**
 * Shuffle a copy of the deck (Fisher–Yates) and take the first ROUNDS_PER_GAME
 * blends, so every game plays a different dozen from the same sixteen.
 */
export function createBlendDeck(random) {
  const deck = [...BLENDS];
  for (let i = deck.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck.slice(0, ROUNDS_PER_GAME);
}

/** A guess counts when it matches the answer ignoring case and surrounding space. */
export function normalizeGuess(guess) {
  return guess.trim().toLowerCase();
}

/** True when the player's guess is the blend's answer. */
export function isCorrectGuess(guess, blend) {
  return normalizeGuess(guess) === blend.answer;
}
