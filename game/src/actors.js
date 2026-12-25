// One diegetic waypoint tag, lantern bloom, pylon sparks and seed glints.

export function drawWaypoint(ctx, p, name, meters) {
  const label = `${name}  ·  ${Math.max(1, meters | 0)}m`;
  ctx.save();
  ctx.font = '13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  const w = Math.max(92, ctx.measureText(label).width + 18);
  ctx.fillStyle = 'rgba(10, 18, 22, 0.78)';
  ctx.fillRect(p.x - w / 2, p.y - 34, w, 20);
  ctx.fillStyle = '#ffe7b0';
  ctx.fillText(label, p.x, p.y - 19);
  ctx.fillStyle = 'rgba(255, 214, 120, 0.95)';
  ctx.beginPath();
  ctx.moveTo(p.x, p.y - 10);
  ctx.lineTo(p.x + 8, p.y);
  ctx.lineTo(p.x, p.y + 6);
  ctx.lineTo(p.x - 8, p.y);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawNameplate(ctx, p, name) {
  ctx.save();
  ctx.font = '12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  const w = Math.max(54, ctx.measureText(name).width + 16);
  ctx.fillStyle = 'rgba(10, 18, 22, 0.72)';
  ctx.fillRect(p.x - w / 2, p.y - 22, w, 18);
  ctx.fillStyle = '#f4ead4';
  ctx.fillText(name, p.x, p.y - 9);
  ctx.restore();
}

export function drawLanternGlow(ctx, p, lit) {
  const g = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, lit ? 36 : 16);
  g.addColorStop(0, lit ? 'rgba(255, 214, 120, 0.9)' : 'rgba(180, 90, 60, 0.32)');
  g.addColorStop(1, 'rgba(255, 214, 120, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(p.x, p.y, lit ? 36 : 16, 0, Math.PI * 2);
  ctx.fill();
}

export function drawSeedSpark(ctx, p) {
  ctx.fillStyle = 'rgba(170, 230, 220, 0.85)';
  ctx.beginPath();
  ctx.arc(p.x, p.y, 3.2, 0, Math.PI * 2);
  ctx.fill();
}
