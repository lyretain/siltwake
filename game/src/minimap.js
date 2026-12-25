// Corner chart: shaded biomes, player heading, skiff, route and discovered landmarks.

import { LANDMARKS, WORLD } from './config.js';

export function drawMinimap(ctx, world, game, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(10, 18, 20, 0.86)';
  ctx.strokeStyle = 'rgba(232, 177, 90, 0.62)';
  ctx.lineWidth = 2;
  roundRect(ctx, 0, 0, size, size, 12);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  roundRect(ctx, 7, 7, size - 14, size - 14, 8);
  ctx.clip();

  const cells = 64;
  const inner = size - 14;
  for (let iz = 0; iz < cells; iz += 1) {
    for (let ix = 0; ix < cells; ix += 1) {
      const wx = -WORLD.half + ((ix + 0.5) / cells) * WORLD.size;
      const wz = -WORLD.half + ((iz + 0.5) / cells) * WORLD.size;
      ctx.fillStyle = shade(world, wx, wz);
      ctx.fillRect(7 + (ix / cells) * inner, 7 + (iz / cells) * inner, inner / cells + 0.6, inner / cells + 0.6);
    }
  }

  const toMap = (wx, wz) => ({
    x: 7 + ((wx + WORLD.half) / WORLD.size) * inner,
    y: 7 + ((wz + WORLD.half) / WORLD.size) * inner,
  });

  const litMarks = LANDMARKS.filter((m) => m.lantern && game.quests.lanterns.find((l) => l.id === m.id)?.lit);
  ctx.strokeStyle = 'rgba(255, 210, 110, 0.8)';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < litMarks.length - 1; i += 1) {
    const a = toMap(litMarks[i].x, litMarks[i].z);
    const b = toMap(litMarks[i + 1].x, litMarks[i + 1].z);
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }

  if (game.route) {
    const a = toMap(game.player.x, game.player.z);
    const b = toMap(game.route.x, game.route.z);
    ctx.strokeStyle = 'rgba(255, 214, 120, 0.95)';
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  for (const mark of LANDMARKS) {
    const p = toMap(mark.x, mark.z);
    const lit = game.quests.lanterns.find((l) => l.id === mark.id);
    ctx.fillStyle = mark.lantern ? (lit && lit.lit ? '#ffd27a' : '#d36a4a') : '#7ad0c8';
    ctx.beginPath();
    ctx.arc(p.x, p.y, mark.kind === 'spire' ? 4.4 : 3.3, 0, Math.PI * 2);
    ctx.fill();
  }

  if (game.field) {
    for (const site of game.field.salvage) {
      if (site.taken) continue;
      const p = toMap(site.x, site.z);
      ctx.fillStyle = '#7ad0c8';
      ctx.fillRect(p.x - 1.6, p.y - 1.6, 3.2, 3.2);
    }
  }

  const sk = toMap(game.skiff.x, game.skiff.z);
  ctx.fillStyle = '#f4ead4';
  ctx.fillRect(sk.x - 2.2, sk.y - 2.2, 4.4, 4.4);

  const pl = toMap(game.player.x, game.player.z);
  ctx.save();
  ctx.translate(pl.x, pl.y);
  ctx.rotate(game.player.heading);
  ctx.fillStyle = '#3aa39a';
  ctx.beginPath();
  ctx.moveTo(0, -7);
  ctx.lineTo(4.5, 5.5);
  ctx.lineTo(-4.5, 5.5);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.restore();

  ctx.fillStyle = '#f4ead4';
  ctx.font = '11px system-ui, sans-serif';
  ctx.fillText('SURVEY', x + 12, y - 7);
  ctx.fillStyle = '#e8b15a';
  ctx.fillText('N', x + size - 22, y + 18);
}

function shade(world, x, z) {
  const c = world.sampleColor(x, z);
  const h = world.heightAt(x, z);
  const hx = world.heightAt(x + 8, z) - world.heightAt(x - 8, z);
  const light = 0.78 + Math.max(-0.18, Math.min(0.22, -hx * 0.03)) + Math.min(0.12, h / 180);
  return `rgb(${(c[0] * light * 255) | 0},${(c[1] * light * 255) | 0},${(c[2] * light * 255) | 0})`;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
