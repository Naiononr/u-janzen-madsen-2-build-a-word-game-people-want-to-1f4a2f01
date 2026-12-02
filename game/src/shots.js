// The screenshot scenes behind ?shot=start|play|end. Each one plays the real rules forward
// from a fresh world, steered by a simple autopilot (the longest word the bank can spell
// that honours the chain letter), so the frame is what a short game really looks like and
// the same seed always gives the same frame.
import { STEP } from './config.js';
import { EVENT_OVER } from './world.js';
import { WORDS } from './words.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

/**
 * The longest word the bank can spell that honours the chain letter (any word when the
 * chain has not started). First in list order breaks ties, so the pick is deterministic.
 */
export function findPlayableWord(bank, chainLetter) {
  const counts = new Map();
  for (const tile of bank) {
    if (!tile.used) counts.set(tile.letter, (counts.get(tile.letter) ?? 0) + 1);
  }
  let best = null;
  for (const word of WORDS) {
    if (word.length < 3) continue;
    if (chainLetter !== null && word[0].toUpperCase() !== chainLetter) continue;
    if (best !== null && word.length <= best.length) continue;
    const need = new Map();
    let ok = true;
    for (const letter of word.toUpperCase()) {
      const n = (need.get(letter) ?? 0) + 1;
      need.set(letter, n);
      if (n > (counts.get(letter) ?? 0)) {
        ok = false;
        break;
      }
    }
    if (ok) best = word;
  }
  return best;
}

/** Play one word through the world's own rules; false when the bank holds no word. */
function playOneWord(world) {
  const state = world.state;
  const word = findPlayableWord(state.bank, state.chainLetter);
  if (word === null) return false;
  for (const letter of word.toUpperCase()) world.addLetter(letter);
  world.submit();
  return true;
}

/** Advance the clock a little between words, so the play scene has a lived-in timer. */
function idle(world, seconds) {
  for (let t = 0; t < seconds; t += STEP) world.step(STEP);
}

/**
 * Set `world` to the named scene (start, play or end; any other name is start) and return
 * the screen to draw over it and the best score to show.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'end') {
    return { screen: SCREEN_TITLE, best: 0 };
  }
  if (name === 'play') {
    let played = 0;
    while (played < 6 && world.state.elapsed < 40) {
      if (!playOneWord(world)) {
        if (!world.shuffle()) break;
        continue;
      }
      played += 1;
      idle(world, 1.5);
    }
    // Leave a word half-built in the tray, so the frame shows the game mid-move.
    const next = findPlayableWord(world.state.bank, world.state.chainLetter);
    if (next !== null) {
      const letters = next.toUpperCase().slice(0, Math.max(2, next.length - 1));
      for (const letter of letters) world.addLetter(letter);
    }
    return { screen: SCREEN_PLAY, best: world.state.score };
  }
  // End: play until the clock is nearly gone, then let it run out for real.
  let guard = 0;
  while (!world.state.over && guard < 200) {
    guard += 1;
    if (!playOneWord(world)) {
      if (!world.shuffle()) break;
    }
    idle(world, 6);
    if (world.state.elapsed > 55) break;
  }
  while (!(world.step(1) & EVENT_OVER)) {
    // The clock runs out; step again.
  }
  return { screen: SCREEN_OVER, best: world.state.score };
}
