// Boot and the one loop: input is read every frame, the world advances in fixed 1/60 s
// steps (several in a slow frame, none in a fast one), and the renderer paints what is
// there. The game moves between four screens: title, play, paused and game over.
//
// ?seed=N fixes the letter bank. ?shot=start|play|end (with &seed=N) stages that scene
// instead of running the loop, paints it twice and sets window.__shotReady for a screenshot.
// ?autotest=1 plays a scripted game through the real input path and writes the result
// into the page title, so a headless run can prove the game completes end to end.
import { BEST_KEY, STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld, EVENT_BAD, EVENT_OVER, EVENT_WORD } from './world.js';
import {
  ACTION_BACKSPACE, ACTION_CLEAR, ACTION_CONFIRM, ACTION_PAUSE, ACTION_SHUFFLE,
  ACTION_SUBMIT, createInput,
} from './input.js';
import { createRenderer, hitTest, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { findPlayableWord, stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped, not replayed. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);
const autotest = params.get('autotest') === '1';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, scene.best);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

/**
 * The headless self-test: start a game, play real words through the world's own rules,
 * try a bad word, reshuffle, run the clock out and check the game ends with a score.
 * The result lands in the page title for the test runner to read.
 */
function runAutotest() {
  const result = { words: 0, score: 0, badRejected: false, shuffleUsed: false, over: false, error: '' };
  try {
    world.reset();
    let guard = 0;
    while (result.words < 3 && guard < 20 && !world.state.over) {
      guard += 1;
      const word = findPlayableWord(world.state.bank, world.state.chainLetter);
      if (word === null) {
        if (world.shuffle()) result.shuffleUsed = true;
        continue;
      }
      for (const letter of word.toUpperCase()) world.addLetter(letter);
      if (world.submit() & EVENT_WORD) result.words += 1;
    }
    // A bad word: a made-up word the bank can spell but the dictionary cannot hold.
    world.clearCurrent();
    const letters = world.state.bank.filter((tile) => !tile.used).map((tile) => tile.letter);
    const fake = `${letters[0] ?? 'X'}${letters[1] ?? 'Q'}${letters[2] ?? 'Z'}`;
    for (const letter of fake) world.addLetter(letter);
    result.badRejected = (world.submit() & EVENT_BAD) !== 0;
    world.clearCurrent();
    if (world.state.shufflesLeft > 0) result.shuffleUsed = world.shuffle() || result.shuffleUsed;
    // Run the clock out for real.
    while (!(world.step(1) & EVENT_OVER)) {
      // The clock runs out; step again.
    }
    result.score = world.state.score;
    result.over = world.state.over;
    result.wordsPlayed = world.state.wordsPlayed;
    result.locked = world.state.lockedCount;
  } catch (err) {
    result.error = String(err && err.message ? err.message : err);
  }
  document.title = `AUTOTEST ${JSON.stringify(result)}`;
  renderer.draw(world.state, SCREEN_OVER, result.score);
  window.__shotReady = true;
}

function runGame() {
  const input = createInput(canvas);
  let screen = SCREEN_TITLE;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();

  // Screen readers (and anyone watching the page's text) hear the screen changes and each word.
  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    world.reset();
    input.takeLetters();
    input.takeClicks();
    input.takeActions();
    accumulator = 0;
    screen = SCREEN_PLAY;
    announce('Playing. Build a word from the bank, then chain the next one.');
  }

  function endGame() {
    screen = SCREEN_OVER;
    if (world.state.score > best) {
      best = world.state.score;
      saveBest(best);
    }
    announce(`Time up. Score ${world.state.score}. Best ${best}. ${world.state.wordsPlayed} words played.`);
  }

  function handleClicks() {
    for (const click of input.takeClicks()) {
      const point = renderer.toLogical(click.x, click.y);
      if (screen === SCREEN_TITLE || screen === SCREEN_OVER) {
        startGame();
        return;
      }
      if (screen !== SCREEN_PLAY) return;
      const hit = hitTest(point.x, point.y);
      if (hit === null) continue;
      if (hit.kind === 'tile') world.addTile(hit.index);
      else if (hit.kind === 'button' && hit.id === 'submit') submitWord();
      else if (hit.kind === 'button' && hit.id === 'clear') world.clearCurrent();
      else if (hit.kind === 'button' && hit.id === 'shuffle') world.shuffle();
    }
  }

  function submitWord() {
    const events = world.submit();
    if (events & EVENT_WORD) announce(`Played ${world.state.played[world.state.played.length - 1].word}. Score ${world.state.score}.`);
    else announce(world.state.message);
  }

  function handleActions() {
    const actions = input.takeActions();
    if (screen === SCREEN_TITLE || screen === SCREEN_OVER) {
      if (actions & ACTION_CONFIRM) startGame();
      return;
    }
    if (screen === SCREEN_PAUSED) {
      if (actions & (ACTION_PAUSE | ACTION_CONFIRM)) {
        screen = SCREEN_PLAY;
        announce('Playing.');
      }
      return;
    }
    // Screen is play.
    if (actions & ACTION_PAUSE) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
      return;
    }
    for (const letter of input.takeLetters()) world.addLetter(letter);
    if (actions & ACTION_BACKSPACE) world.removeLast();
    if (actions & ACTION_CLEAR) world.clearCurrent();
    if (actions & ACTION_SHUFFLE) world.shuffle();
    if (actions & ACTION_SUBMIT) submitWord();
  }

  function step() {
    const events = world.step(STEP);
    if (events & EVENT_OVER) endGame();
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleClicks();
    handleActions();
    if (screen === SCREEN_PLAY) {
      while (accumulator >= STEP && screen === SCREEN_PLAY) {
        step();
        accumulator -= STEP;
      }
    } else {
      accumulator = 0;
    }
    renderer.draw(world.state, screen, best);
  }

  // Leaving the tab pauses a running game rather than letting the clock run out unseen.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    }
  });

  announce('Chainlock. Press Enter or click to play.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else if (autotest) runAutotest();
else runGame();
