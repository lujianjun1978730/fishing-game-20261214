// Dawnlight Angler entry point: wires the world rules, canvas renderer,
// input and sound together, runs the frame loop, and handles the
// ?shot=...&seed=N screenshot presets and the ?test=1 manual-step mode.

import {
  createGame, update, startDay, beginCharge, releaseCast, hookAttempt,
  dismissCatch, sellDay, restart, castAtPower, snapshot, ANGLER,
} from './world.js';
import { render } from './render.js';
import { attachInput } from './input.js';
import { applyShotPreset } from './shots.js';
import { ensureAudio, toggleMute, sfx } from './audio.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || 7;
const shot = params.get('shot');
const testMode = params.get('test') === '1';

const canvas = document.getElementById('lake');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const game = createGame(seed);
game.showHelp = false;
let frozen = false;
if (shot && applyShotPreset(game, shot)) frozen = true;

function announce(text) {
  status.textContent = text;
}

function drainEvents() {
  for (const kind of game.events.splice(0)) {
    if (sfx[kind]) sfx[kind]();
    if (kind === 'caught' && game.lastCatch) {
      announce(`Caught a ${game.lastCatch.species.name}, ${game.lastCatch.kg} kilograms, worth ${game.lastCatch.coins} coins.`);
      sfx.coin();
    }
    if (kind === 'bite') announce('A fish is biting. Hook it now.');
    if (kind === 'shop' && game.sold) announce(`Day sold for ${game.sold.total} coins. Grade ${game.sold.grade}.`);
  }
}

function press() {
  ensureAudio();
  if (game.showHelp) { game.showHelp = false; return; }
  switch (game.phase) {
    case 'title': startDay(game); break;
    case 'aim': beginCharge(game); break;
    case 'bite': hookAttempt(game); break;
    case 'reel': game.holding = true; break;
    case 'caught':
    case 'escaped': dismissCatch(game); break;
    case 'shop': restart(game); break;
    default: break;
  }
}

function release() {
  if (game.phase === 'charge') releaseCast(game);
  game.holding = false;
}

attachInput(canvas, {
  onAim(point) {
    if (game.phase !== 'aim' && game.phase !== 'charge') return;
    const dx = point.x - ANGLER.handX;
    const dy = point.y - ANGLER.handY;
    const deg = (Math.atan2(dy, Math.max(60, dx)) * 180) / Math.PI;
    game.aimAngle = Math.max(-62, Math.min(-14, deg));
  },
  onNudgeAim(delta) {
    game.aimAngle = Math.max(-62, Math.min(-14, game.aimAngle + delta));
  },
  onPress: press,
  onRelease: release,
  onSell() { ensureAudio(); sellDay(game); },
  onRestart() { ensureAudio(); restart(game); },
  onHelp() { game.showHelp = !game.showHelp; },
  onMute() { ensureAudio(); announce(toggleMute() ? 'Sound off.' : 'Sound on.'); },
});

// Fit the 1280x800 stage into the window without distortion.
function fitCanvas() {
  const scale = Math.min(window.innerWidth / canvas.width, window.innerHeight / canvas.height);
  canvas.style.width = `${Math.floor(canvas.width * scale)}px`;
  canvas.style.height = `${Math.floor(canvas.height * scale)}px`;
  canvas.style.left = `${Math.floor((window.innerWidth - canvas.width * scale) / 2)}px`;
  canvas.style.top = `${Math.floor((window.innerHeight - canvas.height * scale) / 2)}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!frozen && !testMode) update(game, dt);
  drainEvents();
  render(ctx, game);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// A small handle for automated play-testing: step the rules by hand and read
// a snapshot, exactly as a player would drive them.
window.__dawnlight = {
  game,
  snapshot: () => snapshot(game),
  tick(seconds, step = 1 / 60) {
    let left = seconds;
    while (left > 0) {
      const dt = Math.min(step, left);
      update(game, dt);
      left -= dt;
    }
    drainEvents();
    render(ctx, game);
    return snapshot(game);
  },
  press,
  release,
  castAtPower: (power) => castAtPower(game, power),
  setHolding: (value) => { game.holding = Boolean(value); },
  sell: () => sellDay(game),
};
