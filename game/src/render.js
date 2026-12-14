// Canvas rendering for Dawnlight Angler: dawn sky, lake, dock, angler, fish,
// HUD, catch log, tension bar, catch card and the fish-shop summary.
// Everything is drawn with paths and gradients; there are no image assets.

import { VIEW, ANGLER, GOAL_COINS, rodTip, castTarget, totalCoins, clockLabel, tensionZone } from './world.js';
import { SPECIES, RARITY_COLORS } from './species.js';

const FONT = 'system-ui, "Segoe UI", Roboto, sans-serif';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function panel(ctx, x, y, w, h, fill = 'rgba(13,34,52,0.88)') {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.35)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 6;
  rr(ctx, x, y, w, h, 16);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.restore();
  rr(ctx, x, y, w, h, 16);
  ctx.strokeStyle = 'rgba(255,214,150,0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();
}

function text(ctx, str, x, y, size, color = '#fff', align = 'left', weight = 700) {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

export function drawFish(ctx, x, y, length, dir, species, angle = 0) {
  const L = length;
  const H = L * 0.42;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(dir, 1);
  // Tail fin
  ctx.beginPath();
  ctx.moveTo(-L * 0.38, 0);
  ctx.lineTo(-L * 0.62, -H * 0.62);
  ctx.quadraticCurveTo(-L * 0.52, 0, -L * 0.62, H * 0.62);
  ctx.closePath();
  ctx.fillStyle = species.fin;
  ctx.fill();
  // Body
  const grad = ctx.createLinearGradient(0, -H / 2, 0, H / 2);
  grad.addColorStop(0, species.body);
  grad.addColorStop(0.62, species.body);
  grad.addColorStop(1, species.belly);
  ctx.beginPath();
  ctx.moveTo(-L * 0.42, 0);
  ctx.quadraticCurveTo(-L * 0.1, -H * 0.62, L * 0.28, -H * 0.34);
  ctx.quadraticCurveTo(L * 0.52, -H * 0.08, L * 0.52, 0);
  ctx.quadraticCurveTo(L * 0.52, H * 0.1, L * 0.28, H * 0.36);
  ctx.quadraticCurveTo(-L * 0.1, H * 0.62, -L * 0.42, 0);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.save();
  ctx.clip();
  if (species.pattern === 'stripes') {
    ctx.fillStyle = 'rgba(120,64,20,0.55)';
    for (let i = 0; i < 4; i++) ctx.fillRect(-L * 0.28 + i * L * 0.17, -H * 0.6, L * 0.07, H * 1.2);
  } else if (species.pattern === 'spots') {
    ctx.fillStyle = 'rgba(90,45,20,0.6)';
    const spots = [[-0.25, -0.15], [-0.05, 0.12], [0.12, -0.2], [0.24, 0.08], [-0.14, 0.22]];
    for (const [sx, sy] of spots) { ctx.beginPath(); ctx.arc(sx * L, sy * H, L * 0.045, 0, 7); ctx.fill(); }
  } else if (species.pattern === 'scales') {
    ctx.strokeStyle = 'rgba(120,90,40,0.5)';
    ctx.lineWidth = Math.max(1.5, L * 0.014);
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.arc(-L * 0.3 + i * L * 0.16, 0, H * 0.42, -1.1, 1.1);
      ctx.stroke();
    }
  } else if (species.pattern === 'patches') {
    ctx.fillStyle = 'rgba(232,120,110,0.75)';
    ctx.beginPath(); ctx.ellipse(-L * 0.12, -H * 0.18, L * 0.16, H * 0.3, 0.4, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(L * 0.22, H * 0.16, L * 0.12, H * 0.24, -0.3, 0, 7); ctx.fill();
  } else if (species.pattern === 'glow') {
    ctx.fillStyle = 'rgba(255,244,170,0.95)';
    for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(-L * 0.3 + i * L * 0.16, H * 0.08, L * 0.035, 0, 7); ctx.fill(); }
    ctx.shadowColor = 'rgba(255,220,120,0.9)';
    ctx.shadowBlur = L * 0.12;
    ctx.beginPath(); ctx.arc(L * 0.34, -H * 0.3, L * 0.05, 0, 7); ctx.fill();
    ctx.shadowBlur = 0;
  }
  ctx.restore();
  // Dorsal + pectoral fins
  ctx.beginPath();
  ctx.moveTo(-L * 0.18, -H * 0.42);
  ctx.quadraticCurveTo(L * 0.02, -H * 0.85, L * 0.18, -H * 0.36);
  ctx.closePath();
  ctx.fillStyle = species.fin;
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(L * 0.08, H * 0.22);
  ctx.quadraticCurveTo(-L * 0.06, H * 0.62, L * 0.2, H * 0.42);
  ctx.closePath();
  ctx.fill();
  if (species.pattern === 'whiskers') {
    ctx.strokeStyle = species.fin;
    ctx.lineWidth = Math.max(2, L * 0.02);
    ctx.beginPath(); ctx.moveTo(L * 0.48, H * 0.12); ctx.quadraticCurveTo(L * 0.72, H * 0.3, L * 0.78, H * 0.05); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(L * 0.48, H * 0.2); ctx.quadraticCurveTo(L * 0.7, H * 0.48, L * 0.8, H * 0.34); ctx.stroke();
  }
  // Gill + eye + mouth
  ctx.strokeStyle = 'rgba(30,40,50,0.35)';
  ctx.lineWidth = Math.max(1.5, L * 0.016);
  ctx.beginPath(); ctx.arc(L * 0.3, 0, H * 0.34, -1.2, 1.2); ctx.stroke();
  ctx.beginPath(); ctx.arc(L * 0.38, -H * 0.14, L * 0.045, 0, 7); ctx.fillStyle = '#fff'; ctx.fill();
  ctx.beginPath(); ctx.arc(L * 0.395, -H * 0.14, L * 0.026, 0, 7); ctx.fillStyle = '#17242e'; ctx.fill();
  ctx.beginPath(); ctx.arc(L * 0.5, H * 0.1, L * 0.035, 0.4, 2.4); ctx.stroke();
  ctx.restore();
}

function drawSky(ctx, game) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.waterY);
  g.addColorStop(0, '#2c4a72');
  g.addColorStop(0.45, '#7d86b8');
  g.addColorStop(0.78, '#f2a56b');
  g.addColorStop(1, '#ffd9a0');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.w, VIEW.waterY);
  // Sun low over the lake
  const sunX = 712;
  const sunY = 336;
  const glow = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 260);
  glow.addColorStop(0, 'rgba(255,236,180,0.95)');
  glow.addColorStop(0.25, 'rgba(255,196,120,0.55)');
  glow.addColorStop(1, 'rgba(255,180,110,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(sunX - 280, sunY - 280, 560, 560);
  ctx.beginPath(); ctx.arc(sunX, sunY, 44, 0, 7); ctx.fillStyle = '#fff3cf'; ctx.fill();
  // Clouds
  ctx.fillStyle = 'rgba(255,226,205,0.75)';
  const clouds = [[180, 130, 1.2], [520, 92, 0.9], [930, 150, 1.35], [1150, 84, 0.8], [330, 210, 0.7]];
  for (const [cx, cy, s] of clouds) {
    const drift = Math.sin(game.t * 0.05 + cx) * 8;
    for (const [ox, oy, r] of [[0, 0, 42], [44, 8, 32], [-46, 10, 30], [8, -18, 30]]) {
      ctx.beginPath(); ctx.ellipse(cx + drift + ox * s, cy + oy * s, r * s * 1.5, r * s * 0.55, 0, 0, 7); ctx.fill();
    }
  }
  // Birds
  ctx.strokeStyle = 'rgba(40,52,78,0.8)';
  ctx.lineWidth = 2.4;
  for (let i = 0; i < 5; i++) {
    const bx = 240 + i * 150 + Math.sin(game.t * 0.4 + i * 2) * 14;
    const by = 150 + (i % 3) * 34 + Math.cos(game.t * 0.7 + i) * 5;
    const flap = Math.sin(game.t * 6 + i * 1.7) * 5;
    ctx.beginPath();
    ctx.moveTo(bx - 13, by + flap);
    ctx.quadraticCurveTo(bx - 4, by - 5, bx, by);
    ctx.quadraticCurveTo(bx + 4, by - 5, bx + 13, by + flap);
    ctx.stroke();
  }
  // Far hills
  ctx.beginPath();
  ctx.moveTo(0, VIEW.waterY);
  ctx.lineTo(0, 372);
  ctx.quadraticCurveTo(220, 292, 470, 356);
  ctx.quadraticCurveTo(700, 300, 940, 362);
  ctx.quadraticCurveTo(1120, 318, 1280, 368);
  ctx.lineTo(1280, VIEW.waterY);
  ctx.closePath();
  ctx.fillStyle = '#4a6486';
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(0, VIEW.waterY);
  ctx.lineTo(0, 408);
  ctx.quadraticCurveTo(300, 344, 620, 402);
  ctx.quadraticCurveTo(920, 352, 1280, 410);
  ctx.lineTo(1280, VIEW.waterY);
  ctx.closePath();
  ctx.fillStyle = '#33506b';
  ctx.fill();
}

function pine(ctx, x, baseY, h, color) {
  ctx.fillStyle = '#4a3626';
  ctx.fillRect(x - 3, baseY - h * 0.16, 6, h * 0.16);
  ctx.fillStyle = color;
  for (let i = 0; i < 3; i++) {
    const w = h * (0.42 - i * 0.1);
    const y = baseY - h * 0.12 - i * h * 0.27;
    ctx.beginPath();
    ctx.moveTo(x - w / 2, y);
    ctx.lineTo(x, y - h * 0.42);
    ctx.lineTo(x + w / 2, y);
    ctx.closePath();
    ctx.fill();
  }
}

function drawWater(ctx, game) {
  const g = ctx.createLinearGradient(0, VIEW.waterY, 0, VIEW.h);
  g.addColorStop(0, '#e8a877');
  g.addColorStop(0.12, '#5d8aa8');
  g.addColorStop(0.45, '#2e6b8c');
  g.addColorStop(1, '#17455f');
  ctx.fillStyle = g;
  ctx.fillRect(0, VIEW.waterY, VIEW.w, VIEW.h - VIEW.waterY);
  // Sun glitter path
  for (let i = 0; i < 46; i++) {
    const y = VIEW.waterY + 10 + i * 7.4;
    const spread = 26 + i * 3.4;
    const wob = Math.sin(game.t * 2.1 + i * 1.93) * spread * 0.5;
    const len = 18 + ((i * 37) % 46);
    ctx.strokeStyle = `rgba(255,${205 - i * 2},140,${0.55 - i * 0.009})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(712 + wob - len / 2, y);
    ctx.lineTo(712 + wob + len / 2, y);
    ctx.stroke();
  }
  // Wavelets
  ctx.strokeStyle = 'rgba(210,240,250,0.28)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 34; i++) {
    const x = ((i * 173) % 1240) + 20 + Math.sin(game.t * 1.3 + i * 2.4) * 10;
    const y = VIEW.waterY + 26 + ((i * 89) % 300);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 16, y - 4, x + 32, y);
    ctx.stroke();
  }
  // Fish shadows under the surface
  for (const s of game.shadows) {
    ctx.save();
    ctx.globalAlpha = 0.34;
    drawFish(ctx, s.x, s.y, s.size, s.dir,
      { ...s.species, body: '#123a4e', belly: '#123a4e', fin: '#0d2f40', pattern: 'plain' },
      Math.sin(s.wobble) * 0.08);
    ctx.restore();
  }
  // Lily pads + reeds near the dock
  for (const [x, y, r] of [[420, 716, 30], [486, 744, 22], [905, 724, 26], [962, 756, 19]]) {
    ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.36, 0, 0.35, Math.PI * 2 - 0.35); ctx.lineTo(x, y); ctx.closePath();
    ctx.fillStyle = '#3f8a5c'; ctx.fill();
    ctx.beginPath(); ctx.arc(x + r * 0.3, y - 4, 5, 0, 7); ctx.fillStyle = '#ffb7c9'; ctx.fill();
  }
  ctx.strokeStyle = '#2f6e4a';
  ctx.lineWidth = 4;
  for (let i = 0; i < 9; i++) {
    const x = 368 + i * 9;
    const sway = Math.sin(game.t * 1.6 + i) * 5;
    ctx.beginPath();
    ctx.moveTo(x, 640 + (i % 3) * 22);
    ctx.quadraticCurveTo(x + sway, 560, x + sway * 1.6, 508 + (i % 4) * 14);
    ctx.stroke();
  }
  // Ripples + splashes
  for (const r of game.ripples) {
    ctx.beginPath();
    ctx.ellipse(r.x, r.y, r.r, r.r * 0.34, 0, 0, 7);
    ctx.strokeStyle = `rgba(230,250,255,${Math.max(0, r.alpha)})`;
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }
  for (const s of game.splashes) {
    ctx.fillStyle = 'rgba(235,250,255,0.9)';
    for (let i = 0; i < s.n; i++) {
      const a = (i / s.n) * Math.PI - Math.PI;
      const px = s.x + Math.cos(a) * 46 * s.t * 1.6;
      const py = s.y - Math.abs(Math.sin(a)) * 74 * s.t + 130 * s.t * s.t;
      ctx.beginPath(); ctx.arc(px, py, 3.2, 0, 7); ctx.fill();
    }
  }
}

function drawDockAndAngler(ctx, game) {
  // Shoreline pines behind the dock
  for (let i = 0; i < 7; i++) pine(ctx, 26 + i * 52, 470, 118 + (i % 3) * 34, '#274d3d');
  pine(ctx, 1216, 472, 132, '#274d3d');
  pine(ctx, 1264, 470, 104, '#2e5a45');
  // Dock planks + posts
  ctx.fillStyle = '#6d4c30';
  ctx.fillRect(0, 512, 368, 16);
  ctx.fillStyle = '#7d5a39';
  for (let x = 4; x < 368; x += 46) ctx.fillRect(x, 508, 40, 10);
  ctx.fillStyle = '#54391f';
  for (const x of [36, 150, 262, 344]) ctx.fillRect(x, 524, 14, 92);
  // Bucket + tackle box on the dock
  ctx.fillStyle = '#b8543f';
  ctx.beginPath(); ctx.moveTo(196, 478); ctx.lineTo(238, 478); ctx.lineTo(232, 510); ctx.lineTo(202, 510); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8f3d2c'; ctx.fillRect(194, 472, 46, 9);
  ctx.fillStyle = '#2e6b8c'; rr(ctx, 118, 482, 58, 28, 5); ctx.fill();
  ctx.fillStyle = '#ffd94d'; ctx.fillRect(140, 482, 14, 8);
  // Landing net leaning on a post
  ctx.strokeStyle = '#8a6a44'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(356, 512); ctx.lineTo(392, 446); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(398, 432, 24, 30, 0.5, 0, 7);
  ctx.strokeStyle = '#cfd8dc'; ctx.lineWidth = 3; ctx.stroke();

  const a = ANGLER;
  const lean = game.phase === 'reel' ? -6 : game.phase === 'charge' ? 7 : 0;
  // Legs + boots
  ctx.strokeStyle = '#33475e'; ctx.lineWidth = 15; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(a.x + lean * 0.4, 462); ctx.lineTo(a.x - 14, 506); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(a.x + lean * 0.4, 462); ctx.lineTo(a.x + 20, 506); ctx.stroke();
  ctx.fillStyle = '#26313d';
  ctx.fillRect(a.x - 28, 502, 26, 10);
  ctx.fillRect(a.x + 8, 502, 28, 10);
  // Jacket torso
  ctx.beginPath();
  ctx.moveTo(a.x - 24 + lean, 398);
  ctx.quadraticCurveTo(a.x + 26 + lean, 392, a.x + 24 + lean * 0.4, 466);
  ctx.lineTo(a.x - 20, 466);
  ctx.quadraticCurveTo(a.x - 28 + lean, 428, a.x - 24 + lean, 398);
  ctx.closePath();
  ctx.fillStyle = '#1f7a6d'; ctx.fill();
  ctx.fillStyle = '#f2a541'; ctx.fillRect(a.x - 22 + lean * 0.7, 452, 44, 9); // belt stripe
  // Head + hat + scarf
  ctx.beginPath(); ctx.arc(a.x + 4 + lean, 372, 21, 0, 7); ctx.fillStyle = '#f2c49b'; ctx.fill();
  ctx.beginPath(); ctx.arc(a.x + 13 + lean, 370, 3, 0, 7); ctx.fillStyle = '#26313d'; ctx.fill();
  ctx.fillStyle = '#e2703a';
  ctx.beginPath(); ctx.ellipse(a.x + 4 + lean, 356, 34, 9, -0.06, 0, 7); ctx.fill();
  rr(ctx, a.x - 16 + lean, 330, 42, 28, 9); ctx.fill();
  ctx.fillStyle = '#c94f2e'; ctx.fillRect(a.x - 16 + lean, 348, 42, 8);
  ctx.fillStyle = '#ffd94d';
  rr(ctx, a.x - 14 + lean, 390, 38, 13, 6); ctx.fill();
  // Arm to the rod grip
  ctx.strokeStyle = '#1f7a6d'; ctx.lineWidth = 13;
  ctx.beginPath(); ctx.moveTo(a.x + 14 + lean, 412); ctx.lineTo(a.handX, a.handY); ctx.stroke();
  ctx.beginPath(); ctx.arc(a.handX, a.handY, 8, 0, 7); ctx.fillStyle = '#f2c49b'; ctx.fill();

  // Rod (bends under tension) + reel
  const bend = game.phase === 'reel' ? game.tension * 0.22 : game.phase === 'charge' ? -game.power * 16 : 0;
  const tip = rodTip(game.aimAngle);
  const bentTip = { x: tip.x - bend * 0.4, y: tip.y + bend };
  ctx.strokeStyle = '#5a3d24'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(a.handX - 26, a.handY + 16); ctx.lineTo(a.handX + 8, a.handY - 6); ctx.stroke();
  ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(a.handX, a.handY);
  ctx.quadraticCurveTo((a.handX + bentTip.x) / 2, (a.handY + bentTip.y) / 2 - 6, bentTip.x, bentTip.y);
  ctx.stroke();
  ctx.beginPath(); ctx.arc(a.handX + 2, a.handY + 14, 10, 0, 7);
  ctx.fillStyle = '#cfd8dc'; ctx.fill();
  ctx.strokeStyle = '#546e7a'; ctx.lineWidth = 2.5; ctx.stroke();
  return bentTip;
}

function drawLineAndBobber(ctx, game, tip) {
  const b = game.bobber;
  if (!b) return;
  const inReel = game.phase === 'reel';
  const fishLeap = inReel ? Math.max(0, Math.sin(game.t * 3.1)) * 46 : 0;
  const endX = b.x;
  const endY = inReel ? b.y - 14 - fishLeap : b.y;
  // The line, sagging when slack and straight when taut
  const taut = inReel || game.phase === 'bite';
  ctx.strokeStyle = taut ? 'rgba(255,255,255,0.95)' : 'rgba(255,255,255,0.65)';
  ctx.lineWidth = taut ? 2.6 : 2;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo((tip.x + endX) / 2, Math.max(tip.y, endY) + (taut ? 6 : 52), endX, endY);
  ctx.stroke();

  if (inReel && game.hooked) {
    // The hooked fish, thrashing at the end of the line
    const size = game.hooked.species.length * 0.92;
    const angle = -0.55 + Math.sin(game.t * 5.2) * 0.28;
    drawFish(ctx, endX - 6, endY + 6, size, -1, game.hooked.species, angle);
    ctx.fillStyle = 'rgba(235,250,255,0.9)';
    for (let i = 0; i < 7; i++) {
      const px = b.x + Math.sin(game.t * 9 + i * 2.4) * 34;
      const py = b.y - Math.abs(Math.cos(game.t * 7 + i)) * 26;
      ctx.beginPath(); ctx.arc(px, py, 3, 0, 7); ctx.fill();
    }
  } else if (game.phase !== 'cast') {
    // Bobber riding the water
    const bobY = b.y + Math.sin(game.t * 2.6) * 3 + (game.phase === 'bite' ? 7 : 0);
    ctx.beginPath(); ctx.ellipse(b.x, bobY + 8, 17, 5, 0, 0, 7);
    ctx.strokeStyle = 'rgba(230,250,255,0.7)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath(); ctx.arc(b.x, bobY, 10, Math.PI, 0); ctx.fillStyle = '#e8483f'; ctx.fill();
    ctx.beginPath(); ctx.arc(b.x, bobY, 10, 0, Math.PI); ctx.fillStyle = '#ffffff'; ctx.fill();
    ctx.fillStyle = '#26313d'; ctx.fillRect(b.x - 1.6, bobY - 24, 3.2, 15);
    ctx.beginPath(); ctx.arc(b.x, bobY - 26, 4.5, 0, 7); ctx.fillStyle = '#ffd94d'; ctx.fill();
  } else {
    ctx.beginPath(); ctx.arc(b.x, b.y, 8, 0, 7); ctx.fillStyle = '#e8483f'; ctx.fill();
    ctx.beginPath(); ctx.arc(b.x, b.y, 8, 0, Math.PI); ctx.fillStyle = '#fff'; ctx.fill();
  }

  if (game.phase === 'bite') {
    const pulse = 1 + Math.sin(game.t * 14) * 0.12;
    ctx.save();
    ctx.translate(b.x + 34, b.y - 58);
    ctx.scale(pulse, pulse);
    ctx.beginPath(); ctx.arc(0, 0, 27, 0, 7);
    ctx.fillStyle = '#ffd94d'; ctx.fill();
    ctx.strokeStyle = '#c94f2e'; ctx.lineWidth = 4; ctx.stroke();
    text(ctx, '!', 0, 2, 40, '#c94f2e', 'center', 900);
    ctx.restore();
  }
}

function drawAimGuide(ctx, game, tip) {
  if (game.phase !== 'aim' && game.phase !== 'charge') return;
  const power = game.phase === 'charge' ? game.power : 0.55;
  const target = castTarget(power);
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (let i = 1; i <= 12; i++) {
    const k = i / 13;
    const x = tip.x + (target.x - tip.x) * k;
    const y = tip.y + (target.y - tip.y) * k - Math.sin(k * Math.PI) * 150;
    ctx.beginPath(); ctx.arc(x, y, 3.4, 0, 7); ctx.fill();
  }
  ctx.beginPath(); ctx.ellipse(target.x, target.y, 30, 10, 0, 0, 7);
  ctx.strokeStyle = 'rgba(255,217,77,0.95)'; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, game.depthLabel || (power > 0.72 ? 'DEEP · rare fish' : power > 0.4 ? 'MID WATER' : 'SHALLOWS'), target.x, target.y - 30, 17, '#ffe9a8', 'center');
  if (game.phase === 'charge') {
    const x = 430; const y = 700; const w = 420;
    panel(ctx, x - 16, y - 34, w + 32, 66);
    text(ctx, 'CAST POWER', x, y - 14, 17, '#ffd9a0');
    rr(ctx, x, y + 2, w, 16, 8); ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fill();
    const grad = ctx.createLinearGradient(x, 0, x + w, 0);
    grad.addColorStop(0, '#8fe3a8'); grad.addColorStop(0.65, '#ffd94d'); grad.addColorStop(1, '#ff7a59');
    rr(ctx, x, y + 2, w * game.power, 16, 8); ctx.fillStyle = grad; ctx.fill();
  }
}

function drawHud(ctx, game) {
  ctx.fillStyle = 'rgba(10,28,44,0.92)';
  ctx.fillRect(0, 0, VIEW.w, 62);
  ctx.fillStyle = '#f2a541';
  ctx.fillRect(0, 62, VIEW.w, 3);
  text(ctx, 'DAWNLIGHT ANGLER', 22, 32, 27, '#ffe9c4', 'left', 900);
  text(ctx, 'one lake · one morning', 24, 52, 13, '#9fc6d8', 'left', 600);
  const coins = totalCoins(game);
  const items = [
    [`CLOCK  ${clockLabel(game)}`, 348],
    [`CAUGHT  ${game.caught.length}`, 540],
    [`VALUE  ${coins} coins`, 712],
  ];
  for (const [label, x] of items) {
    rr(ctx, x, 12, 168, 40, 10);
    ctx.fillStyle = 'rgba(255,255,255,0.1)'; ctx.fill();
    text(ctx, label, x + 84, 33, 19, '#ffffff', 'center');
  }
  // Goal progress
  text(ctx, `GOAL ${GOAL_COINS}c`, 910, 22, 15, '#ffd9a0', 'left');
  rr(ctx, 910, 34, 170, 13, 6); ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.fill();
  rr(ctx, 910, 34, 170 * Math.min(1, coins / GOAL_COINS), 13, 6);
  ctx.fillStyle = coins >= GOAL_COINS ? '#8fe3a8' : '#ffd94d'; ctx.fill();
  text(ctx, game.phase === 'shop' ? 'DAY SOLD' : `${Math.ceil(game.timeLeft)}s left`, 1120, 32, 19, '#ffe9c4', 'left');
}

function drawLogPanel(ctx, game) {
  const x = 1016; const y = 78; const w = 250; const h = 560;
  panel(ctx, x, y, w, h);
  text(ctx, 'CATCH LOG', x + 20, y + 28, 22, '#ffe9c4', 'left', 900);
  text(ctx, `${game.caught.length} counted`, x + w - 18, y + 28, 14.5, '#9fc6d8', 'right', 600);
  ctx.fillStyle = 'rgba(255,217,150,0.5)';
  ctx.fillRect(x + 18, y + 50, w - 36, 2);
  const rows = game.caught.slice(-9);
  if (rows.length === 0) {
    text(ctx, 'No fish yet.', x + 20, y + 88, 18, '#cfe3ee');
    text(ctx, 'Cast far for rare fish,', x + 20, y + 118, 16, '#9fc6d8', 'left', 600);
    text(ctx, 'close for easy ones.', x + 20, y + 142, 16, '#9fc6d8', 'left', 600);
  }
  rows.forEach((c, i) => {
    const ry = y + 84 + i * 44;
    const isLast = game.caught.length - rows.length + i === game.caught.length - 1;
    if (isLast && (game.phase === 'caught' || game.phase === 'reel')) {
      rr(ctx, x + 10, ry - 19, w - 20, 40, 9);
      ctx.fillStyle = 'rgba(255,217,77,0.2)'; ctx.fill();
    }
    drawFish(ctx, x + 38, ry, 44, 1, c.species);
    text(ctx, c.species.name, x + 72, ry - 8, 16.5, '#ffffff');
    text(ctx, `${c.kg.toFixed(1)} kg · ${c.species.rarity}`, x + 72, ry + 12, 13.5, RARITY_COLORS[c.species.rarity], 'left', 600);
    text(ctx, `${c.coins}c`, x + w - 18, ry, 18, '#ffd94d', 'right');
  });
  // Day's worth footer
  const fy = y + h - 74;
  ctx.fillStyle = 'rgba(255,217,150,0.5)';
  ctx.fillRect(x + 18, fy - 14, w - 36, 2);
  text(ctx, "DAY'S WORTH", x + 20, fy + 2, 15, '#9fc6d8');
  text(ctx, `${totalCoins(game)} coins`, x + 20, fy + 30, 27, '#ffd94d', 'left', 900);
  text(ctx, game.phase === 'shop' ? 'Sold at the dock shop' : 'Press E to sell at the shop', x + 20, fy + 56, 13, '#9fc6d8', 'left', 600);
}

function drawTension(ctx, game) {
  if (game.phase !== 'reel' || !game.hooked) return;
  const x = 400; const y = 694; const w = 560;
  panel(ctx, x - 18, y - 44, w + 36, 104);
  text(ctx, `LINE TENSION — ${game.hooked.species.name} ${game.hooked.kg.toFixed(1)} kg`, x, y - 22, 18, '#ffe9c4');
  text(ctx, game.holding ? 'REELING…' : 'HOLD Space / mouse to reel', x + w, y - 22, 16, '#8fe3a8', 'right');
  const zone = tensionZone(game);
  rr(ctx, x, y, w, 22, 11); ctx.fillStyle = '#7a2e2e'; ctx.fill();
  rr(ctx, x + (w * zone.lo) / 100, y, (w * (zone.hi - zone.lo)) / 100, 22, 6);
  ctx.fillStyle = '#3fae62'; ctx.fill();
  rr(ctx, x + w * 0.94, y, w * 0.06, 22, 6); ctx.fillStyle = '#e8483f'; ctx.fill();
  const mx = x + (w * Math.min(100, game.tension)) / 100;
  ctx.beginPath();
  ctx.moveTo(mx, y - 7); ctx.lineTo(mx - 9, y - 20); ctx.lineTo(mx + 9, y - 20); ctx.closePath();
  ctx.fillStyle = '#fff'; ctx.fill();
  ctx.fillRect(mx - 2, y - 4, 4, 30);
  // Distance to net
  text(ctx, 'FISH', x, y + 42, 14, '#9fc6d8');
  rr(ctx, x + 52, y + 35, w - 120, 13, 6); ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.fill();
  rr(ctx, x + 52, y + 35, (w - 120) * (1 - game.fishDist / 100), 13, 6);
  ctx.fillStyle = '#7cc7ff'; ctx.fill();
  text(ctx, 'NET', x + w, y + 42, 14, '#9fc6d8', 'right');
}

function drawMessage(ctx, game) {
  if (!game.message || game.messageT <= 0) return;
  if (game.phase === 'caught' || game.phase === 'shop' || game.phase === 'title') return;
  ctx.font = `800 25px ${FONT}`;
  const w = ctx.measureText(game.message).width + 52;
  panel(ctx, (980 - w) / 2 + 20, 84, w, 52, 'rgba(13,34,52,0.85)');
  text(ctx, game.message, 510, 111, 25, '#fff3cf', 'center', 800);
}

function drawCaughtCard(ctx, game) {
  if (game.phase !== 'caught' || !game.lastCatch) return;
  const c = game.lastCatch;
  const x = 330; const y = 168; const w = 420; const h = 330;
  panel(ctx, x, y, w, h, 'rgba(11,40,58,0.95)');
  text(ctx, 'CAUGHT!', x + w / 2, y + 42, 40, '#ffd94d', 'center', 900);
  // Splash ring behind the fish
  ctx.beginPath(); ctx.ellipse(x + w / 2, y + 158, 150, 52, 0, 0, 7);
  ctx.fillStyle = 'rgba(84,160,196,0.35)'; ctx.fill();
  drawFish(ctx, x + w / 2, y + 150, Math.min(250, c.species.length * 1.9), 1, c.species, -0.12);
  text(ctx, c.species.name, x + w / 2, y + 232, 31, '#ffffff', 'center', 900);
  text(ctx, `${c.species.rarity.toUpperCase()} · ${c.kg.toFixed(1)} kg · worth ${c.coins} coins`, x + w / 2, y + 266, 19, RARITY_COLORS[c.species.rarity], 'center');
  text(ctx, `Counted in the log — ${game.caught.length} fish · ${totalCoins(game)} coins`, x + w / 2, y + 298, 17, '#cfe3ee', 'center', 600);
}

function drawTitle(ctx, game) {
  if (game.phase !== 'title' && !game.showHelp) return;
  const x = 356; const y = 96; const w = 620; const h = 560;
  panel(ctx, x, y, w, h, 'rgba(11,34,52,0.94)');
  text(ctx, 'DAWNLIGHT ANGLER', x + w / 2, y + 52, 44, '#ffe9c4', 'center', 900);
  text(ctx, 'One lake, one morning: fill the log, sell the day.', x + w / 2, y + 92, 19, '#cfe3ee', 'center', 600);
  const steps = [
    ['1  AIM + CAST', 'Mouse aims · hold Space / mouse to charge, release to cast'],
    ['2  HOOK THE BITE', 'When the ! pops, press Space or click — fast!'],
    ['3  REEL WITH TENSION', 'Hold to reel, release to ease: keep the marker green'],
    ['4  SELL THE DAY', 'E sells at the dock shop · goal 400 coins by noon'],
  ];
  steps.forEach(([head, body], i) => {
    const sy = y + 140 + i * 58;
    text(ctx, head, x + 42, sy, 20, '#ffd94d');
    text(ctx, body, x + 42, sy + 26, 16.5, '#e6f2f8', 'left', 600);
  });
  text(ctx, 'IN THE LAKE', x + 42, y + 392, 16, '#9fc6d8');
  SPECIES.forEach((s, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const sx = x + 42 + col * 300;
    const sy = y + 424 + row * 30;
    drawFish(ctx, sx + 24, sy, 42, 1, s);
    text(ctx, s.name, sx + 56, sy, 15.5, RARITY_COLORS[s.rarity], 'left', 700);
  });
  const pulse = 0.75 + Math.sin(game.t * 4) * 0.25;
  ctx.save();
  ctx.globalAlpha = pulse;
  text(ctx, game.phase === 'title' ? 'Press ENTER or click to start fishing' : 'Press H to close help', x + w / 2, y + h - 26, 21, '#8fe3a8', 'center', 900);
  ctx.restore();
}

function drawShop(ctx, game) {
  if (game.phase !== 'shop' || !game.sold) return;
  const s = game.sold;
  const x = 286; const y = 92; const w = 700; const h = 600;
  panel(ctx, x, y, w, h, 'rgba(24,36,30,0.96)');
  text(ctx, 'DOCK FISH SHOP', x + w / 2, y + 46, 38, '#ffe9c4', 'center', 900);
  text(ctx, "The morning's catch, sold:", x + w / 2, y + 84, 19, '#cfe3ee', 'center', 600);
  // Grade badge
  ctx.beginPath(); ctx.arc(x + w - 72, y + 62, 36, 0, 7);
  ctx.fillStyle = '#ffd94d'; ctx.fill();
  ctx.strokeStyle = '#c98a1f'; ctx.lineWidth = 4; ctx.stroke();
  text(ctx, s.grade, x + w - 72, y + 64, 38, '#7a4d00', 'center', 900);
  text(ctx, 'GRADE', x + w - 72, y + 112, 12, '#ffd9a0', 'center');
  if (s.rows.length === 0) {
    text(ctx, 'An empty net today — the lake keeps its secrets.', x + w / 2, y + 220, 21, '#e6f2f8', 'center');
  }
  s.rows.slice(0, 6).forEach((row, i) => {
    const ry = y + 168 + i * 48;
    drawFish(ctx, x + 84, ry, 74, 1, row.species);
    text(ctx, `${row.species.name} × ${row.count}`, x + 142, ry, 21, '#ffffff');
    text(ctx, `${row.kg.toFixed(1)} kg`, x + w - 190, ry, 19, '#cfe3ee', 'right', 600);
    text(ctx, `${row.coins}c`, x + w - 56, ry, 22, '#ffd94d', 'right');
  });
  const ty = y + h - 148;
  ctx.fillStyle = 'rgba(255,217,150,0.5)';
  ctx.fillRect(x + 44, ty - 30, w - 88, 2);
  text(ctx, `TOTAL  ${game.caught.length} fish`, x + 48, ty + 6, 23, '#ffffff');
  text(ctx, `${s.total} coins`, x + w - 48, ty + 8, 36, '#ffd94d', 'right', 900);
  text(ctx, s.best ? `Best fish: ${s.best.species.name} · ${s.best.kg.toFixed(1)} kg · ${s.best.coins}c` : 'Best fish: —',
    x + 48, ty + 48, 18, '#cfe3ee', 'left', 600);
  text(ctx, s.total >= GOAL_COINS ? `Goal reached: ${GOAL_COINS} coins by noon!` : `Goal was ${GOAL_COINS} coins — cast deeper tomorrow.`,
    x + 48, ty + 78, 18, s.total >= GOAL_COINS ? '#8fe3a8' : '#ffb59d', 'left', 700);
  text(ctx, 'Press R or click to fish a new morning', x + w / 2, y + h - 24, 19, '#8fe3a8', 'center', 800);
}

function drawHints(ctx, game) {
  ctx.fillStyle = 'rgba(10,28,44,0.82)';
  ctx.fillRect(0, 758, VIEW.w, 42);
  const hints = {
    title: 'ENTER / click — start    H — help    M — mute',
    aim: 'Mouse — aim    HOLD Space / mouse — charge cast    E — sell day    H — help',
    charge: 'Release to cast! Farther = deeper water = rarer fish',
    cast: '…',
    wait: 'Watch the bobber… get ready to hook',
    bite: 'BITE! Space / click NOW to hook!',
    reel: 'HOLD Space / mouse — reel in    RELEASE — ease tension    Keep the marker in the green',
    caught: 'Space / click — cast again',
    escaped: 'Space / click — cast again',
    shop: 'R / click — new morning',
  };
  text(ctx, hints[game.phase] || '', 24, 780, 17, '#d9ecf5', 'left', 600);
  text(ctx, `casts ${game.casts} · escaped ${game.escapes}`, VIEW.w - 24, 780, 15, '#9fc6d8', 'right', 600);
}

export function render(ctx, game) {
  drawSky(ctx, game);
  drawWater(ctx, game);
  const tip = drawDockAndAngler(ctx, game);
  drawAimGuide(ctx, game, tip);
  drawLineAndBobber(ctx, game, tip);
  drawHud(ctx, game);
  drawLogPanel(ctx, game);
  drawTension(ctx, game);
  drawMessage(ctx, game);
  drawCaughtCard(ctx, game);
  drawTitle(ctx, game);
  drawShop(ctx, game);
  drawHints(ctx, game);
}
