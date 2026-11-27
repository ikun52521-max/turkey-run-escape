// The player: Tammy the turkey. Runs, dashes, gobbles corn, hides in
// haystacks, and loses a feather (and a life) when something catches her.
'use strict';

const TURKEY_SPEED = 268;
const TURKEY_DASH_SPEED = 560;
const TURKEY_DASH_TIME = 0.18;
const TURKEY_DASH_COOLDOWN = 1.15;

/** A fresh turkey at the bottom of the field, ready to run. */
function createTurkey() {
  return {
    x: GATE_X, y: START_Y,
    radius: 26,
    facing: -1, // -1 up, 1 down; the turkey mostly runs up
    moving: false,
    movingX: 0,
    movingY: -1,
    dashTime: 0,
    dashCooldown: 0,
    dashDirX: 0,
    dashDirY: -1,
    invulnerableTime: 0,
    burnMeter: 0,
    hideTime: 0,
    hidden: false,
    walkPhase: 0,
    wobble: 0,
  };
}

/** Move the turkey, handle dashing, hiding and corn pickup. */
function updateTurkey(dt) {
  const t = G.turkey;
  if (!t) return;
  const move = readMoveVector();
  t.moving = move.x !== 0 || move.y !== 0;
  if (t.moving) {
    t.movingX = move.x;
    t.movingY = move.y;
    if (move.y !== 0) t.facing = move.y > 0 ? 1 : -1;
    t.walkPhase += dt * 11;
  }

  // Dash: Space, Shift, or a mouse click while playing.
  if (t.dashCooldown > 0) t.dashCooldown -= dt;
  if (t.dashTime > 0) t.dashTime -= dt;
  if (isDashKeyDown() && t.dashCooldown <= 0 && t.dashTime <= 0) {
    startTurkeyDash(t);
  }
  const click = takeMouseClick();
  if (click && G.state === 'playing' && t.dashCooldown <= 0 && t.dashTime <= 0) {
    // A click during play is a dash toward the click.
    const dx = click.x - t.x;
    const dy = click.y - t.y;
    const len = Math.sqrt(dx * dx + dy * dy) || 1;
    t.dashDirX = dx / len;
    t.dashDirY = dy / len;
    startTurkeyDash(t);
  }

  const speed = t.dashTime > 0 ? TURKEY_DASH_SPEED : TURKEY_SPEED;
  const dirX = t.dashTime > 0 ? t.dashDirX : move.x;
  const dirY = t.dashTime > 0 ? t.dashDirY : move.y;
  t.x += dirX * speed * dt;
  t.y += dirY * speed * dt;
  clampCircleToField(t);
  collideWithFences(t);

  if (t.invulnerableTime > 0) t.invulnerableTime -= dt;

  // Hiding: stand still inside a haystack and the farmer loses the trail.
  const hay = pointInHaystack(t.x, t.y);
  if (hay && !t.moving && t.dashTime <= 0) {
    t.hideTime += dt;
    if (t.hideTime > 1.1) t.hidden = true;
  } else {
    t.hideTime = 0;
    t.hidden = false;
  }

  collectNearbyCorn(t);
  checkOvenBurn(t, dt);
}

/** Begin a dash in the turkey's current movement direction. */
function startTurkeyDash(t) {
  t.dashTime = TURKEY_DASH_TIME;
  t.dashCooldown = TURKEY_DASH_COOLDOWN;
  if (t.moving) {
    t.dashDirX = t.movingX;
    t.dashDirY = t.movingY;
  } else {
    t.dashDirX = 0;
    t.dashDirY = -1;
  }
  spawnFeathers(t.x, t.y, 6, '#c98a4b');
  soundWhoosh();
}

/** Pick up any corn within reach. */
function collectNearbyCorn(t) {
  if (!G.world) return;
  for (const cob of G.world.corn) {
    if (cob.taken) continue;
    if (distanceBetween(t.x, t.y, cob.x, cob.y) < t.radius + 20) {
      cob.taken = true;
      G.cornCollected++;
      const points = cob.golden ? 50 : 10;
      G.score += points;
      addFloater(cob.x, cob.y - 18, '+' + points, cob.golden ? '#ffd94a' : '#fff3c4');
      soundPickup(cob.golden);
      spawnFeathers(cob.x, cob.y, 3, '#ffd94a');
    }
  }
}

/** Standing near a hot oven fills the burn meter; a full meter costs a life. */
function checkOvenBurn(t, dt) {
  if (!G.world) return;
  let inHeat = false;
  for (const oven of G.world.ovens) {
    const cx = clampNumber(t.x, oven.x, oven.x + oven.w);
    const cy = clampNumber(t.y, oven.y, oven.y + oven.h);
    if (distanceBetween(t.x, t.y, cx, cy) < oven.heatRadius) inHeat = true;
  }
  if (inHeat) {
    t.burnMeter += dt;
    if (t.burnMeter > 0.9) {
      t.burnMeter = 0;
      hurtTurkey('The oven singed your tail feathers!');
    }
  } else {
    t.burnMeter = Math.max(0, t.burnMeter - dt * 2);
  }
}

/** The turkey takes a hit: lose a life, get knocked back, flash invulnerable. */
function hurtTurkey(reason) {
  const t = G.turkey;
  if (!t || t.invulnerableTime > 0 || G.state !== 'playing') return;
  G.lives--;
  t.invulnerableTime = 1.6;
  t.hidden = false;
  t.hideTime = 0;
  spawnFeathers(t.x, t.y, 16, '#8a5a2b');
  spawnFeathers(t.x, t.y, 8, '#ffffff');
  soundHurt();
  showBanner(reason, 1.6);
  // Knock the turkey away from the farmer (or just downwards).
  if (G.farmer) {
    const dx = t.x - G.farmer.x;
    const dy = t.y - G.farmer.y;
    const len = Math.sqrt(dx * dx + dy * dy) || 1;
    t.x += (dx / len) * 70;
    t.y += (dy / len) * 70;
  } else {
    t.y += 60;
  }
  clampCircleToField(t);
  collideWithFences(t);
  if (G.lives <= 0) endGameCaught();
}

/** Draw Tammy the turkey: tail fan, brown body, red wattle, orange beak. */
function drawTurkey(ctx, t, time) {
  ctx.save();
  ctx.translate(t.x, t.y);
  const blink = t.invulnerableTime > 0 && Math.floor(time * 12) % 2 === 0;
  if (blink) ctx.globalAlpha = 0.35;
  const bob = t.moving ? Math.sin(t.walkPhase) * 2 : Math.sin(time * 2) * 1.2;
  const legSwing = t.moving ? Math.sin(t.walkPhase) * 5 : 0;

  // Tail fan: five proud feathers.
  ctx.fillStyle = '#7a4a21';
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.rotate(i * 0.42);
    ctx.beginPath();
    ctx.ellipse(0, -30, 9, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = i % 2 === 0 ? '#a8642e' : '#c98a4b';
    ctx.beginPath();
    ctx.ellipse(0, -38, 5, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7a4a21';
    ctx.restore();
  }

  // Legs.
  ctx.strokeStyle = '#e8a13c';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-7, 14);
  ctx.lineTo(-7 + legSwing, 26);
  ctx.moveTo(7, 14);
  ctx.lineTo(7 - legSwing, 26);
  ctx.stroke();

  // Body.
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath();
  ctx.ellipse(0, 2 + bob, 26, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a8642e';
  ctx.beginPath();
  ctx.ellipse(0, 6 + bob, 20, 15, 0, 0, Math.PI * 2);
  ctx.fill();

  // Wing.
  ctx.fillStyle = '#6e4520';
  ctx.beginPath();
  ctx.ellipse(-14, 4 + bob, 12, 8, -0.5, 0, Math.PI * 2);
  ctx.fill();

  // Head.
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath();
  ctx.arc(0, -22 + bob, 12, 0, Math.PI * 2);
  ctx.fill();
  // Wattle.
  ctx.fillStyle = '#d9382b';
  ctx.beginPath();
  ctx.ellipse(2, -12 + bob, 4, 7, 0.2, 0, Math.PI * 2);
  ctx.fill();
  // Beak.
  ctx.fillStyle = '#f2a007';
  ctx.beginPath();
  ctx.moveTo(-4, -24 + bob);
  ctx.lineTo(10, -20 + bob);
  ctx.lineTo(-4, -17 + bob);
  ctx.closePath();
  ctx.fill();
  // Eye.
  ctx.fillStyle = '#1c1410';
  ctx.beginPath();
  ctx.arc(3, -25 + bob, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(4, -26 + bob, 0.9, 0, Math.PI * 2);
  ctx.fill();

  // Hidden in a haystack: a little "shhh" of straw over the turkey.
  if (t.hidden) {
    ctx.globalAlpha = 0.9;
    ctx.fillStyle = '#e3b93e';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('z z z', 0, -44);
  }
  ctx.restore();
}
