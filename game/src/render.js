// All the drawing: the autumn farm, the forest gate, the HUD, the title
// screen and the end screens. Every picture in the game is drawn in code.
'use strict';

/** Draw the whole scene for the current state. */
function drawScene(time) {
  const ctx = G.ctx;
  if (!ctx) return;
  drawFarmBackground(ctx, time);
  if (G.world) {
    drawForestGate(ctx, time);
    for (const hay of G.world.haystacks) drawHaystack(ctx, hay, time);
    for (const fence of G.world.fences) drawFence(ctx, fence);
    for (const oven of G.world.ovens) drawOven(ctx, oven, time);
    drawCornField(ctx, time);
    for (const knife of G.world.knives) drawKnife(ctx, knife, time);
  }
  drawParticlesLayer(ctx);
  if (G.turkey && (G.state === 'playing' || G.state === 'intro' || G.state === 'levelclear')) {
    drawTurkey(ctx, G.turkey, time);
  }
  if (G.farmer && (G.state === 'playing' || G.state === 'intro' || G.state === 'levelclear')) {
    drawFarmer(ctx, G.farmer, time);
  }
  drawFloaters(ctx);
  if (G.state === 'playing' || G.state === 'intro' || G.state === 'levelclear') drawHud(ctx);
  if (G.state === 'title') drawTitleScreen(ctx, time);
  if (G.state === 'intro') drawIntroBanner(ctx);
  if (G.state === 'levelclear') drawLevelClearBanner(ctx);
  if (G.state === 'caught') drawCaughtScreen(ctx, time);
  if (G.state === 'escaped') drawEscapedScreen(ctx, time);
  if (G.messageTime > 0 && (G.state === 'playing' || G.state === 'intro')) drawBanner(ctx);
}

/** Grass, dirt paths, autumn leaves and the farmhouse in the distance. */
function drawFarmBackground(ctx, time) {
  // Autumn grass.
  const grad = ctx.createLinearGradient(0, HUD_HEIGHT, 0, GAME_HEIGHT);
  grad.addColorStop(0, '#8aa653');
  grad.addColorStop(0.6, '#7a9b4e');
  grad.addColorStop(1, '#6b8a44');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

  // Mown stripes across the field.
  ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
  for (let y = PLAY_TOP + 40; y < GAME_HEIGHT; y += 96) {
    ctx.fillRect(0, y, GAME_WIDTH, 48);
  }

  // Dirt path from the start to the forest gate.
  ctx.fillStyle = '#b98d54';
  ctx.beginPath();
  ctx.moveTo(GATE_X - 60, GATE_Y + 30);
  ctx.lineTo(GATE_X + 60, GATE_Y + 30);
  ctx.lineTo(GATE_X + 110, START_Y + 60);
  ctx.lineTo(GATE_X - 110, START_Y + 60);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(120, 80, 30, 0.25)';
  for (let i = 0; i < 14; i++) {
    const t = i / 13;
    const px = GATE_X + (Math.sin(i * 7.3) * 60) * (1 - t * 0.4);
    const py = GATE_Y + 40 + t * (START_Y - GATE_Y);
    ctx.beginPath();
    ctx.arc(px, py, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Fallen leaves drifting slowly.
  ctx.fillStyle = 'rgba(214, 132, 42, 0.5)';
  for (let i = 0; i < 16; i++) {
    const lx = (i * 173 + Math.sin(time * 0.4 + i) * 20) % GAME_WIDTH;
    const ly = (i * 97 + time * 12) % (GAME_HEIGHT - PLAY_TOP) + PLAY_TOP;
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(i + time * 0.3);
    ctx.fillRect(-4, -2, 8, 4);
    ctx.restore();
  }

  // Farmhouse silhouette at the bottom-left, pumpkin patch bottom-right.
  drawFarmhouse(ctx, 120, GAME_HEIGHT - 96);
  drawPumpkin(ctx, 1150, GAME_HEIGHT - 60, 26);
  drawPumpkin(ctx, 1105, GAME_HEIGHT - 44, 18);
  drawPumpkin(ctx, 1195, GAME_HEIGHT - 40, 15);
}

/** A little red farmhouse with a white door. */
function drawFarmhouse(ctx, x, y) {
  ctx.fillStyle = '#a83c2e';
  ctx.fillRect(x - 46, y - 40, 92, 52);
  ctx.fillStyle = '#7a2a20';
  ctx.beginPath();
  ctx.moveTo(x - 54, y - 38);
  ctx.lineTo(x, y - 72);
  ctx.lineTo(x + 54, y - 38);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f5ead0';
  ctx.fillRect(x - 12, y - 22, 24, 34);
  ctx.fillStyle = '#ffd94a';
  ctx.fillRect(x - 36, y - 30, 16, 14);
  ctx.fillRect(x + 20, y - 30, 16, 14);
}

/** A round orange pumpkin with a green stalk. */
function drawPumpkin(ctx, x, y, r) {
  ctx.fillStyle = '#e07b24';
  ctx.beginPath();
  ctx.ellipse(x, y, r, r * 0.82, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b85c14';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - r * 0.4, y - r * 0.7);
  ctx.quadraticCurveTo(x - r * 0.4, y, x - r * 0.4, y + r * 0.7);
  ctx.moveTo(x + r * 0.4, y - r * 0.7);
  ctx.quadraticCurveTo(x + r * 0.4, y, x + r * 0.4, y + r * 0.7);
  ctx.stroke();
  ctx.fillStyle = '#4a7a2e';
  ctx.fillRect(x - 2, y - r - 4, 4, 8);
}

/** The forest gate at the top: a gap in the tree line, glowing with freedom. */
function drawForestGate(ctx, time) {
  // Tree line across the top.
  for (let x = 0; x < GAME_WIDTH; x += 74) {
    if (x > GATE_X - 110 && x < GATE_X + 110) continue;
    drawPineTree(ctx, x + 37, 96, 44 + (x % 3) * 6);
  }
  // The glowing gap.
  const glow = ctx.createLinearGradient(GATE_X - 78, 0, GATE_X + 78, 0);
  glow.addColorStop(0, 'rgba(255, 240, 170, 0)');
  glow.addColorStop(0.5, 'rgba(255, 240, 170, ' + (0.55 + Math.sin(time * 3) * 0.15) + ')');
  glow.addColorStop(1, 'rgba(255, 240, 170, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(GATE_X - 78, PLAY_TOP - 8, 156, 66);
  ctx.fillStyle = '#f5e6b8';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('THE FOREST - FREEDOM!', GATE_X, PLAY_TOP + 22);
  ctx.strokeStyle = '#5a3a1a';
  ctx.lineWidth = 3;
  ctx.strokeRect(GATE_X - 78, PLAY_TOP - 8, 156, 40);
}

/** A pine tree with a brown trunk and three green tiers. */
function drawPineTree(ctx, x, y, size) {
  ctx.fillStyle = '#6e4520';
  ctx.fillRect(x - 5, y - 8, 10, 18);
  ctx.fillStyle = '#2e6b34';
  for (let i = 0; i < 3; i++) {
    const w = size - i * 12;
    const ty = y - 10 - i * 16;
    ctx.beginPath();
    ctx.moveTo(x - w / 2, ty);
    ctx.lineTo(x, ty - 24);
    ctx.lineTo(x + w / 2, ty);
    ctx.closePath();
    ctx.fill();
  }
}

/** A golden haystack you can hide in. */
function drawHaystack(ctx, hay, time) {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.12)';
  ctx.beginPath();
  ctx.ellipse(hay.x, hay.y + 26, hay.radius, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e3b93e';
  ctx.beginPath();
  ctx.arc(hay.x, hay.y, hay.radius - 6, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#c89a2a';
  ctx.lineWidth = 2;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(hay.x + i * 16, hay.y - 4);
    ctx.quadraticCurveTo(hay.x + i * 16 + 6, hay.y - 30, hay.x + i * 14, hay.y - 50);
    ctx.stroke();
  }
  ctx.fillStyle = '#7a5a10';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HIDE HERE', hay.x, hay.y + 44);
}

/** A wooden fence or crate row. */
function drawFence(ctx, fence) {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.12)';
  ctx.fillRect(fence.x + 3, fence.y + 4, fence.w, fence.h);
  ctx.fillStyle = '#8a6a3a';
  ctx.fillRect(fence.x, fence.y, fence.w, fence.h);
  ctx.fillStyle = '#a8844e';
  ctx.fillRect(fence.x, fence.y, fence.w, 7);
  ctx.fillStyle = '#6e4e26';
  for (let x = fence.x + 8; x < fence.x + fence.w - 6; x += 26) {
    ctx.fillRect(x, fence.y + 2, 4, fence.h - 4);
  }
}

/** Corn cobs, bobbing gently; golden ones are worth 50. */
function drawCornField(ctx, time) {
  for (const cob of G.world.corn) {
    if (cob.taken) continue;
    const bobY = Math.sin(time * 2.4 + cob.bob) * 3;
    ctx.save();
    ctx.translate(cob.x, cob.y + bobY);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.15)';
    ctx.beginPath();
    ctx.ellipse(0, 12, 12, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    // Husk leaves.
    ctx.fillStyle = '#4a7a2e';
    ctx.beginPath();
    ctx.moveTo(-8, 12);
    ctx.lineTo(-16, 2);
    ctx.lineTo(-6, 8);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(8, 12);
    ctx.lineTo(16, 2);
    ctx.lineTo(6, 8);
    ctx.closePath();
    ctx.fill();
    // Cob.
    ctx.fillStyle = cob.golden ? '#ffd94a' : '#f2c14e';
    ctx.beginPath();
    ctx.ellipse(0, 0, 11, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = cob.golden ? '#ffb52e' : '#d9a53a';
    for (let r = -1; r <= 1; r++) {
      for (let c = -1; c <= 1; c++) {
        ctx.beginPath();
        ctx.arc(c * 5, r * 7, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    if (cob.golden) {
      ctx.fillStyle = '#fff3c4';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('+50', 0, -22);
    }
    ctx.restore();
  }
}

/** Feathers and sparkles drifting through the air. */
function drawParticlesLayer(ctx) {
  for (const p of G.particles) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.translate(p.x, p.y);
    ctx.rotate(p.angle);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

/** Floating score popups. */
function drawFloaters(ctx) {
  ctx.textAlign = 'center';
  for (const f of G.floaters) {
    ctx.globalAlpha = Math.max(0, f.life / f.maxLife);
    ctx.font = 'bold 20px sans-serif';
    ctx.fillStyle = f.color;
    ctx.strokeStyle = 'rgba(60, 30, 0, 0.8)';
    ctx.lineWidth = 3;
    ctx.strokeText(f.text, f.x, f.y);
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;
}

/** Top HUD bar: score, lives, level, distance to freedom, dash meter. */
function drawHud(ctx) {
  ctx.fillStyle = 'rgba(43, 26, 16, 0.88)';
  ctx.fillRect(0, 0, GAME_WIDTH, HUD_HEIGHT);
  ctx.fillStyle = '#f2c14e';
  ctx.fillRect(0, HUD_HEIGHT - 3, GAME_WIDTH, 3);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#fff3c4';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('SCORE ' + G.score, 24, 42);

  // Lives as hearts.
  for (let i = 0; i < 3; i++) {
    drawHeart(ctx, 250 + i * 36, 32, i < G.lives);
  }

  // Level name.
  ctx.textAlign = 'center';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillStyle = '#ffd94a';
  ctx.fillText(LEVELS[G.levelIndex].name.toUpperCase() + '  ·  LEVEL ' + (G.levelIndex + 1) + '/3', 640, 30);
  ctx.font = '16px sans-serif';
  ctx.fillStyle = '#e8d8b0';
  ctx.fillText('CORN ' + G.cornCollected, 640, 52);

  // Distance to freedom bar.
  const barX = 900;
  const barW = 220;
  const progress = escapeProgress();
  ctx.textAlign = 'left';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillStyle = '#e8d8b0';
  ctx.fillText('DISTANCE TO FREEDOM', barX, 22);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
  ctx.fillRect(barX, 30, barW, 14);
  ctx.fillStyle = '#7ed957';
  ctx.fillRect(barX, 30, barW * progress, 14);
  ctx.strokeStyle = '#f2c14e';
  ctx.lineWidth = 2;
  ctx.strokeRect(barX, 30, barW, 14);
  ctx.fillStyle = '#fff3c4';
  ctx.fillText(Math.round(progress * 100) + '%', barX + barW + 10, 43);

  // Dash cooldown: a small wing icon that refills.
  ctx.textAlign = 'right';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillStyle = '#e8d8b0';
  ctx.fillText('DASH (Space)', 1256, 22);
  const dashReady = G.turkey ? 1 - clampNumber(G.turkey.dashCooldown / TURKEY_DASH_COOLDOWN, 0, 1) : 1;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
  ctx.fillRect(1160, 30, 96, 10);
  ctx.fillStyle = dashReady >= 1 ? '#7ed957' : '#f2c14e';
  ctx.fillRect(1160, 30, 96 * dashReady, 10);

  // Burn meter warning when the turkey is near an oven (below the banner;
  // hidden while a banner message is showing, so the two never collide).
  if (G.turkey && G.turkey.burnMeter > 0.05 && G.messageTime <= 0) {
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ff7a2a';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('TOO HOT! GET AWAY FROM THE OVEN!', 640, HUD_HEIGHT + 104);
  }
}

/** A heart, filled red or empty grey. */
function drawHeart(ctx, x, y, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = filled ? '#e63946' : 'rgba(255, 255, 255, 0.25)';
  ctx.beginPath();
  ctx.moveTo(0, 8);
  ctx.bezierCurveTo(-12, -4, -7, -12, 0, -5);
  ctx.bezierCurveTo(7, -12, 12, -4, 0, 8);
  ctx.fill();
  ctx.restore();
}

/** Centered banner message. */
function drawBanner(ctx) {
  ctx.save();
  ctx.globalAlpha = clampNumber(G.messageTime, 0, 1);
  ctx.font = 'bold 26px sans-serif';
  ctx.textAlign = 'center';
  const w = ctx.measureText(G.message).width + 48;
  ctx.fillStyle = 'rgba(43, 26, 16, 0.85)';
  roundRect(ctx, GAME_WIDTH / 2 - w / 2, 84, w, 46, 12);
  ctx.fill();
  ctx.strokeStyle = '#f2c14e';
  ctx.lineWidth = 2;
  roundRect(ctx, GAME_WIDTH / 2 - w / 2, 84, w, 46, 12);
  ctx.stroke();
  ctx.fillStyle = '#fff3c4';
  ctx.fillText(G.message, GAME_WIDTH / 2, 115);
  ctx.restore();
}

/** Rounded rectangle path helper. */
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** A big button; returns its rect for click testing. */
function drawButton(ctx, x, y, w, h, label) {
  const hovered = mouseX >= x && mouseX <= x + w && mouseY >= y && mouseY <= y + h;
  ctx.fillStyle = hovered ? '#ffb52e' : '#f2a007';
  roundRect(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.strokeStyle = '#7a4a00';
  ctx.lineWidth = 3;
  roundRect(ctx, x, y, w, h, 14);
  ctx.stroke();
  ctx.fillStyle = '#3a2408';
  ctx.font = 'bold 28px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, x + w / 2, y + h / 2 + 10);
  return { x: x, y: y, w: w, h: h };
}

/** Title screen: big turkey, title, story, controls, start button. */
function drawTitleScreen(ctx, time) {
  ctx.fillStyle = 'rgba(43, 26, 16, 0.55)';
  ctx.fillRect(0, HUD_HEIGHT, GAME_WIDTH, GAME_HEIGHT - HUD_HEIGHT);

  // Big hero turkey.
  const hero = { x: 640, y: 300, radius: 26, facing: -1, moving: false, movingX: 0, movingY: -1, dashTime: 0, dashCooldown: 0, dashDirX: 0, dashDirY: -1, invulnerableTime: 0, burnMeter: 0, hideTime: 0, hidden: false, walkPhase: time * 2, wobble: 0 };
  ctx.save();
  ctx.translate(640, 300);
  ctx.scale(2.3, 2.3);
  ctx.translate(-640, -300);
  drawTurkey(ctx, hero, time);
  ctx.restore();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd94a';
  ctx.strokeStyle = '#5a2c00';
  ctx.lineWidth = 8;
  ctx.font = 'bold 92px sans-serif';
  ctx.strokeText('TURKEY RUN', 640, 130);
  ctx.fillText('TURKEY RUN', 640, 130);
  ctx.fillStyle = '#fff3c4';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText('Escape the Thanksgiving table!', 640, 480);
  ctx.font = '20px sans-serif';
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText('Hank the farmer is coming for dinner — and you are dinner.', 640, 514);
  ctx.fillText('Dodge the ovens and carving knives, gobble the corn,', 640, 544);
  ctx.fillText('hide in the haystacks, and run for the forest gate.', 640, 574);

  ctx.font = 'bold 19px sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('WASD / ARROWS — run      SPACE / CLICK — dash      M — mute', 640, 622);
  ctx.fillText('3 levels: Farmyard → Barn → Kitchen. Reach the gate to escape!', 640, 650);

  const btn = drawButton(ctx, 520, 682, 240, 62, '▶  START RUN');
  G.titleButton = btn;
  if (G.bestScore > 0) {
    ctx.fillStyle = '#ffd94a';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('Best score: ' + G.bestScore, 640, 772);
  }
}

/** Level intro card. */
function drawIntroBanner(ctx) {
  ctx.fillStyle = 'rgba(43, 26, 16, 0.6)';
  ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
  const def = LEVELS[G.levelIndex];
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd94a';
  ctx.font = 'bold 64px sans-serif';
  ctx.fillText('LEVEL ' + (G.levelIndex + 1) + ': ' + def.name.toUpperCase(), 640, 360);
  ctx.fillStyle = '#fff3c4';
  ctx.font = '26px sans-serif';
  ctx.fillText(def.sub, 640, 410);
  ctx.font = '20px sans-serif';
  ctx.fillText('Reach the glowing forest gate at the top. Good luck, turkey!', 640, 452);
}

/** Level clear card. */
function drawLevelClearBanner(ctx) {
  ctx.fillStyle = 'rgba(43, 26, 16, 0.6)';
  ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#7ed957';
  ctx.font = 'bold 64px sans-serif';
  ctx.fillText('LEVEL CLEAR!', 640, 360);
  ctx.fillStyle = '#fff3c4';
  ctx.font = '26px sans-serif';
  ctx.fillText('You slipped past Hank — but the next room is hotter.', 640, 410);
  ctx.font = 'bold 24px sans-serif';
  ctx.fillStyle = '#ffd94a';
  ctx.fillText('Level bonus +500', 640, 452);
}

/** Caught screen: Hank holds the turkey, dinner bell rings. */
function drawCaughtScreen(ctx, time) {
  ctx.fillStyle = 'rgba(43, 26, 16, 0.72)';
  ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
  // Hank looming over a dizzy turkey.
  const f = { x: 560, y: 330, radius: 30, walkPhase: time, spotted: false, mode: 'chase' };
  ctx.save();
  ctx.translate(560, 330);
  ctx.scale(1.8, 1.8);
  ctx.translate(-560, -330);
  drawFarmer(ctx, f, time);
  ctx.restore();
  const t = { x: 730, y: 350, radius: 26, facing: 1, moving: false, movingX: 0, movingY: 1, dashTime: 0, dashCooldown: 0, dashDirX: 0, dashDirY: 1, invulnerableTime: 0, burnMeter: 0, hideTime: 0, hidden: false, walkPhase: 0, wobble: 0 };
  ctx.save();
  ctx.translate(730, 350);
  ctx.rotate(0.5);
  ctx.translate(-730, -350);
  drawTurkey(ctx, t, time);
  ctx.restore();
  // Dizzy stars.
  ctx.fillStyle = '#ffd94a';
  ctx.font = 'bold 30px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('✶ ✶ ✶', 730, 280);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#ff6b5e';
  ctx.strokeStyle = '#5a0e00';
  ctx.lineWidth = 8;
  ctx.font = 'bold 88px sans-serif';
  ctx.strokeText('CAUGHT!', 640, 130);
  ctx.fillText('CAUGHT!', 640, 130);
  ctx.fillStyle = '#fff3c4';
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText('Hank got you. Thanksgiving dinner is served…', 640, 500);
  ctx.font = '24px sans-serif';
  ctx.fillText('Score: ' + G.score + '   ·   Corn: ' + G.cornCollected + '   ·   Level reached: ' + (G.levelIndex + 1) + '/3', 640, 548);
  ctx.fillText('Best score: ' + G.bestScore, 640, 582);
  const btn = drawButton(ctx, 500, 620, 280, 62, '↻  RUN AGAIN');
  G.endButton = btn;
  ctx.fillStyle = '#e8d8b0';
  ctx.font = '18px sans-serif';
  ctx.fillText('Press Enter or click the button to try again', 640, 716);
}

/** Escaped screen: the turkey is free in the forest. */
function drawEscapedScreen(ctx, time) {
  ctx.fillStyle = 'rgba(20, 50, 26, 0.72)';
  ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
  // Forest backdrop.
  for (let x = 60; x < GAME_WIDTH; x += 110) {
    drawPineTree(ctx, x, 330, 90);
  }
  const t = { x: 640, y: 330, radius: 26, facing: -1, moving: false, movingX: 0, movingY: -1, dashTime: 0, dashCooldown: 0, dashDirX: 0, dashDirY: -1, invulnerableTime: 0, burnMeter: 0, hideTime: 0, hidden: false, walkPhase: time * 3, wobble: 0 };
  ctx.save();
  ctx.translate(640, 330);
  ctx.scale(1.9, 1.9);
  ctx.translate(-640, -330);
  drawTurkey(ctx, t, time);
  ctx.restore();
  ctx.fillStyle = '#ffd94a';
  ctx.font = 'bold 30px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('★ ★ ★', 640, 210);

  ctx.fillStyle = '#7ed957';
  ctx.strokeStyle = '#0e3a14';
  ctx.lineWidth = 8;
  ctx.font = 'bold 88px sans-serif';
  ctx.strokeText('ESCAPED!', 640, 130);
  ctx.fillText('ESCAPED!', 640, 130);
  ctx.fillStyle = '#fff3c4';
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText('You outran Hank, the knives and the ovens —', 640, 500);
  ctx.fillText('no Thanksgiving dinner for you this year!', 640, 536);
  ctx.font = '24px sans-serif';
  ctx.fillText('Final score: ' + G.score + '   ·   Corn: ' + G.cornCollected + '   ·   Time: ' + formatTime(G.runTime), 640, 584);
  ctx.fillText('Best score: ' + G.bestScore, 640, 618);
  const btn = drawButton(ctx, 500, 656, 280, 62, '↻  PLAY AGAIN');
  G.endButton = btn;
  ctx.fillStyle = '#e8d8b0';
  ctx.font = '18px sans-serif';
  ctx.fillText('Press Enter or click the button to run again', 640, 748);
}

/** Format seconds as M:SS. */
function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return m + ':' + (s < 10 ? '0' : '') + s;
}
