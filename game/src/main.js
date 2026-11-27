// The game loop and state machine for Turkey Run: title, level intros,
// play, level clear, caught and escaped — plus the screenshot scenes
// (?shot=title|play|chase|end-caught|end-escaped) that stage real gameplay.
'use strict';

let lastTimestamp = 0;
let gameTime = 0;

/** Boot the game once the page has loaded. */
function bootGame() {
  G.canvas = document.getElementById('game');
  G.ctx = G.canvas.getContext('2d');
  setupInput(G.canvas);
  const params = new URLSearchParams(window.location.search);
  G.shotMode = params.get('shot');
  startTitleScene();
  if (G.shotMode) setupShotScene(G.shotMode);
  window.requestAnimationFrame(gameLoop);
  window.__gameReady = true;
}

/** The title scene: a demo farm behind the menu. */
function startTitleScene() {
  G.state = 'title';
  G.levelIndex = 0;
  G.world = buildLevel(0);
  G.turkey = createTurkey();
  G.turkey.x = GATE_X;
  G.turkey.y = 560;
  G.farmer = createFarmer(0);
  G.farmer.x = 300;
  G.farmer.y = 640;
  G.particles = [];
  G.floaters = [];
}

/** Start a fresh run from level 1. */
function startGame() {
  ensureAudioContext();
  soundClick();
  soundGobble();
  G.score = 0;
  G.cornCollected = 0;
  G.lives = 3;
  G.runTime = 0;
  G.levelIndex = 0;
  startLevel(0);
}

/** Begin a level: fresh layout, fresh turkey and farmer, short intro card. */
function startLevel(levelIndex) {
  G.levelIndex = levelIndex;
  G.world = buildLevel(levelIndex);
  G.turkey = createTurkey();
  G.farmer = createFarmer(levelIndex);
  G.levelTime = 0;
  G.introTime = 2.0;
  G.state = 'intro';
  const def = LEVELS[levelIndex];
  showBanner(def.name + ' — reach the forest gate!', 2.0);
}

/** Move to the next level, or to the escape screen after level 3. */
function completeLevel() {
  G.score += 500;
  soundLevelClear();
  if (G.levelIndex >= LEVELS.length - 1) {
    endGameEscaped();
    return;
  }
  G.state = 'levelclear';
  G.endTime = 2.2;
}

/** The farmer caught the turkey for the last time. */
function endGameCaught() {
  G.state = 'caught';
  G.endTime = 0;
  G.bestScore = Math.max(G.bestScore, G.score);
  soundCaught();
}

/** The turkey reached the forest gate on the final level. */
function endGameEscaped() {
  G.state = 'escaped';
  G.endTime = 0;
  G.score += Math.max(0, Math.round(1000 - G.runTime * 5));
  G.bestScore = Math.max(G.bestScore, G.score);
  soundEscape();
  spawnFeathers(G.turkey.x, G.turkey.y, 30, '#ffd94a');
}

/** The main loop: fixed-clamped steps, then draw. */
function gameLoop(timestamp) {
  const dt = lastTimestamp === 0 ? 0.016 : Math.min(0.05, (timestamp - lastTimestamp) / 1000);
  lastTimestamp = timestamp;
  gameTime += dt;
  updateGame(dt);
  drawScene(gameTime);
  window.requestAnimationFrame(gameLoop);
}

/** Advance the game one step for the current state. */
function updateGame(dt) {
  if (G.messageTime > 0) G.messageTime -= dt;
  updateParticles(dt);

  if (G.state === 'title') {
    // The demo turkey pecks around the field behind the menu.
    if (G.turkey) {
      G.turkey.walkPhase += dt * 5;
      G.turkey.x = GATE_X + Math.sin(gameTime * 0.5) * 120;
      G.turkey.y = 560 + Math.cos(gameTime * 0.8) * 12;
    }
    return;
  }

  if (G.state === 'intro') {
    G.introTime -= dt;
    if (G.introTime <= 0) G.state = 'playing';
    return;
  }

  if (G.state === 'levelclear') {
    G.endTime -= dt;
    if (G.endTime <= 0) startLevel(G.levelIndex + 1);
    return;
  }

  if (G.state === 'caught' || G.state === 'escaped') {
    const click = takeMouseClick();
    if (click && G.endButton && pointInRect(click.x, click.y, G.endButton)) startGame();
    return;
  }

  if (G.state !== 'playing') return;

  G.runTime += dt;
  G.levelTime += dt;

  updateTurkey(dt);
  updateFarmer(dt);
  updateKnives(dt, gameTime);
  checkHazardHits();

  // A click on the title/end buttons is handled in their states; a click
  // during play is a dash (see updateTurkey). Check the gate: reaching the
  // glowing gap at the top of the field escapes the level.
  const t = G.turkey;
  if (t && t.y <= GATE_Y + 26 && Math.abs(t.x - GATE_X) <= GATE_HALF_WIDTH) {
    completeLevel();
  }
}

/** Stage one of the screenshot scenes: real game state, rendered by the game. */
function setupShotScene(shot) {
  if (shot === 'title') {
    startTitleScene();
    return;
  }
  if (shot === 'play') {
    // Mid-run on level 2: corn half-collected, farmer mid-chase.
    G.score = 340;
    G.cornCollected = 12;
    G.lives = 3;
    G.runTime = 42;
    G.levelIndex = 1;
    G.world = buildLevel(1);
    G.turkey = createTurkey();
    G.turkey.x = 560;
    G.turkey.y = 430;
    G.farmer = createFarmer(1);
    G.farmer.x = 420;
    G.farmer.y = 620;
    G.farmer.spotted = true;
    G.state = 'playing';
    G.levelTime = 20;
    // Let the scene settle for a few frames so knives and corn sit naturally.
    for (let i = 0; i < 40; i++) updateKnives(1 / 60, i / 60);
    showBanner('', 0);
    return;
  }
  if (shot === 'chase') {
    // A close call on level 3: one life left, Hank right behind, a knife crossing.
    G.score = 820;
    G.cornCollected = 31;
    G.lives = 1;
    G.runTime = 128;
    G.levelIndex = 2;
    G.world = buildLevel(2);
    G.turkey = createTurkey();
    G.turkey.x = 640;
    G.turkey.y = 330;
    G.farmer = createFarmer(2);
    G.farmer.x = 610;
    G.farmer.y = 470;
    G.farmer.spotted = true;
    // Hold off the grab while the screenshot is staged: the farmer closes
    // in on the turkey but does not take the last life during the shot.
    G.farmer.grabCooldown = 10;
    G.state = 'playing';
    G.levelTime = 55;
    for (let i = 0; i < 40; i++) updateKnives(1 / 60, i / 60);
    showBanner('Spotted! RUN!', 2.5);
    spawnFeathers(640, 330, 8, '#c98a4b');
    return;
  }
  if (shot === 'end-caught') {
    G.score = 640;
    G.cornCollected = 22;
    G.lives = 0;
    G.runTime = 96;
    G.levelIndex = 1;
    G.bestScore = 640;
    G.state = 'caught';
    return;
  }
  if (shot === 'end-escaped') {
    G.score = 1450;
    G.cornCollected = 38;
    G.lives = 2;
    G.runTime = 182;
    G.levelIndex = 2;
    G.bestScore = 1450;
    G.state = 'escaped';
    return;
  }
}

// Start when the DOM is ready.
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootGame);
} else {
  bootGame();
}
