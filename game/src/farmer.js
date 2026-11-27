// The farmer: Hank, in overalls and a straw hat. He chases the turkey,
// searches when he loses the trail, and corners it near the forest gate.
'use strict';

/** A fresh farmer at the bottom of the field, spatula in hand. */
function createFarmer(levelIndex) {
  return {
    x: GATE_X + 180, y: START_Y + 40,
    radius: 30,
    baseSpeed: LEVELS[levelIndex].farmerSpeed,
    speed: LEVELS[levelIndex].farmerSpeed,
    mode: 'chase', // 'chase' | 'search' | 'stunned'
    modeTime: 0,
    searchX: GATE_X,
    searchY: 420,
    spotted: false,
    grabCooldown: 0,
    walkPhase: 0,
    facingX: 0,
    facingY: -1,
  };
}

/** Steer the farmer: chase, wander while searching, pause when stunned. */
function updateFarmer(dt) {
  const f = G.farmer;
  const t = G.turkey;
  if (!f || !t) return;
  f.walkPhase += dt * 9;
  if (f.modeTime > 0) f.modeTime -= dt;
  if (f.grabCooldown > 0) f.grabCooldown -= dt;

  // The farmer gets faster the longer the chase goes on, and near the gate
  // he sprints to corner the turkey.
  const enrage = 1 + Math.min(0.35, G.levelTime * 0.006);
  const nearGate = t.y < 300;
  f.speed = f.baseSpeed * enrage * (nearGate ? 1.18 : 1);

  if (f.mode === 'stunned') {
    if (f.modeTime <= 0) {
      f.mode = 'chase';
      f.spotted = true;
      soundSpotted();
    }
    return;
  }

  if (f.mode === 'search') {
    // Wander toward a search point; give up and resume the chase.
    const dx = f.searchX - f.x;
    const dy = f.searchY - f.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist < 30 || f.modeTime <= 0) {
      f.mode = 'chase';
      f.spotted = true;
      soundSpotted();
      showBanner('Hank picked up your trail again!', 1.4);
    } else {
      f.x += (dx / dist) * f.speed * 0.55 * dt;
      f.y += (dy / dist) * f.speed * 0.55 * dt;
      f.facingX = dx / dist;
      f.facingY = dy / dist;
    }
  } else {
    // Chase: steer straight at the turkey, unless it is hidden.
    if (t.hidden) {
      f.mode = 'search';
      f.modeTime = 4;
      f.searchX = 200 + Math.random() * 880;
      f.searchY = 260 + Math.random() * 380;
      showBanner('Hidden! Hank is searching the field…', 1.6);
      return;
    }
    const dx = t.x - f.x;
    const dy = t.y - f.y;
    const dist = Math.sqrt(dx * dx + dy * dy) || 1;
    f.x += (dx / dist) * f.speed * dt;
    f.y += (dy / dist) * f.speed * dt;
    f.facingX = dx / dist;
    f.facingY = dy / dist;
    if (!f.spotted && dist < 420) {
      f.spotted = true;
      soundSpotted();
      showBanner('Spotted! RUN!', 1.2);
    }
  }

  clampCircleToField(f);
  collideWithFences(f);

  // The grab: the farmer catches the turkey.
  if (f.grabCooldown <= 0 && distanceBetween(f.x, f.y, t.x, t.y) < f.radius + t.radius - 6) {
    f.grabCooldown = 1.2;
    f.mode = 'stunned';
    f.modeTime = 1.3;
    // Shove the farmer back to the bottom of the field to try again.
    f.x = clampNumber(t.x + (Math.random() - 0.5) * 300, PLAY_LEFT + 60, PLAY_RIGHT - 60);
    f.y = PLAY_BOTTOM - 30;
    hurtTurkey('Hank nearly grabbed you!');
  }
}

/** Draw Hank: straw hat, red shirt, blue overalls, angry eyebrows. */
function drawFarmer(ctx, f, time) {
  ctx.save();
  ctx.translate(f.x, f.y);
  const legSwing = Math.sin(f.walkPhase) * 6;
  const armSwing = Math.sin(f.walkPhase) * 5;

  // Legs (overalls).
  ctx.strokeStyle = '#2f4d8f';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(-9, 12);
  ctx.lineTo(-9 + legSwing, 30);
  ctx.moveTo(9, 12);
  ctx.lineTo(9 - legSwing, 30);
  ctx.stroke();

  // Body: red shirt + overalls.
  ctx.fillStyle = '#c0392b';
  ctx.beginPath();
  ctx.ellipse(0, 0, 26, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2f4d8f';
  ctx.fillRect(-18, -4, 36, 22);
  ctx.fillStyle = '#f2c14e';
  ctx.fillRect(-18, -4, 36, 4);

  // Arms reaching forward, spatula in hand.
  ctx.strokeStyle = '#c0392b';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-20, -6);
  ctx.lineTo(-30, -14 + armSwing);
  ctx.moveTo(20, -6);
  ctx.lineTo(30, -14 - armSwing);
  ctx.stroke();
  // Spatula.
  ctx.save();
  ctx.translate(32, -18 - armSwing);
  ctx.rotate(0.5);
  ctx.fillStyle = '#7a5a34';
  ctx.fillRect(-2, 0, 4, 14);
  ctx.fillStyle = '#c8c8c8';
  ctx.fillRect(-7, -12, 14, 12);
  ctx.restore();

  // Head.
  ctx.fillStyle = '#f0c08a';
  ctx.beginPath();
  ctx.arc(0, -32, 15, 0, Math.PI * 2);
  ctx.fill();
  // Angry eyebrows.
  ctx.strokeStyle = '#5a3a1a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-10, -38);
  ctx.lineTo(-2, -35);
  ctx.moveTo(10, -38);
  ctx.lineTo(2, -35);
  ctx.stroke();
  // Eyes.
  ctx.fillStyle = '#1c1410';
  ctx.beginPath();
  ctx.arc(-6, -32, 2.2, 0, Math.PI * 2);
  ctx.arc(6, -32, 2.2, 0, Math.PI * 2);
  ctx.fill();
  // Moustache.
  ctx.fillStyle = '#8a6a3a';
  ctx.beginPath();
  ctx.ellipse(0, -24, 9, 3.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Straw hat.
  ctx.fillStyle = '#e3b93e';
  ctx.beginPath();
  ctx.ellipse(0, -42, 26, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(0, -46, 15, 8, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#b03a2e';
  ctx.fillRect(-15, -46, 30, 4);

  // "!" when he has spotted the turkey.
  if (f.spotted && f.mode === 'chase') {
    ctx.fillStyle = '#ffdf3d';
    ctx.strokeStyle = '#7a3a00';
    ctx.lineWidth = 3;
    ctx.font = 'bold 30px sans-serif';
    ctx.textAlign = 'center';
    ctx.strokeText('!', 26, -58);
    ctx.fillText('!', 26, -58);
  }
  ctx.restore();
}
