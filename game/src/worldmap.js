// Full-frame nautical survey chart: contours, wind, lantern beams, relics and upgrades.

import { BIOME_NAME, FONT_DISPLAY, FONT_UI, LANDMARKS, PALETTE, SEED_GOAL, WORLD } from './config.js';
import { UPGRADES } from './upgrades.js';

let chartCache = null;

function chartLayer(world, mapW, mapH) {
  if (chartCache && chartCache.w === mapW && chartCache.h === mapH) return chartCache.canvas;
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(2, Math.round(mapW * 2));
  canvas.height = Math.max(2, Math.round(mapH * 2));
  const g = canvas.getContext('2d');
  const cellsX = 280;
  const cellsZ = 230;
  for (let iz = 0; iz < cellsZ; iz += 1) {
    for (let ix = 0; ix < cellsX; ix += 1) {
      const wx = -WORLD.half + ((ix + 0.5) / cellsX) * WORLD.size;
      const wz = -WORLD.half + ((iz + 0.5) / cellsZ) * WORLD.size;
      g.fillStyle = shadeBlend(world, wx, wz);
      g.fillRect((ix / cellsX) * canvas.width, (iz / cellsZ) * canvas.height, canvas.width / cellsX + 1.2, canvas.height / cellsZ + 1.2);
    }
  }
  g.strokeStyle = 'rgba(255, 244, 220, 0.22)';
  g.lineWidth = 1;
  for (let level = 10; level <= 36; level += 6) {
    g.beginPath();
    for (let iz = 2; iz < cellsZ - 2; iz += 2) {
      for (let ix = 2; ix < cellsX - 2; ix += 2) {
        const wx = -WORLD.half + (ix / cellsX) * WORLD.size;
        const wz = -WORLD.half + (iz / cellsZ) * WORLD.size;
        const h = world.heightAt(wx, wz);
        const hx = world.heightAt(wx + 10, wz);
        if ((h - level) * (hx - level) < 0) {
          const px = (ix / cellsX) * canvas.width;
          const py = (iz / cellsZ) * canvas.height;
          g.moveTo(px, py);
          g.lineTo(px + 3.2, py + 0.4);
        }
      }
    }
    g.stroke();
  }
  chartCache = { w: mapW, h: mapH, canvas };
  return canvas;
}

export function drawWorldMap(ctx, world, game, width, height) {
  ctx.fillStyle = '#141c1a';
  ctx.fillRect(0, 0, width, height);

  const pad = 18;
  const panelW = 392;
  const x = pad;
  const y = pad;
  const mapW = width - panelW - pad * 3;
  const mapH = height - pad * 2;

  ctx.fillStyle = '#24302a';
  ctx.fillRect(x - 6, y - 6, mapW + 12, mapH + 12);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, mapW, mapH);
  ctx.clip();
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(chartLayer(world, mapW, mapH), x, y, mapW, mapH);

  const toMap = (wx, wz) => ({
    x: x + ((wx + WORLD.half) / WORLD.size) * mapW,
    y: y + ((wz + WORLD.half) / WORLD.size) * mapH,
  });

  if (game.wind) {
    ctx.strokeStyle = 'rgba(170, 230, 220, 0.72)';
    ctx.fillStyle = 'rgba(170, 230, 220, 0.72)';
    ctx.lineWidth = 1.6;
    for (let iz = 0; iz < 8; iz += 1) {
      for (let ix = 0; ix < 9; ix += 1) {
        const wx = -640 + ix * 160;
        const wz = -640 + iz * 170;
        const a = toMap(wx, wz);
        const b = toMap(wx + Math.sin(game.wind.dir) * 54, wz + Math.cos(game.wind.dir) * 54);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
        const ang = Math.atan2(b.y - a.y, b.x - a.x);
        ctx.beginPath();
        ctx.moveTo(b.x, b.y);
        ctx.lineTo(b.x - Math.cos(ang - 0.45) * 7, b.y - Math.sin(ang - 0.45) * 7);
        ctx.lineTo(b.x - Math.cos(ang + 0.45) * 7, b.y - Math.sin(ang + 0.45) * 7);
        ctx.closePath();
        ctx.fill();
      }
    }
  }

  const lit = LANDMARKS.filter((m) => m.lantern && game.quests.lanterns.find((l) => l.id === m.id)?.lit);
  ctx.strokeStyle = 'rgba(255, 210, 110, 0.85)';
  ctx.lineWidth = 2;
  for (let i = 0; i < lit.length - 1; i += 1) {
    const a = toMap(lit[i].x, lit[i].z);
    const b = toMap(lit[i + 1].x, lit[i + 1].z);
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }

  if (game.route) {
    const a = toMap(game.player.x, game.player.z);
    const b = toMap(game.route.x, game.route.z);
    ctx.strokeStyle = '#ffe2a0';
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  if (game.relay && game.upgrades?.owned.compass) {
    for (const pylon of game.relay.pylons) {
      const p = toMap(pylon.x, pylon.z);
      ctx.fillStyle = pylon.on ? '#ffe2a0' : '#7ad0c8';
      ctx.fillRect(p.x - 2, p.y - 2, 4, 4);
    }
  }
  if (game.field) {
    for (const site of game.field.salvage) {
      if (site.taken) continue;
      const p = toMap(site.x, site.z);
      ctx.fillStyle = '#7ad0c8';
      ctx.fillRect(p.x - 5, p.y - 5, 10, 10);
    }
    ctx.strokeStyle = 'rgba(255, 214, 120, 0.95)';
    ctx.lineWidth = 2.8;
    for (const course of game.field.courses) {
      ctx.beginPath();
      const s = toMap(course.start.x, course.start.z);
      ctx.moveTo(s.x, s.y);
      for (const gate of course.gates) {
        const g = toMap(gate.x, gate.z);
        ctx.lineTo(g.x, g.y);
      }
      ctx.stroke();
      ctx.fillStyle = '#ffe2a0';
      const buoy = toMap(course.start.x, course.start.z);
      ctx.fillRect(buoy.x - 3, buoy.y - 3, 6, 6);
      for (const gate of course.gates) {
        const g = toMap(gate.x, gate.z);
        ctx.beginPath();
        ctx.arc(g.x, g.y, 3.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    for (const camp of game.field.camps) {
      const p = toMap(camp.x, camp.z);
      ctx.fillStyle = '#e8b15a';
      ctx.beginPath();
      ctx.arc(p.x, p.y, 4.4, 0, Math.PI * 2);
      ctx.fill();
    }
    for (const shrine of game.field.shrines) {
      const p = toMap(shrine.x, shrine.z);
      ctx.fillStyle = shrine.done ? '#ffe2a0' : '#d8b15a';
      ctx.fillRect(p.x - 5, p.y - 5, 10, 10);
    }
  }

  ctx.font = `12px ${FONT_UI}`;
  for (const mark of LANDMARKS) {
    const p = toMap(mark.x, mark.z);
    const litMark = game.quests.lanterns.find((l) => l.id === mark.id);
    ctx.fillStyle = mark.lantern ? (litMark && litMark.lit ? '#ffd27a' : '#e07050') : '#7ad0c8';
    ctx.beginPath();
    ctx.arc(p.x, p.y, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f4ead4';
    ctx.fillText(mark.name, p.x + 8, p.y + 4);
  }

  const pl = toMap(game.player.x, game.player.z);
  ctx.fillStyle = '#3aa39a';
  ctx.beginPath();
  ctx.arc(pl.x, pl.y, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const panelX = width - panelW - pad;
  ctx.fillStyle = PALETTE.panel;
  ctx.fillRect(panelX, y, panelW, mapH);
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.strokeRect(panelX, y, panelW, mapH);
  ctx.fillStyle = PALETTE.amber;
  ctx.font = `26px ${FONT_DISPLAY}`;
  ctx.fillText('Siltwake Chart', panelX + 22, y + 42);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `15px ${FONT_UI}`;
  wrap(ctx, game.quest.title, panelX + 22, y + 76, panelW - 44, 18);
  ctx.fillStyle = PALETTE.muted;
  wrap(ctx, game.quest.detail, panelX + 22, y + 118, panelW - 44, 18);
  ctx.fillStyle = PALETTE.cream;
  ctx.fillText(`Lanterns  ${game.lit} / 7`, panelX + 22, y + 180);
  ctx.fillText(`Glass seeds  ${game.quests.seeds} / ${SEED_GOAL}`, panelX + 22, y + 204);
  ctx.fillText(`Biome  ${BIOME_NAME[world.biomeAt(game.player.x, game.player.z)]}`, panelX + 22, y + 228);
  ctx.fillStyle = PALETTE.cream;
  const field = game.field;
  ctx.fillText(`Codex  ${field ? field.codex.length : 0} relics`, panelX + 22, y + 252);
  ctx.fillText(`Contract  ${field && field.contract ? field.contract.title : 'none'}`, panelX + 22, y + 274);
  const medals = field ? `${field.medals.salt || '—'} / ${field.medals.dune || '—'} / ${field.medals.reed || '—'}` : '—';
  ctx.fillText(`Regatta  ${medals}`, panelX + 22, y + 296);
  ctx.fillStyle = PALETTE.amber;
  ctx.fillText('Kestrel fittings', panelX + 22, y + 328);
  UPGRADES.forEach((item, i) => {
    const owned = game.upgrades?.owned[item.id];
    ctx.fillStyle = owned ? '#ffd27a' : PALETTE.muted;
    ctx.fillText(`${owned ? '●' : '○'}  ${item.name}`, panelX + 22, y + 352 + i * 22);
  });
  ctx.fillStyle = PALETTE.muted;
  wrap(ctx, 'Teal squares are salvage. Gold traces are regatta gates. Click to pin a waypoint. M closes.', panelX + 22, y + mapH - 78, panelW - 44, 18);

  return { x, y, w: mapW, h: mapH };
}

export function mapClickToWorld(click, layout) {
  if (!layout) return null;
  if (click.x < layout.x || click.y < layout.y || click.x > layout.x + layout.w || click.y > layout.y + layout.h) return null;
  return {
    x: -WORLD.half + ((click.x - layout.x) / layout.w) * WORLD.size,
    z: -WORLD.half + ((click.y - layout.y) / layout.h) * WORLD.size,
  };
}

function shade(world, x, z) {
  const c = world.sampleColor(x, z);
  const hx = world.heightAt(x + 10, z) - world.heightAt(x - 10, z);
  const light = 0.82 + Math.max(-0.16, Math.min(0.20, -hx * 0.025));
  return [c[0] * light, c[1] * light, c[2] * light];
}

function shadeBlend(world, x, z) {
  const a = shade(world, x, z);
  const b = shade(world, x + 8, z);
  const c = shade(world, x, z + 8);
  const d = shade(world, x - 8, z - 8);
  const r = (a[0] + b[0] + c[0] + d[0]) * 0.25;
  const g = (a[1] + b[1] + c[1] + d[1]) * 0.25;
  const bl = (a[2] + b[2] + c[2] + d[2]) * 0.25;
  return `rgb(${(r * 255) | 0},${(g * 255) | 0},${(bl * 255) | 0})`;
}

function wrap(ctx, text, x, y, width, line) {
  const words = text.split(' ');
  let row = '';
  let yy = y;
  for (const word of words) {
    const next = row ? `${row} ${word}` : word;
    if (ctx.measureText(next).width > width) {
      ctx.fillText(row, x, yy);
      row = word;
      yy += line;
    } else row = next;
  }
  if (row) ctx.fillText(row, x, yy);
}
