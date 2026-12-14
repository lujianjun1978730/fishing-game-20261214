// Dawnlight Angler game state and rules. This module is pure logic: it never
// touches the canvas, so the whole day (cast, bite, reel, catch, log, shop)
// can be stepped and asserted headlessly.

import { makeRng, range, pickWeighted } from './random.js';
import { SPECIES, rollSpecies, makeCatch } from './species.js';

export const VIEW = { w: 1280, h: 800, waterY: 452 };
export const ANGLER = { x: 292, feetY: 512, handX: 318, handY: 438, rodLen: 205 };
export const DAY_SECONDS = 180;
export const GOAL_COINS = 400;

export function rodTip(angleDeg) {
  const a = (angleDeg * Math.PI) / 180;
  return {
    x: ANGLER.handX + Math.cos(a) * ANGLER.rodLen,
    y: ANGLER.handY + Math.sin(a) * ANGLER.rodLen,
  };
}

// Power 0..1 maps to a landing spot: close and low, or far toward the horizon.
export function castTarget(power) {
  return {
    x: 455 + power * 505,
    y: 668 - power * 188,
  };
}

export function createGame(seed = 1) {
  const rng = makeRng(seed);
  const shadows = [];
  for (let i = 0; i < 9; i++) {
    shadows.push({
      x: range(rng, 400, 980),
      y: range(rng, 510, 740),
      dir: rng() < 0.5 ? -1 : 1,
      speed: range(rng, 14, 34),
      size: range(rng, 34, 74),
      wobble: range(rng, 0, Math.PI * 2),
      species: SPECIES[Math.floor(rng() * 5)],
    });
  }
  return {
    seed,
    rng,
    phase: 'title', // title | aim | charge | cast | wait | bite | reel | caught | escaped | shop
    t: 0,
    timeLeft: DAY_SECONDS,
    aimAngle: -38,
    power: 0,
    powerDir: 1,
    holding: false,
    bobber: null, // {x,y,vx,vy,tx,ty}
    depth01: 0,
    waitTimer: 0,
    biteTimer: 0,
    hooked: null, // {species, kg, coins}
    tension: 0,
    fishDist: 100, // 100 = far out, 0 = in the net
    surgeTimer: 0,
    strainTime: 0,
    slackTime: 0,
    reelClickTimer: 0,
    caught: [], // log entries {species, kg, coins}
    escapes: 0,
    casts: 0,
    lastCatch: null,
    message: '',
    messageT: 0,
    shadows,
    ripples: [],
    splashes: [],
    events: [], // drained by main.js for sound + status line
    sold: null, // shop summary once the day is sold
  };
}

export function totalCoins(game) {
  return game.caught.reduce((sum, c) => sum + c.coins, 0);
}

export function clockLabel(game) {
  const done = 1 - game.timeLeft / DAY_SECONDS;
  const minutes = 6 * 60 + done * 6 * 60; // 06:00 dawn to 12:00 noon
  const hh = Math.floor(minutes / 60);
  const mm = Math.floor(minutes % 60);
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

function say(game, text, seconds = 2.6) {
  game.message = text;
  game.messageT = seconds;
}

function emit(game, kind) {
  game.events.push(kind);
}

export function startDay(game) {
  game.phase = 'aim';
  game.timeLeft = DAY_SECONDS;
  say(game, 'Aim with the mouse, hold to charge your cast!', 3.4);
  emit(game, 'start');
}

export function beginCharge(game) {
  if (game.phase !== 'aim') return false;
  game.phase = 'charge';
  game.power = 0;
  game.powerDir = 1;
  return true;
}

export function releaseCast(game) {
  if (game.phase !== 'charge') return false;
  const tip = rodTip(game.aimAngle);
  const target = castTarget(game.power);
  const flight = 0.85;
  game.bobber = {
    x: tip.x,
    y: tip.y,
    vx: (target.x - tip.x) / flight,
    vy: (target.y - tip.y) / flight - 0.5 * 900 * flight,
    tx: target.x,
    ty: target.y,
  };
  game.depth01 = game.power;
  game.casts += 1;
  game.phase = 'cast';
  emit(game, 'cast');
  return true;
}

// Test/preset helper: cast straight at a chosen power without charging.
export function castAtPower(game, power) {
  if (game.phase === 'title') startDay(game);
  if (game.phase !== 'aim') return false;
  beginCharge(game);
  game.power = Math.max(0, Math.min(1, power));
  return releaseCast(game);
}

function landBobber(game) {
  game.bobber.x = game.bobber.tx;
  game.bobber.y = game.bobber.ty;
  game.phase = 'wait';
  game.waitTimer = range(game.rng, 1.8, 5.0);
  game.ripples.push({ x: game.bobber.x, y: game.bobber.y, r: 6, alpha: 0.8 });
  say(game, 'Bobber down. Watch it…', 2.2);
  emit(game, 'splash');
}

function startBite(game) {
  const species = rollSpecies(game.rng, game.depth01, pickWeighted);
  game.hooked = makeCatch(game.rng, species);
  game.phase = 'bite';
  game.biteTimer = 1.05 - species.fight * 0.3; // strong fish give you less time
  game.ripples.push({ x: game.bobber.x, y: game.bobber.y, r: 4, alpha: 1 });
  say(game, 'BITE! Hook it — Space or click!', 1.2);
  emit(game, 'bite');
}

export function hookAttempt(game) {
  if (game.phase !== 'bite') return false;
  game.phase = 'reel';
  game.tension = 48;
  game.fishDist = 100;
  game.surgeTimer = range(game.rng, 1.0, 1.8);
  game.strainTime = 0;
  game.slackTime = 0;
  say(game, `Hooked! Keep tension in the green zone.`, 2.6);
  emit(game, 'hook');
  return true;
}

export function tensionZone(game) {
  const fight = game.hooked ? game.hooked.species.fight : 0.5;
  const half = 24 - fight * 7; // stronger fish, narrower safe zone
  return { lo: 55 - half, hi: 55 + half };
}

function fishEscapes(game, why) {
  game.escapes += 1;
  game.phase = 'escaped';
  game.messageT = 2.2;
  say(game, why, 2.4);
  emit(game, 'escape');
}

function landFish(game) {
  const entry = game.hooked;
  game.caught.push(entry);
  game.lastCatch = entry;
  game.phase = 'caught';
  game.messageT = 3.2;
  say(game, `Caught a ${entry.species.name}! +${entry.coins} coins`, 3.2);
  emit(game, 'caught');
}

export function dismissCatch(game) {
  if (game.phase !== 'caught' && game.phase !== 'escaped') return false;
  game.hooked = null;
  game.bobber = null;
  game.phase = game.timeLeft > 0 ? 'aim' : 'shop';
  if (game.phase === 'shop') finishDay(game);
  return true;
}

export function finishDay(game) {
  const bySpecies = new Map();
  for (const c of game.caught) {
    const row = bySpecies.get(c.species.id) || { species: c.species, count: 0, kg: 0, coins: 0 };
    row.count += 1;
    row.kg = Math.round((row.kg + c.kg) * 10) / 10;
    row.coins += c.coins;
    bySpecies.set(c.species.id, row);
  }
  const total = totalCoins(game);
  const best = game.caught.reduce((a, c) => (!a || c.coins > a.coins ? c : a), null);
  const grade = total >= 650 ? 'S' : total >= GOAL_COINS ? 'A' : total >= 240 ? 'B' : total >= 120 ? 'C' : 'D';
  game.sold = { rows: [...bySpecies.values()].sort((a, b) => b.coins - a.coins), total, best, grade };
  game.phase = 'shop';
  emit(game, 'shop');
  return game.sold;
}

export function sellDay(game) {
  if (game.phase === 'title' || game.phase === 'shop') return false;
  finishDay(game);
  return true;
}

export function restart(game) {
  const fresh = createGame(game.seed);
  Object.assign(game, fresh);
  startDay(game);
}

function updateShadows(game, dt) {
  for (const s of game.shadows) {
    s.wobble += dt * 2.2;
    let tx = null;
    let ty = null;
    if ((game.phase === 'wait' || game.phase === 'bite') && game.bobber) {
      tx = game.bobber.x;
      ty = game.bobber.y + 16;
    }
    if (tx !== null && Math.abs(tx - s.x) < 260) {
      const dx = tx - s.x;
      const dy = ty - s.y;
      const d = Math.hypot(dx, dy) || 1;
      s.x += (dx / d) * s.speed * 1.5 * dt;
      s.y += (dy / d) * s.speed * 0.7 * dt;
      s.dir = dx >= 0 ? 1 : -1;
    } else {
      s.x += s.dir * s.speed * dt;
      s.y += Math.sin(s.wobble) * 6 * dt;
      if (s.x < 385) s.dir = 1;
      if (s.x > 985) s.dir = -1;
      s.y = Math.max(498, Math.min(745, s.y));
    }
  }
}

function updateReel(game, dt) {
  const fight = game.hooked.species.fight;
  // Holding reels in and loads the line; releasing lets tension fall.
  game.tension += (game.holding ? 52 : -46) * dt;
  game.surgeTimer -= dt;
  if (game.surgeTimer <= 0) {
    game.tension += range(game.rng, 10, 20) * fight; // the fish lunges
    game.surgeTimer = range(game.rng, 1.1, 2.3);
    if (game.bobber) game.splashes.push({ x: game.bobber.x, y: game.bobber.y, n: 10, t: 0 });
    emit(game, 'surge');
  }
  game.tension = Math.max(0, Math.min(112, game.tension));
  const zone = tensionZone(game);
  if (game.tension >= zone.lo && game.tension <= zone.hi) {
    game.fishDist -= (12 + (game.holding ? 5 : 0)) * dt / (0.85 + fight * 0.7);
  } else if (game.tension < zone.lo) {
    game.fishDist -= 3.5 * dt;
  }
  // The fish is dragged toward the dock as distance falls.
  if (game.bobber) {
    const startX = castTarget(game.depth01).x;
    const startY = castTarget(game.depth01).y;
    const k = game.fishDist / 100;
    game.bobber.x = 395 + (startX - 395) * k;
    game.bobber.y = 585 + (startY - 585) * k;
  }
  if (game.holding) {
    game.reelClickTimer -= dt;
    if (game.reelClickTimer <= 0) {
      game.reelClickTimer = 0.13;
      emit(game, 'reelClick');
    }
  }
  game.strainTime = game.tension > 94 ? game.strainTime + dt : 0;
  game.slackTime = game.tension < 9 ? game.slackTime + dt : 0;
  if (game.strainTime > 0.55) return fishEscapes(game, 'The line snapped! Too much tension.');
  if (game.slackTime > 1.15) return fishEscapes(game, 'Slack line — the fish shook the hook.');
  if (game.fishDist <= 0) return landFish(game);
}

export function update(game, dt) {
  game.t += dt;
  if (game.messageT > 0) game.messageT -= dt;
  for (const r of game.ripples) { r.r += 42 * dt; r.alpha -= 0.55 * dt; }
  game.ripples = game.ripples.filter((r) => r.alpha > 0);
  for (const s of game.splashes) s.t += dt;
  game.splashes = game.splashes.filter((s) => s.t < 0.7);
  updateShadows(game, dt);

  const timed = ['aim', 'charge', 'cast', 'wait', 'bite', 'reel'].includes(game.phase);
  if (timed) {
    game.timeLeft -= dt;
    if (game.timeLeft <= 0) {
      game.timeLeft = 0;
      say(game, 'Noon! Time to sell the morning at the fish shop.', 3);
      finishDay(game);
      return;
    }
  }

  switch (game.phase) {
    case 'charge':
      game.power += game.powerDir * dt * 0.95;
      if (game.power >= 1) { game.power = 1; game.powerDir = -1; }
      if (game.power <= 0) { game.power = 0; game.powerDir = 1; }
      break;
    case 'cast': {
      const b = game.bobber;
      b.vy += 900 * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      if (b.y >= b.ty && b.vy > 0) landBobber(game);
      break;
    }
    case 'wait':
      game.waitTimer -= dt;
      if (game.waitTimer <= 0) startBite(game);
      break;
    case 'bite':
      game.biteTimer -= dt;
      if (game.biteTimer <= 0) fishEscapes(game, 'Too slow — it stole the bait!');
      break;
    case 'reel':
      updateReel(game, dt);
      break;
    case 'caught':
    case 'escaped':
      if (game.messageT <= 0) dismissCatch(game);
      break;
    default:
      break;
  }
}

export function snapshot(game) {
  return {
    phase: game.phase,
    caught: game.caught.length,
    coins: totalCoins(game),
    casts: game.casts,
    escapes: game.escapes,
    timeLeft: Math.round(game.timeLeft * 10) / 10,
    tension: Math.round(game.tension),
    fishDist: Math.round(game.fishDist),
    log: game.caught.map((c) => `${c.species.name} ${c.kg}kg ${c.coins}c`),
    soldTotal: game.sold ? game.sold.total : null,
    grade: game.sold ? game.sold.grade : null,
  };
}
