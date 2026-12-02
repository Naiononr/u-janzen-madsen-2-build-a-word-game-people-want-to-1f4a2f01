// The game's rules and state, with no drawing and no browser in it: the letter bank, the
// word being built, the chain rule, the lock rule, the clock, the score and the messages.
// step() advances one fixed step and returns what happened as bit flags, so the caller
// can react without the world knowing about screens or sound.
import {
  BANK_SIZE, LONG_WORD_AT, LONG_WORD_BONUS, MESSAGE_TIME, MIN_WORD, RARE_LETTER_BONUS,
  SHUFFLES, START_TIME, TIME_MAX, TIME_PENALTY, TIME_PER_WORD,
} from './config.js';
import { drawLetter, isWord, RARE_LETTERS, WORDS } from './words.js';

export const EVENT_WORD = 1;
export const EVENT_BAD = 2;
export const EVENT_OVER = 4;

/** True when the bank's letters can spell `word` (each tile used at most once). */
function formable(word, bank) {
  const counts = new Map();
  for (const tile of bank) counts.set(tile.letter, (counts.get(tile.letter) ?? 0) + 1);
  for (const letter of word) {
    const left = counts.get(letter) ?? 0;
    if (left === 0) return false;
    counts.set(letter, left - 1);
  }
  return true;
}

export function createWorld(random) {
  const bank = [];
  for (let index = 0; index < BANK_SIZE; index += 1) bank.push({ letter: 'A', used: false });
  const state = {
    bank,
    current: [],
    played: [],
    score: 0,
    timeLeft: START_TIME,
    elapsed: 0,
    chainLetter: null,
    shufflesLeft: SHUFFLES,
    wordsPlayed: 0,
    bestWord: '',
    bestWordPoints: 0,
    lockedCount: 0,
    message: '',
    messageTime: 0,
    messageGood: true,
    shake: 0,
    popups: [],
    over: false,
  };

  function refill() {
    for (const tile of state.bank) {
      if (tile.used) {
        tile.letter = drawLetter(random);
        tile.used = false;
      }
    }
  }

  function reset() {
    for (const tile of state.bank) {
      tile.letter = drawLetter(random);
      tile.used = false;
    }
    state.current = [];
    state.played = [];
    state.score = 0;
    state.timeLeft = START_TIME;
    state.elapsed = 0;
    state.chainLetter = null;
    state.shufflesLeft = SHUFFLES;
    state.wordsPlayed = 0;
    state.bestWord = '';
    state.bestWordPoints = 0;
    state.lockedCount = 0;
    state.message = '';
    state.messageTime = 0;
    state.shake = 0;
    state.popups = [];
    state.over = false;
  }

  function currentWord() {
    return state.current.map((index) => state.bank[index].letter).join('');
  }

  function say(text, good) {
    state.message = text;
    state.messageTime = MESSAGE_TIME;
    state.messageGood = good;
  }

  /** Take a free bank tile holding `letter` into the word being built. */
  function addLetter(letter) {
    for (let index = 0; index < state.bank.length; index += 1) {
      const tile = state.bank[index];
      if (!tile.used && tile.letter === letter && !state.current.includes(index)) {
        state.current.push(index);
        return true;
      }
    }
    return false;
  }

  function addTile(index) {
    const tile = state.bank[index];
    if (tile === undefined || tile.used || state.current.includes(index)) return false;
    state.current.push(index);
    return true;
  }

  function removeLast() {
    state.current.pop();
  }

  function clearCurrent() {
    state.current = [];
  }

  /**
   * True when the bank can still spell at least one word starting with `letter`. A
   * chain letter with no word behind it is a dead end, so the chain resets instead.
   */
  function chainPlayable(letter) {
    const counts = new Map();
    for (const tile of state.bank) {
      if (!tile.used) counts.set(tile.letter, (counts.get(tile.letter) ?? 0) + 1);
    }
    for (const word of WORDS) {
      if (word[0].toUpperCase() !== letter) continue;
      const need = new Map();
      let ok = true;
      for (const upper of word.toUpperCase()) {
        const n = (need.get(upper) ?? 0) + 1;
        need.set(upper, n);
        if (n > (counts.get(upper) ?? 0)) {
          ok = false;
          break;
        }
      }
      if (ok) return true;
    }
    return false;
  }

  /** After the bank changes, free the chain when its letter has no word left in it. */
  function releaseDeadChain() {
    if (state.chainLetter !== null && !chainPlayable(state.chainLetter)) {
      const freed = state.chainLetter;
      state.chainLetter = null;
      return freed;
    }
    return null;
  }

  function scoreWord(word) {
    let points = word.length * word.length * 10;
    if (word.length >= LONG_WORD_AT) points += LONG_WORD_BONUS;
    for (const letter of word) {
      if (RARE_LETTERS.has(letter)) {
        points += RARE_LETTER_BONUS;
        break;
      }
    }
    return points;
  }

  /**
   * Play the word being built. A word must be long enough, in the dictionary, and start
   * with the chain letter. A good word locks its letters away (they leave the bank and
   * fresh ones refill it), scores, buys back clock time and sets the next chain letter.
   * A bad word costs clock time and shakes the tray.
   */
  function submit() {
    const word = currentWord();
    if (word.length < MIN_WORD) {
      say(`Too short — words need ${MIN_WORD}+ letters`, false);
      state.shake = 0.4;
      return EVENT_BAD;
    }
    if (state.chainLetter !== null && word[0] !== state.chainLetter) {
      say(`Chain broken — start with ${state.chainLetter}`, false);
      state.timeLeft = Math.max(0, state.timeLeft - TIME_PENALTY);
      state.shake = 0.4;
      return EVENT_BAD;
    }
    if (!isWord(word.toLowerCase())) {
      say(`"${word}" is not in the dictionary`, false);
      state.timeLeft = Math.max(0, state.timeLeft - TIME_PENALTY);
      state.shake = 0.4;
      return EVENT_BAD;
    }
    const points = scoreWord(word);
    state.score += points;
    state.wordsPlayed += 1;
    if (points > state.bestWordPoints) {
      state.bestWord = word;
      state.bestWordPoints = points;
    }
    for (const index of state.current) state.bank[index].used = true;
    state.lockedCount += state.current.length;
    state.current = [];
    state.chainLetter = word[word.length - 1];
    state.timeLeft = Math.min(TIME_MAX, state.timeLeft + TIME_PER_WORD);
    state.played.push({ word, points });
    if (state.played.length > 12) state.played.shift();
    refill();
    const freed = releaseDeadChain();
    state.popups.push({ text: `+${points}`, ttl: 1.2 });
    if (freed !== null) say(`Locked! ${word} +${points} — no ${freed}-words in the bank, chain reset!`, true);
    else say(state.wordsPlayed === 1 ? `Locked! ${word} +${points} — next word starts with ${state.chainLetter}` : `Chain! ${word} +${points} — next: ${state.chainLetter}`, true);
    return EVENT_WORD;
  }

  /** Redraw the whole bank from the pool; limited uses per game. */
  function shuffle() {
    if (state.shufflesLeft <= 0) {
      say('No reshuffles left', false);
      return false;
    }
    state.shufflesLeft -= 1;
    state.current = [];
    for (const tile of state.bank) tile.letter = drawLetter(random);
    const freed = releaseDeadChain();
    say(freed !== null ? `Reshuffled — no ${freed}-words in the bank, chain reset!` : 'Bank reshuffled — fresh letters', true);
    return true;
  }

  /** One fixed step: the clock runs down and transient feedback decays. */
  function step(dt) {
    let events = 0;
    if (state.over) return events;
    state.elapsed += dt;
    state.timeLeft -= dt;
    if (state.messageTime > 0) state.messageTime = Math.max(0, state.messageTime - dt);
    if (state.shake > 0) state.shake = Math.max(0, state.shake - dt);
    for (let index = state.popups.length - 1; index >= 0; index -= 1) {
      state.popups[index].ttl -= dt;
      if (state.popups[index].ttl <= 0) state.popups.splice(index, 1);
    }
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      state.over = true;
      events |= EVENT_OVER;
    }
    return events;
  }

  reset();
  return { state, reset, step, addLetter, addTile, removeLast, clearCurrent, currentWord, submit, shuffle, formable, scoreWord };
}
