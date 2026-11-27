// Keyboard and mouse input for Turkey Run: WASD / arrows to run, Space
// or click to dash, Enter to start, M to mute, mouse clicks on buttons.
'use strict';

const keysDown = {};
let mouseX = 0;
let mouseY = 0;
let mouseClicked = false;
let mouseClickX = 0;
let mouseClickY = 0;

/** Wire up keyboard and mouse listeners on the canvas and window. */
function setupInput(canvas) {
  window.addEventListener('keydown', function (event) {
    const key = event.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) event.preventDefault();
    if (key === 'm' && !event.repeat) {
      G.muted = !G.muted;
      showBanner(G.muted ? 'Sound off (M to turn back on)' : 'Sound on', 1.2);
    }
    keysDown[key] = true;
    if ((key === 'enter' || key === ' ') && !event.repeat) handleConfirmKey();
  });
  window.addEventListener('keyup', function (event) {
    keysDown[event.key.toLowerCase()] = false;
  });
  canvas.addEventListener('mousemove', function (event) {
    const rect = canvas.getBoundingClientRect();
    mouseX = (event.clientX - rect.left) * (GAME_WIDTH / rect.width);
    mouseY = (event.clientY - rect.top) * (GAME_HEIGHT / rect.height);
  });
  canvas.addEventListener('click', function (event) {
    const rect = canvas.getBoundingClientRect();
    mouseClickX = (event.clientX - rect.left) * (GAME_WIDTH / rect.width);
    mouseClickY = (event.clientY - rect.top) * (GAME_HEIGHT / rect.height);
    mouseClicked = true;
    ensureAudioContext();
  });
}

/** Whether a movement key is currently held. */
function isKeyDown(key) {
  return !!keysDown[key];
}

/** Current movement vector from WASD / arrow keys, normalized. */
function readMoveVector() {
  let x = 0;
  let y = 0;
  if (isKeyDown('a') || isKeyDown('arrowleft')) x -= 1;
  if (isKeyDown('d') || isKeyDown('arrowright')) x += 1;
  if (isKeyDown('w') || isKeyDown('arrowup')) y -= 1;
  if (isKeyDown('s') || isKeyDown('arrowdown')) y += 1;
  if (x !== 0 && y !== 0) {
    const len = Math.sqrt(2);
    x /= len;
    y /= len;
  }
  return { x: x, y: y };
}

/** Whether the dash key was pressed (Space or Shift). */
function isDashKeyDown() {
  return isKeyDown(' ') || isKeyDown('shift');
}

/** Enter / Space confirms: start from the title, restart from an end screen. */
function handleConfirmKey() {
  if (G.state === 'title') startGame();
  else if (G.state === 'caught' || G.state === 'escaped') startGame();
}

/** Consume one pending mouse click, returning its position or null. */
function takeMouseClick() {
  if (!mouseClicked) return null;
  mouseClicked = false;
  return { x: mouseClickX, y: mouseClickY };
}

/** Whether a point lies inside a rectangle. */
function pointInRect(px, py, rect) {
  return px >= rect.x && px <= rect.x + rect.w && py >= rect.y && py <= rect.y + rect.h;
}
