// Every tuning number and colour for Chainlock in one place. The playfield is a fixed
// 1280x720 logical area; the renderer scales it to the window, so no rule below depends
// on the screen size.

export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** Letters in the bank at any time; played letters are locked away and refilled from the pool. */
export const BANK_SIZE = 14;

/** Seconds on the clock when a game starts; a valid word buys back a few. */
export const START_TIME = 60;
export const TIME_PER_WORD = 4;
export const TIME_MAX = 60;
export const TIME_PENALTY = 3;

/** Minimum word length, and the chain rule: after the first word, each word must start
 * with the last letter of the word before it. */
export const MIN_WORD = 3;

/** Score: length squared x 10, plus bonuses. */
export const LONG_WORD_BONUS = 50;
export const LONG_WORD_AT = 5;
export const RARE_LETTER_BONUS = 25;

/** Reshuffles of the bank per game. */
export const SHUFFLES = 2;

/** Seconds a feedback message stays on screen. */
export const MESSAGE_TIME = 2.2;

export const PALETTE = {
  backdrop: '#141021',
  panel: '#1e1830',
  panelEdge: '#3a2f5e',
  tile: '#f5efe0',
  tileUsed: '#6b6480',
  tileEdge: '#2c2440',
  locked: '#e5534b',
  chain: '#f2c94c',
  accent: '#7ee0a3',
  accentDim: '#3f8f62',
  danger: '#ff6b5e',
  text: '#f5efe0',
  muted: '#a49cc4',
  dim: '#6f6890',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'chainlock.best';
