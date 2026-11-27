// The hazards: carving knives that patrol the field in shining arcs,
// and ovens that glow hot. Touching either costs the turkey a life.
'use strict';

/** Advance every patrolling knife along its line. */
function updateKnives(dt, time) {
  if (!G.world) return;
  for (const knife of G.world.knives) {
    const offset = Math.sin(time * 1.4 + knife.phase) * knife.range;
    if (knife.horizontal) {
      knife.x = knife.cx + offset;
      knife.y = knife.cy;
    } else {
      knife.x = knife.cx;
      knife.y = knife.cy + offset;
    }
  }
}

/** Check the turkey against knives and ovens; a hit costs a life. */
function checkHazardHits() {
  const t = G.turkey;
  if (!t || G.state !== 'playing' || t.invulnerableTime > 0) return;
  if (!G.world) return;
  for (const knife of G.world.knives) {
    if (distanceBetween(t.x, t.y, knife.x, knife.y) < t.radius + knife.radius - 8) {
      hurtTurkey('A carving knife nicked you!');
      return;
    }
  }
}

/** Draw a patrolling carving knife: steel blade, dark handle, bright glint. */
function drawKnife(ctx, knife, time) {
  ctx.save();
  ctx.translate(knife.x, knife.y);
  const angle = knife.horizontal ? 0.5 : 1.1;
  ctx.rotate(angle + Math.sin(time * 2 + knife.phase) * 0.08);
  // Danger glow under the blade.
  ctx.fillStyle = 'rgba(255, 80, 40, 0.16)';
  ctx.beginPath();
  ctx.arc(0, 0, 34, 0, Math.PI * 2);
  ctx.fill();
  // Blade.
  ctx.fillStyle = '#dfe6ea';
  ctx.strokeStyle = '#8a97a3';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-34, -6);
  ctx.lineTo(18, -7);
  ctx.lineTo(34, 0);
  ctx.lineTo(18, 7);
  ctx.lineTo(-34, 6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Glint.
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-20, -3);
  ctx.lineTo(8, -4);
  ctx.stroke();
  // Handle.
  ctx.fillStyle = '#4a2c14';
  ctx.fillRect(-48, -6, 16, 12);
  ctx.fillStyle = '#c8a24a';
  ctx.fillRect(-34, -6, 3, 12);
  ctx.restore();
}

/** Draw an oven: brick body, glowing door, heat shimmer ring. */
function drawOven(ctx, oven, time) {
  const flicker = 0.7 + Math.sin(time * 6 + oven.x) * 0.3;
  // Heat ring.
  ctx.save();
  ctx.globalAlpha = 0.25 * flicker;
  ctx.strokeStyle = '#ff7a2a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(oven.x + oven.w / 2, oven.y + oven.h / 2, oven.heatRadius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Body.
  ctx.fillStyle = '#7a3b26';
  ctx.fillRect(oven.x, oven.y, oven.w, oven.h);
  ctx.fillStyle = '#8f4a30';
  ctx.fillRect(oven.x + 6, oven.y + 6, oven.w - 12, oven.h - 12);
  // Glowing door.
  ctx.fillStyle = 'rgba(255, ' + Math.floor(120 + 80 * flicker) + ', 30, 0.95)';
  ctx.fillRect(oven.x + 22, oven.y + 22, oven.w - 44, oven.h - 40);
  ctx.strokeStyle = '#3a1c10';
  ctx.lineWidth = 3;
  ctx.strokeRect(oven.x + 22, oven.y + 22, oven.w - 44, oven.h - 40);
  // Door bars.
  ctx.beginPath();
  ctx.moveTo(oven.x + 22, oven.y + oven.h / 2);
  ctx.lineTo(oven.x + oven.w - 22, oven.y + oven.h / 2);
  ctx.stroke();
  // Chimney.
  ctx.fillStyle = '#5a2c1c';
  ctx.fillRect(oven.x + oven.w / 2 - 10, oven.y - 18, 20, 18);
  // Heat waves.
  ctx.strokeStyle = 'rgba(255, 160, 60, 0.7)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    const wx = oven.x + 20 + i * 34;
    const wy = oven.y - 8 - Math.sin(time * 3 + i) * 4;
    ctx.beginPath();
    ctx.moveTo(wx, wy);
    ctx.quadraticCurveTo(wx + 6, wy - 8, wx, wy - 14);
    ctx.stroke();
  }
  // "HOT" warning.
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HOT!', oven.x + oven.w / 2, oven.y + oven.h - 8);
}
