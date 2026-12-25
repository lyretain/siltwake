// Resonant pylons around each Watch-Lantern, plus the sky-beam network they unlock.

import { LANDMARKS } from './config.js';

const OFFSETS = [
  [16, 4],
  [-10, 14],
  [-8, -15],
];

export function createRelay() {
  const pylons = [];
  for (const mark of LANDMARKS) {
    if (!mark.lantern) continue;
    OFFSETS.forEach((off, i) => {
      pylons.push({
        id: `${mark.id}-${i}`,
        mark: mark.id,
        x: mark.x + off[0],
        z: mark.z + off[1],
        on: false,
      });
    });
  }

  function forMark(id) {
    return pylons.filter((p) => p.mark === id);
  }

  function aligned(id) {
    const list = forMark(id);
    return list.length > 0 && list.every((p) => p.on);
  }

  function litOrder(lanterns) {
    return LANDMARKS.filter((m) => m.lantern && lanterns.find((l) => l.id === m.id)?.lit);
  }

  function nextAfter(id, lanterns) {
    const lit = new Set(lanterns.filter((l) => l.lit).map((l) => l.id));
    return LANDMARKS.find((m) => m.lantern && m.id !== id && !lit.has(m.id))
      || LANDMARKS.find((m) => m.id === 'reedhaven');
  }

  function activate(id) {
    const pylon = pylons.find((p) => p.id === id);
    if (!pylon || pylon.on) return null;
    pylon.on = true;
    return pylon;
  }

  function reset() {
    for (const pylon of pylons) pylon.on = false;
  }

  return { pylons, forMark, aligned, litOrder, nextAfter, activate, reset };
}

export function drawRelayBeams(ctx, relay, quests, world, project, lanternAnchor, night) {
  for (const mark of LANDMARKS) {
    if (!mark.lantern) continue;
    const core = lanternAnchor(mark, world);
    const coreP = project(core.x, core.y, core.z);
    const lit = quests.lanterns.find((l) => l.id === mark.id)?.lit;
    for (const pylon of relay.forMark(mark.id)) {
      if (!pylon.on) continue;
      const y = world.walkHeight(pylon.x, pylon.z) + 6.1;
      const a = project(pylon.x, y, pylon.z);
      if (!a || !coreP) continue;
      ctx.strokeStyle = lit ? 'rgba(255, 214, 120, 0.95)' : 'rgba(140, 236, 224, 0.92)';
      ctx.lineWidth = (lit ? 4 : 3.2) + (night || 0) * 2.4;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(coreP.x, coreP.y);
      ctx.stroke();
    }
    if (!lit || !coreP) continue;
    const next = relay.nextAfter(mark.id, quests.lanterns);
    const dest = next ? project(next.x, world.walkHeight(next.x, next.z) + 18, next.z) : null;
    const sky = project(core.x, core.y + 54, core.z);
    ctx.strokeStyle = `rgba(255, 206, 110, ${0.88 + (night || 0) * 0.1})`;
    ctx.lineWidth = 4.5 + (night || 0) * 3.2;
    ctx.beginPath();
    ctx.moveTo(coreP.x, coreP.y);
    if (dest) {
      const midX = (coreP.x + dest.x) / 2;
      const midY = Math.min(coreP.y, dest.y) - 110;
      ctx.quadraticCurveTo(midX, midY, dest.x, dest.y);
    } else if (sky) {
      ctx.lineTo(sky.x, sky.y);
    }
    ctx.stroke();
    ctx.strokeStyle = `rgba(255, 244, 210, ${0.38 + (night || 0) * 0.28})`;
    ctx.lineWidth = 12 + (night || 0) * 10;
    ctx.stroke();
  }
}

export function drawFresnel(ctx, mark, world, project, clock) {
  const y = world.walkHeight(mark.x, mark.z) + 27.6;
  const origin = project(mark.x, y, mark.z);
  if (!origin) return;
  const ang = clock * 0.85;
  ctx.save();
  ctx.translate(origin.x, origin.y);
  ctx.rotate(ang);
  const beam = ctx.createLinearGradient(0, 0, 280, 0);
  beam.addColorStop(0, 'rgba(255, 226, 140, 0.72)');
  beam.addColorStop(1, 'rgba(255, 226, 140, 0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(280, -28);
  ctx.lineTo(280, 28);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
