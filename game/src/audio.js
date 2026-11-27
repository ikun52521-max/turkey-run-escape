// WebAudio sound effects for Turkey Run: every sound is a synthesized
// beep, chirp or squawk — no audio files, no network.
'use strict';

let audioContext = null;

/** Create (or reuse) the AudioContext after a user gesture. */
function ensureAudioContext() {
  if (audioContext) {
    if (audioContext.state === 'suspended') audioContext.resume();
    return audioContext;
  }
  try {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    audioContext = new Ctor();
  } catch (err) {
    audioContext = null;
  }
  return audioContext;
}

/** Play one short oscillator tone. */
function playTone(freq, duration, type, volume, slideTo) {
  if (G.muted) return;
  const ctx = ensureAudioContext();
  if (!ctx) return;
  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), ctx.currentTime + duration);
    gain.gain.setValueAtTime(volume || 0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration + 0.02);
  } catch (err) {
    // Sound is garnish: never let it break the game.
  }
}

/** The turkey's happy gobble: three quick descending clucks. */
function soundGobble() {
  playTone(520, 0.09, 'square', 0.08, 380);
  setTimeout(function () { playTone(480, 0.09, 'square', 0.08, 340); }, 90);
  setTimeout(function () { playTone(620, 0.14, 'square', 0.09, 420); }, 190);
}

/** Corn pickup chirp, rising. */
function soundPickup(golden) {
  playTone(golden ? 880 : 660, 0.1, 'sine', 0.12, golden ? 1320 : 990);
  if (golden) setTimeout(function () { playTone(1320, 0.14, 'sine', 0.1, 1760); }, 80);
}

/** Hurt squawk: a harsh falling buzz. */
function soundHurt() {
  playTone(300, 0.28, 'sawtooth', 0.14, 90);
  playTone(180, 0.2, 'square', 0.08, 70);
}

/** Farmer spotted the turkey: a short alarm. */
function soundSpotted() {
  playTone(220, 0.12, 'square', 0.1, 220);
  setTimeout(function () { playTone(330, 0.16, 'square', 0.1, 330); }, 120);
}

/** Knife whoosh as a blade sweeps past. */
function soundWhoosh() {
  playTone(900, 0.16, 'sine', 0.06, 240);
}

/** Level-clear fanfare: a rising arpeggio. */
function soundLevelClear() {
  const notes = [523, 659, 784, 1047];
  notes.forEach(function (freq, i) {
    setTimeout(function () { playTone(freq, 0.18, 'triangle', 0.12); }, i * 110);
  });
}

/** Escape fanfare: a longer happy arpeggio. */
function soundEscape() {
  const notes = [523, 659, 784, 1047, 784, 1047, 1319];
  notes.forEach(function (freq, i) {
    setTimeout(function () { playTone(freq, 0.2, 'triangle', 0.12); }, i * 120);
  });
}

/** Caught sting: a low sad trombone slide. */
function soundCaught() {
  playTone(392, 0.35, 'sawtooth', 0.12, 370);
  setTimeout(function () { playTone(370, 0.35, 'sawtooth', 0.12, 349); }, 320);
  setTimeout(function () { playTone(349, 0.7, 'sawtooth', 0.12, 220); }, 640);
}

/** UI click blip. */
function soundClick() {
  playTone(700, 0.06, 'sine', 0.09, 900);
}
