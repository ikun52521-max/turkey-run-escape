// Seeded randomness for Turkey Run: every level is generated from a fixed
// seed, so the same level always builds the same farm, knives and corn.
'use strict';

/** A tiny deterministic PRNG (mulberry32). */
function makeSeededRandom(seed) {
  let a = seed >>> 0;
  return function nextRandom() {
    a |= 0;
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Integer in [min, max] from a seeded random function. */
function randomInt(rand, min, max) {
  return min + Math.floor(rand() * (max - min + 1));
}

/** Pick one element of an array from a seeded random function. */
function randomPick(rand, list) {
  return list[Math.floor(rand() * list.length)];
}

/** Clamp a number into [min, max]. */
function clampNumber(value, min, max) {
  return value < min ? min : value > max ? max : value;
}

/** Distance between two points. */
function distanceBetween(ax, ay, bx, by) {
  const dx = ax - bx;
  const dy = ay - by;
  return Math.sqrt(dx * dx + dy * dy);
}
