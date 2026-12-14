// Deterministic screenshot presets: ?shot=cover|start|play|catch|end&seed=N
// Each preset builds a real mid-game state through the same rules the player
// uses (casts, catches, log entries, shop totals), then freezes the clock so
// the render is identical every time.

import { SPECIES } from './species.js';
import { startDay, finishDay, castTarget } from './world.js';

function entry(id, kg, coins) {
  return { species: SPECIES.find((s) => s.id === id), kg, coins };
}

const MORNING_LOG = [
  entry('perch', 0.7, 15),
  entry('trout', 1.4, 48),
  entry('minnow', 0.3, 4),
  entry('carp', 2.6, 78),
];

export function applyShotPreset(game, shot) {
  game.t = 12.4;
  if (shot === 'start') {
    game.phase = 'title';
    return true;
  }
  startDay(game);
  game.events.length = 0;

  if (shot === 'play') {
    // The bite moment: bobber down, fish under it, log already counting.
    game.caught = MORNING_LOG.slice(0, 2);
    game.casts = 3;
    game.timeLeft = 128;
    game.depth01 = 0.62;
    const target = castTarget(game.depth01);
    game.bobber = { x: target.x, y: target.y, vx: 0, vy: 0, tx: target.x, ty: target.y };
    game.hooked = entry('trout', 1.6, 54);
    game.phase = 'bite';
    game.biteTimer = 0.8;
    game.message = 'BITE! Hook it — Space or click!';
    game.messageT = 5;
    game.ripples.push({ x: target.x, y: target.y, r: 34, alpha: 0.9 });
    game.ripples.push({ x: target.x, y: target.y, r: 62, alpha: 0.55 });
    const near = game.shadows[0];
    near.x = target.x - 46; near.y = target.y + 30; near.dir = 1; near.size = 88;
    return true;
  }

  if (shot === 'cover') {
    // Cover action: a Pearl Koi leaping on a taut line, tension in the green,
    // four fish already counted in the log.
    game.caught = MORNING_LOG.slice();
    game.casts = 6;
    game.escapes = 1;
    game.timeLeft = 96;
    game.depth01 = 0.82;
    game.hooked = entry('koi', 1.8, 153);
    game.phase = 'reel';
    game.tension = 57;
    game.fishDist = 38;
    game.holding = true;
    const start = castTarget(game.depth01);
    const k = game.fishDist / 100;
    game.bobber = {
      x: 395 + (start.x - 395) * k,
      y: 585 + (start.y - 585) * k,
      vx: 0, vy: 0, tx: start.x, ty: start.y,
    };
    game.t = 12.4; // sin(t*3.1) near its peak: fish clear of the water
    game.message = 'Hooked! Keep tension in the green zone.';
    game.messageT = 5;
    game.splashes.push({ x: game.bobber.x, y: game.bobber.y, n: 12, t: 0.28 });
    return true;
  }

  if (shot === 'catch') {
    game.caught = [...MORNING_LOG, entry('koi', 1.8, 153)];
    game.lastCatch = game.caught[game.caught.length - 1];
    game.hooked = game.lastCatch;
    game.casts = 7;
    game.timeLeft = 88;
    game.phase = 'caught';
    game.messageT = 9;
    return true;
  }

  if (shot === 'end') {
    game.caught = [
      ...MORNING_LOG,
      entry('koi', 1.8, 153),
      entry('perch', 0.5, 11),
      entry('catfish', 3.4, 150),
    ];
    game.casts = 11;
    game.escapes = 2;
    game.timeLeft = 0;
    finishDay(game);
    game.events.length = 0;
    return true;
  }

  return false;
}
