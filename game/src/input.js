// Keyboard and pointer input. Typed letters are queued in order; one-shot presses (start
// or restart, pause, submit, clear, backspace, reshuffle) are queued as bit flags and taken
// once by the loop, so a press between two frames is never lost and never counted twice.
// Pointer positions are queued raw; the loop turns them into tiles and buttons.

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_SUBMIT = 4;
export const ACTION_CLEAR = 8;
export const ACTION_BACKSPACE = 16;
export const ACTION_SHUFFLE = 32;

const LETTERS = new Set([
  'KeyA', 'KeyB', 'KeyC', 'KeyD', 'KeyE', 'KeyF', 'KeyG', 'KeyH', 'KeyI', 'KeyJ',
  'KeyK', 'KeyL', 'KeyM', 'KeyN', 'KeyO', 'KeyP', 'KeyQ', 'KeyR', 'KeyS', 'KeyT',
  'KeyU', 'KeyV', 'KeyW', 'KeyX', 'KeyY', 'KeyZ',
]);
const CONFIRM = new Set(['Space', 'Enter']);
const PAUSE = new Set(['KeyP', 'Escape']);

export function createInput(target) {
  let actions = 0;
  let letters = [];
  let clicks = [];

  window.addEventListener('keydown', (event) => {
    if (LETTERS.has(event.code)) {
      if (!event.repeat) letters.push(event.code.slice(3));
    } else if (event.code === 'Enter') {
      if (!event.repeat) actions |= ACTION_SUBMIT | ACTION_CONFIRM;
    } else if (event.code === 'Space') {
      if (!event.repeat) actions |= ACTION_CONFIRM;
    } else if (event.code === 'Backspace') {
      if (!event.repeat) actions |= ACTION_BACKSPACE;
    } else if (event.code === 'Escape') {
      if (!event.repeat) actions |= ACTION_CLEAR;
    } else if (event.code === 'KeyP') {
      if (!event.repeat) actions |= ACTION_PAUSE;
    } else if (event.code === 'KeyR') {
      if (!event.repeat) actions |= ACTION_SHUFFLE;
    } else return;
    event.preventDefault();
  });
  target.addEventListener('pointerdown', (event) => {
    clicks.push({ x: event.clientX, y: event.clientY });
  });

  return {
    /** Typed letters since the last call, in order. */
    takeLetters() {
      const taken = letters;
      letters = [];
      return taken;
    },
    /** Pointer presses since the last call, in window pixels. */
    takeClicks() {
      const taken = clicks;
      clicks = [];
      return taken;
    },
    /** The one-shot presses since the last call, as ACTION_* flags. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
  };
}
