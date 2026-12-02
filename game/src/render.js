// Drawing only: the world's state and the current screen in, pixels out. The 1280x720
// playfield is scaled to fit the window and centred, the margin filled with the backdrop
// colour. Flat rounded tiles and panels, canvas text for the HUD and the panels. The same
// layout the renderer draws is what hitTest answers clicks with, so what you see is
// what you can press.
import { FIELD, FONT, PALETTE } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

const TILE = 84;
const TILE_GAP = 12;
const BANK_COLS = 7;
const BANK_X = (FIELD.width - (BANK_COLS * TILE + (BANK_COLS - 1) * TILE_GAP)) / 2;
const BANK_Y = 252;
const TRAY_Y = 148;
const BUTTON_Y = 462;
const BUTTON_H = 56;

/** The clickable geometry, computed once: bank tiles and the three play buttons. */
export function computeLayout() {
  const tiles = [];
  for (let row = 0; row < 2; row += 1) {
    for (let col = 0; col < BANK_COLS; col += 1) {
      tiles.push({
        index: row * BANK_COLS + col,
        x: BANK_X + col * (TILE + TILE_GAP),
        y: BANK_Y + row * (TILE + TILE_GAP),
        w: TILE,
        h: TILE,
      });
    }
  }
  const buttons = {
    submit: { id: 'submit', x: 364, y: BUTTON_Y, w: 180, h: BUTTON_H },
    clear: { id: 'clear', x: 560, y: BUTTON_Y, w: 140, h: BUTTON_H },
    shuffle: { id: 'shuffle', x: 716, y: BUTTON_Y, w: 200, h: BUTTON_H },
  };
  return { tiles, buttons };
}

const LAYOUT = computeLayout();

function inside(rect, x, y) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

/** What a logical point hits on the play screen: a bank tile, a button, or nothing. */
export function hitTest(lx, ly) {
  for (const tile of LAYOUT.tiles) if (inside(tile, lx, ly)) return { kind: 'tile', index: tile.index };
  for (const key of Object.keys(LAYOUT.buttons)) {
    if (inside(LAYOUT.buttons[key], lx, ly)) return { kind: 'button', id: key };
  }
  return null;
}

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }

  /** Window pixels to logical playfield pixels. */
  function toLogical(clientX, clientY) {
    return { x: (clientX - view.x) / view.scale, y: (clientY - view.y) / view.scale };
  }

  const fonts = new Map();
  function text(value, x, y, size, color, align, weight) {
    const key = `${weight || ''}${size}`;
    if (!fonts.has(key)) fonts.set(key, `${weight ? `${weight} ` : ''}${size}px ${FONT}`);
    context.font = fonts.get(key);
    context.fillStyle = color;
    context.textAlign = align;
    context.textBaseline = 'alphabetic';
    context.fillText(value, x, y);
  }

  function roundRect(x, y, w, h, r) {
    context.beginPath();
    context.roundRect(x, y, w, h, r);
  }

  function drawTile(x, y, size, letter, fill, edge, color, dim) {
    roundRect(x, y, size, size, 12);
    context.fillStyle = fill;
    context.fill();
    context.lineWidth = 3;
    context.strokeStyle = edge;
    context.stroke();
    context.globalAlpha = dim ? 0.45 : 1;
    text(letter, x + size / 2, y + size / 2 + size * 0.22, size * 0.52, color, 'center', 'bold');
    context.globalAlpha = 1;
  }

  function drawButton(rect, label, sub, fill, color) {
    roundRect(rect.x, rect.y, rect.w, rect.h, 12);
    context.fillStyle = fill;
    context.fill();
    text(label, rect.x + rect.w / 2, rect.y + 30, 22, color, 'center', 'bold');
    if (sub) text(sub, rect.x + rect.w / 2, rect.y + 48, 13, color, 'center');
  }

  function drawTopBar(state, best) {
    text(`SCORE  ${state.score}`, 28, 46, 30, PALETTE.text, 'left', 'bold');
    text(`BEST  ${best}`, FIELD.width - 28, 46, 30, PALETTE.muted, 'right', 'bold');
    const barX = 440;
    const barW = 400;
    const barY = 20;
    const barH = 26;
    const ratio = Math.max(0, Math.min(1, state.timeLeft / 60));
    roundRect(barX, barY, barW, barH, 13);
    context.fillStyle = PALETTE.panelEdge;
    context.fill();
    roundRect(barX, barY, barW * ratio, barH, 13);
    context.fillStyle = ratio > 0.33 ? PALETTE.accent : ratio > 0.16 ? PALETTE.chain : PALETTE.danger;
    context.fill();
    const seconds = Math.ceil(state.timeLeft);
    text(`${seconds}s`, barX + barW / 2, barY + barH - 5, 20, PALETTE.text, 'center', 'bold');
  }

  function drawChainBanner(state) {
    if (state.chainLetter === null) {
      text('FIRST WORD — ANY LETTER STARTS THE CHAIN', FIELD.width / 2, 108, 24, PALETTE.chain, 'center', 'bold');
      return;
    }
    text('NEXT WORD MUST START WITH', FIELD.width / 2 - 44, 112, 24, PALETTE.muted, 'right', 'bold');
    drawTile(FIELD.width / 2 + 8, 76, 52, state.chainLetter, PALETTE.chain, PALETTE.tileEdge, PALETTE.tileEdge, false);
  }

  function drawTray(state) {
    const word = state.current.map((index) => state.bank[index].letter).join('');
    const shakeX = state.shake > 0 ? Math.sin(state.shake * 40) * 8 * state.shake : 0;
    if (word.length === 0) {
      text('Click tiles or type to build a word', FIELD.width / 2, 196, 26, PALETTE.dim, 'center');
      return;
    }
    const size = 64;
    const gap = 8;
    const total = word.length * size + (word.length - 1) * gap;
    let x = (FIELD.width - total) / 2 + shakeX;
    for (let index = 0; index < word.length; index += 1) {
      drawTile(x, TRAY_Y, size, word[index], PALETTE.accent, PALETTE.accentDim, PALETTE.tileEdge, false);
      x += size + gap;
    }
  }

  function drawBank(state) {
    for (const tile of LAYOUT.tiles) {
      const bankTile = state.bank[tile.index];
      const inWord = state.current.includes(tile.index);
      if (bankTile.used) continue;
      drawTile(tile.x, tile.y, TILE, bankTile.letter, inWord ? PALETTE.tileUsed : PALETTE.tile, PALETTE.tileEdge, inWord ? PALETTE.muted : PALETTE.tileEdge, inWord);
    }
  }

  function drawButtons(state) {
    const word = state.current.map((index) => state.bank[index].letter).join('');
    drawButton(LAYOUT.buttons.submit, 'PLAY WORD', 'Enter', word.length >= 3 ? PALETTE.accent : PALETTE.panelEdge, word.length >= 3 ? PALETTE.tileEdge : PALETTE.muted);
    drawButton(LAYOUT.buttons.clear, 'CLEAR', 'Esc', PALETTE.panelEdge, PALETTE.text);
    drawButton(LAYOUT.buttons.shuffle, `SHUFFLE  (${state.shufflesLeft} left)`, 'R', PALETTE.panelEdge, state.shufflesLeft > 0 ? PALETTE.text : PALETTE.dim);
  }

  function drawMessage(state) {
    if (state.messageTime <= 0 || state.message === '') return;
    context.globalAlpha = Math.min(1, state.messageTime / 0.5);
    text(state.message, FIELD.width / 2, 566, 26, state.messageGood ? PALETTE.accent : PALETTE.danger, 'center', 'bold');
    context.globalAlpha = 1;
  }

  function drawPlayed(state) {
    text('PLAYED', 28, 640, 18, PALETTE.dim, 'left', 'bold');
    text(`Letters locked away: ${state.lockedCount}`, FIELD.width - 28, 640, 18, PALETTE.muted, 'right');
    let x = 28;
    const shown = state.played.slice(-8);
    for (const entry of shown) {
      const label = `${entry.word} +${entry.points}`;
      context.font = `bold 20px ${FONT}`;
      const w = context.measureText(label).width + 24;
      if (x + w > FIELD.width - 28) break;
      roundRect(x, 652, w, 36, 18);
      context.fillStyle = PALETTE.panel;
      context.fill();
      text(label, x + 12, 677, 20, PALETTE.text, 'left', 'bold');
      x += w + 10;
    }
    if (state.played.length === 0) text('No words yet — your played words and points land here.', 28, 677, 20, PALETTE.dim, 'left');
  }

  function drawPopups(state) {
    for (const popup of state.popups) {
      context.globalAlpha = Math.min(1, popup.ttl / 0.5);
      text(popup.text, FIELD.width / 2, 138 - (1.2 - popup.ttl) * 30, 30, PALETTE.chain, 'center', 'bold');
    }
    context.globalAlpha = 1;
  }

  function drawPanel(title, lines, prompt, accent) {
    const width = 860;
    const height = 150 + lines.length * 32 + 64;
    const x = (FIELD.width - width) / 2;
    const y = (FIELD.height - height) / 2;
    roundRect(x, y, width, height, 16);
    context.fillStyle = PALETTE.panel;
    context.fill();
    context.lineWidth = 3;
    context.strokeStyle = PALETTE.panelEdge;
    context.stroke();
    text(title, FIELD.width / 2, y + 72, 54, accent || PALETTE.text, 'center', 'bold');
    for (let index = 0; index < lines.length; index += 1) {
      text(lines[index], FIELD.width / 2, y + 128 + index * 32, 22, PALETTE.muted, 'center');
    }
    text(prompt, FIELD.width / 2, y + height - 28, 24, PALETTE.chain, 'center', 'bold');
  }

  function drawTitle(best) {
    // A decorative bank behind the panel: the letters of the game's name.
    const deco = 'CHAINLOCK';
    const size = 56;
    const gap = 6;
    let x = (FIELD.width - (deco.length * size + (deco.length - 1) * gap)) / 2;
    for (const letter of deco) {
      drawTile(x, 52, size, letter, PALETTE.panel, PALETTE.panelEdge, PALETTE.chain, false);
      x += size + gap;
    }
    const lines = [
      'Build words from the letter bank — every word you play LOCKS its letters away.',
      'Each new word must start with the last letter of the word before it: the chain.',
      'If the bank holds no word for the chain letter, the chain resets — any letter goes.',
      'Long words score more (length² × 10), rare letters pay +25, 5+ letters pay +50.',
      'Every word buys +4 seconds on the clock. A wrong word costs 3 seconds.',
      'Click tiles or type letters • Enter plays the word • Esc clears • R reshuffles (×2).',
      '',
      `Best score: ${best}`,
    ];
    drawPanel('CHAINLOCK', lines, 'Press Enter or click to play', PALETTE.chain);
    text('HOW TO PLAY — the twist: played letters are gone for good, so the bank keeps changing.', FIELD.width / 2, 690, 18, PALETTE.dim, 'center');
  }

  function drawOver(state, best) {
    const lines = [
      `Score ${state.score}   •   Best ${best}`,
      `Words played: ${state.wordsPlayed}   •   Letters locked away: ${state.lockedCount}`,
      state.bestWord === '' ? 'No word played — the bank was waiting.' : `Best word: ${state.bestWord}  (+${state.bestWordPoints})`,
      '',
      state.score > best ? 'A new best score!' : 'Beat your best: chain longer, lock smarter.',
    ];
    drawPanel("TIME'S UP", lines, 'Press Enter or click to play again', PALETTE.danger);
  }

  /** Paint one frame: the backdrop, then the HUD or a panel for the screen the game is on. */
  function draw(state, screen, best) {
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = PALETTE.backdrop;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    if (screen === SCREEN_TITLE) {
      drawTitle(best);
      return;
    }
    if (screen === SCREEN_OVER) {
      drawTopBar(state, best);
      drawBank(state);
      drawOver(state, best);
      return;
    }
    drawTopBar(state, best);
    drawChainBanner(state);
    drawTray(state);
    drawBank(state);
    drawButtons(state);
    drawMessage(state);
    drawPlayed(state);
    drawPopups(state);
    if (screen === SCREEN_PAUSED) {
      context.fillStyle = 'rgba(20, 16, 33, 0.72)';
      context.fillRect(0, 0, FIELD.width, FIELD.height);
      drawPanel('Paused', ['The clock is waiting for you.'], 'Press P to resume');
    }
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw, toLogical };
}
