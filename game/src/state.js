// Shared game state for Turkey Run: one object every module reads and
// writes, so the loop, the player, the farmer and the renderer agree.
'use strict';

const GAME_WIDTH = 1280;
const GAME_HEIGHT = 800;
const HUD_HEIGHT = 64;
const PLAY_TOP = 118;
const PLAY_BOTTOM = 772;
const PLAY_LEFT = 36;
const PLAY_RIGHT = 1244;
const START_Y = 700;
const GATE_Y = 118;
const GATE_X = 640;
const GATE_HALF_WIDTH = 78;

const LEVELS = [
  { name: 'Farmyard', sub: 'Level 1 — dodge the fences, mind the knives', farmerSpeed: 168, knifeCount: 2, ovenCount: 0, fenceCount: 5, hayCount: 2, cornCount: 14 },
  { name: 'Barn', sub: 'Level 2 — the farmer is faster, the barn is tighter', farmerSpeed: 196, knifeCount: 3, ovenCount: 1, fenceCount: 7, hayCount: 3, cornCount: 16 },
  { name: 'Kitchen', sub: 'Level 3 — ovens roar, knives fly, run for the trees!', farmerSpeed: 224, knifeCount: 4, ovenCount: 3, fenceCount: 6, hayCount: 2, cornCount: 18 },
];

/** The whole mutable game state. */
const G = {
  canvas: null,
  ctx: null,
  // 'title' | 'intro' | 'playing' | 'caught' | 'escaped' | 'levelclear'
  state: 'title',
  levelIndex: 0,
  score: 0,
  cornCollected: 0,
  lives: 3,
  bestScore: 0,
  runTime: 0,
  levelTime: 0,
  introTime: 0,
  endTime: 0,
  message: '',
  messageTime: 0,
  muted: false,
  shotMode: null,
  particles: [],
  floaters: [],
  turkey: null,
  farmer: null,
  world: null,
};

/** Show a short banner message in the middle of the screen. */
function showBanner(text, seconds) {
  G.message = text;
  G.messageTime = seconds;
}

/** Add a floating score popup at a world position. */
function addFloater(x, y, text, color) {
  G.floaters.push({ x: x, y: y, text: text, color: color || '#fff3c4', life: 1.1, maxLife: 1.1 });
}

/** Spawn a burst of feathers at a world position. */
function spawnFeathers(x, y, count, color) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 40 + Math.random() * 140;
    G.particles.push({
      x: x, y: y,
      vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 40,
      life: 0.7 + Math.random() * 0.6, maxLife: 1.3,
      size: 3 + Math.random() * 5, color: color || '#8a5a2b', spin: Math.random() * 6 - 3, angle: Math.random() * 6,
    });
  }
}

/** Advance and cull particles and floating texts. */
function updateParticles(dt) {
  for (let i = G.particles.length - 1; i >= 0; i--) {
    const p = G.particles[i];
    p.life -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 160 * dt;
    p.angle += p.spin * dt;
    if (p.life <= 0) G.particles.splice(i, 1);
  }
  for (let i = G.floaters.length - 1; i >= 0; i--) {
    const f = G.floaters[i];
    f.life -= dt;
    f.y -= 34 * dt;
    if (f.life <= 0) G.floaters.splice(i, 1);
  }
}
