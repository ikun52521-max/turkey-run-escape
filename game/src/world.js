// The farm itself: seeded level layouts (corn, knives, ovens, fences,
// haystacks, the forest gate) and the collision helpers everyone uses.
'use strict';

/** Build one level's layout from its fixed seed. */
function buildLevel(levelIndex) {
  const def = LEVELS[levelIndex];
  const rand = makeSeededRandom(1000 * (levelIndex + 1) + 7);
  const world = {
    def: def,
    levelIndex: levelIndex,
    corn: [],
    knives: [],
    ovens: [],
    fences: [],
    haystacks: [],
    gateX: GATE_X,
    seed: 1000 * (levelIndex + 1) + 7,
  };

  // Corn: scattered in the open field, a few golden ones worth 50.
  for (let i = 0; i < def.cornCount; i++) {
    const x = randomInt(rand, PLAY_LEFT + 60, PLAY_RIGHT - 60);
    const y = randomInt(rand, PLAY_TOP + 90, PLAY_BOTTOM - 120);
    world.corn.push({ x: x, y: y, golden: i % 5 === 0, taken: false, bob: rand() * 6 });
  }

  // Carving knives: each patrols a straight line, glinting as it goes.
  for (let i = 0; i < def.knifeCount; i++) {
    const horizontal = rand() > 0.4;
    const cx = randomInt(rand, 260, 1020);
    const cy = randomInt(rand, 220, 640);
    const range = randomInt(rand, 90, 170);
    world.knives.push({
      cx: cx, cy: cy,
      x: cx, y: cy,
      horizontal: horizontal,
      range: range,
      speed: 130 + levelIndex * 45 + rand() * 40,
      phase: rand() * Math.PI * 2,
      radius: 20,
    });
  }

  // Ovens: glowing hot boxes. Standing in one's heat hurts.
  for (let i = 0; i < def.ovenCount; i++) {
    const x = randomInt(rand, 180, 1060);
    const y = randomInt(rand, 260, 560);
    world.ovens.push({ x: x, y: y, w: 120, h: 84, heatRadius: 92 });
  }

  // Fences and crates: solid rectangles the turkey and farmer bump into.
  for (let i = 0; i < def.fenceCount; i++) {
    const w = randomInt(rand, 90, 190);
    const h = 26;
    const x = randomInt(rand, PLAY_LEFT + 40, PLAY_RIGHT - 40 - w);
    const y = randomInt(rand, PLAY_TOP + 140, PLAY_BOTTOM - 200);
    world.fences.push({ x: x, y: y, w: w, h: h });
  }

  // Haystacks: stand still inside one to hide from the farmer.
  for (let i = 0; i < def.hayCount; i++) {
    const x = randomInt(rand, 160, 1120);
    const y = randomInt(rand, 260, 640);
    world.haystacks.push({ x: x, y: y, radius: 62 });
  }

  return world;
}

/** Circle vs rectangle overlap test. */
function circleHitsRect(cx, cy, radius, rect) {
  const nearestX = clampNumber(cx, rect.x, rect.x + rect.w);
  const nearestY = clampNumber(cy, rect.y, rect.y + rect.h);
  return distanceBetween(cx, cy, nearestX, nearestY) < radius;
}

/** Push a circle out of a rectangle it overlaps; returns true on hit. */
function pushCircleOutOfRect(circle, rect) {
  if (!circleHitsRect(circle.x, circle.y, circle.radius, rect)) return false;
  const nearestX = clampNumber(circle.x, rect.x, rect.x + rect.w);
  const nearestY = clampNumber(circle.y, rect.y, rect.y + rect.h);
  let dx = circle.x - nearestX;
  let dy = circle.y - nearestY;
  let dist = Math.sqrt(dx * dx + dy * dy);
  if (dist === 0) {
    // Center is inside the rectangle: push out along the shortest side.
    const left = circle.x - rect.x;
    const right = rect.x + rect.w - circle.x;
    const top = circle.y - rect.y;
    const bottom = rect.y + rect.h - circle.y;
    const min = Math.min(left, right, top, bottom);
    if (min === left) circle.x = rect.x - circle.radius;
    else if (min === right) circle.x = rect.x + rect.w + circle.radius;
    else if (min === top) circle.y = rect.y - circle.radius;
    else circle.y = rect.y + rect.h + circle.radius;
    return true;
  }
  dx /= dist;
  dy /= dist;
  circle.x = nearestX + dx * circle.radius;
  circle.y = nearestY + dy * circle.radius;
  return true;
}

/** Keep a circle inside the playfield. */
function clampCircleToField(circle) {
  circle.x = clampNumber(circle.x, PLAY_LEFT + circle.radius, PLAY_RIGHT - circle.radius);
  circle.y = clampNumber(circle.y, PLAY_TOP + circle.radius, PLAY_BOTTOM - circle.radius);
}

/** Resolve a circle against every fence in the world. */
function collideWithFences(circle) {
  if (!G.world) return;
  for (const fence of G.world.fences) pushCircleOutOfRect(circle, fence);
}

/** Whether a point is inside any haystack (a hiding spot). */
function pointInHaystack(x, y) {
  if (!G.world) return false;
  for (const hay of G.world.haystacks) {
    if (distanceBetween(x, y, hay.x, hay.y) < hay.radius) return hay;
  }
  return null;
}

/** How far the turkey has run toward freedom, 0 at the start, 1 at the gate. */
function escapeProgress() {
  if (!G.turkey) return 0;
  const total = START_Y - GATE_Y;
  return clampNumber((START_Y - G.turkey.y) / total, 0, 1);
}
