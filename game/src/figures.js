// Stylized surveyor, townsfolk, Kestrel, pylons, boost rings, seeds and dust-devils.

import { NPCS } from './config.js';
import { createMeshBuilder } from './meshes.js';

const CLOAK = [0.16, 0.56, 0.54];
const CLOAK_DARK = [0.10, 0.32, 0.34];
const SCARF = [0.86, 0.62, 0.28];
const SKIN = [0.90, 0.74, 0.58];
const BOOT = [0.22, 0.16, 0.12];
const HAT = [0.28, 0.20, 0.14];
const SATCHEL = [0.46, 0.30, 0.16];
const LANTERN = [0.98, 0.82, 0.42];
const HULL = [0.70, 0.42, 0.18];
const HULL_DARK = [0.38, 0.22, 0.10];
const SAIL = [0.95, 0.90, 0.76];
const RIB = [0.78, 0.62, 0.32];
const MAST = [0.34, 0.22, 0.12];
const SKI = [0.45, 0.86, 0.82];
const SHADOW = [0.07, 0.09, 0.09];
const SEED = [0.55, 0.86, 0.80];
const PYLON = [0.42, 0.78, 0.74];
const PYLON_ON = [0.98, 0.84, 0.42];
const RING = [0.98, 0.78, 0.36];
const SQUALL = [0.72, 0.62, 0.42];
const SCALE = 1.85;

function shadow(b, x, y, z, radius) {
  b.addCylinder(x, y + 0.04, z, radius, 0.05, SHADOW, 12);
}

function person(b, x, y, z, heading, gait, coat, hat, lean) {
  const swing = Math.sin(gait * 6) * 0.36;
  const bob = Math.abs(Math.sin(gait * 6)) * 0.08;
  const c = Math.cos(heading);
  const s = Math.sin(heading);
  const px = (lx, lz) => x + (lx * c + lz * s) * SCALE;
  const pz = (lx, lz) => z + (-lx * s + lz * c) * SCALE;
  const yy = (v) => y + v * SCALE + bob;
  b.addBox(px(-0.22, 0.08 + swing), yy(0.55), pz(-0.22, 0.08 + swing), 0.30 * SCALE, 1.12 * SCALE, 0.30 * SCALE, BOOT, heading);
  b.addBox(px(0.22, 0.08 - swing), yy(0.55), pz(0.22, 0.08 - swing), 0.30 * SCALE, 1.12 * SCALE, 0.30 * SCALE, BOOT, heading);
  b.addCone(x - s * 0.22, yy(0.62), z - c * 0.22, 0.92 * SCALE, 1.55 * SCALE, CLOAK_DARK, 9);
  b.addCone(x - s * 0.08, yy(0.78), z - c * 0.08, 0.70 * SCALE, 1.28 * SCALE, coat, 8);
  b.addBox(x, yy(1.42), z, 0.78 * SCALE, 0.96 * SCALE, 0.46 * SCALE, coat, heading + lean * 0.18);
  b.addBox(px(-0.54, 0.02), yy(1.36), pz(-0.54, 0.02), 0.22 * SCALE, 0.92 * SCALE, 0.22 * SCALE, coat, heading);
  b.addBox(px(0.54, 0.02), yy(1.36), pz(0.54, 0.02), 0.22 * SCALE, 0.92 * SCALE, 0.22 * SCALE, coat, heading);
  b.addBox(px(0.42, -0.18), yy(1.18), pz(0.42, -0.18), 0.34 * SCALE, 0.42 * SCALE, 0.22 * SCALE, SATCHEL, heading);
  b.addBox(px(-0.38, 0.22), yy(1.55), pz(-0.38, 0.22), 0.18 * SCALE, 0.18 * SCALE, 0.55 * SCALE, SCARF, heading);
  b.addBox(px(-0.12, -0.42 - lean * 0.2), yy(1.42), pz(-0.12, -0.42 - lean * 0.2), 0.22 * SCALE, 0.16 * SCALE, 0.85 * SCALE, SCARF, heading);
  b.addCylinder(x, yy(1.92), z, 0.28 * SCALE, 0.44 * SCALE, SKIN, 8);
  b.addCylinder(x, yy(2.28), z, 0.34 * SCALE, 0.16 * SCALE, hat, 8);
  b.addCylinder(x, yy(2.40), z, 0.50 * SCALE, 0.07 * SCALE, hat, 8);
  b.addBox(px(0.58, 0.1), yy(1.05), pz(0.58, 0.1), 0.22 * SCALE, 0.26 * SCALE, 0.22 * SCALE, LANTERN, heading);
}

function kestrel(b, skiff, world) {
  const s = Math.sin(skiff.heading);
  const c = Math.cos(skiff.heading);
  const trim = skiff.trim || 0;
  shadow(b, skiff.x, world.walkHeight(skiff.x, skiff.z), skiff.z, skiff.occupied ? 3.6 : 3.0);
  b.addBox(skiff.x, skiff.y + 0.16, skiff.z, 2.7, 0.62, 5.8, HULL, skiff.heading);
  b.addBox(skiff.x + s * 2.7, skiff.y + 0.26, skiff.z + c * 2.7, 1.7, 0.48, 2.5, HULL, skiff.heading);
  b.addBox(skiff.x + s * 3.9, skiff.y + 0.38, skiff.z + c * 3.9, 0.78, 0.34, 1.6, HULL, skiff.heading);
  b.addBox(skiff.x - s * 3.2, skiff.y + 0.34, skiff.z - c * 3.2, 2.2, 0.34, 1.5, HULL_DARK, skiff.heading);
  b.addBox(skiff.x + c * 0.95, skiff.y - 0.16, skiff.z - s * 0.95, 0.32, 0.14, 6.8, SKI, skiff.heading);
  b.addBox(skiff.x - c * 0.95, skiff.y - 0.16, skiff.z + s * 0.95, 0.32, 0.14, 6.8, SKI, skiff.heading);
  b.addBox(skiff.x - s * 3.6, skiff.y + 0.72, skiff.z - c * 3.6, 0.14, 1.2, 0.85, MAST, skiff.heading);
  b.addCylinder(skiff.x, skiff.y + 0.48, skiff.z, 0.13, 6.2, MAST, 7);
  const sailYaw = skiff.heading + 0.82 + trim;
  const billow = 0.28 + Math.abs(trim) * 0.25;
  for (let i = 0; i < 6; i += 1) {
    const w = 4.6 - i * 0.48;
    const yy = skiff.y + 1.35 + i * 0.72;
    const reach = 1.55 + billow * (i / 5);
    b.addBox(skiff.x + Math.cos(sailYaw) * reach, yy, skiff.z - Math.sin(sailYaw) * reach, w, 0.68, 0.09, i % 2 ? [0.98, 0.94, 0.82] : SAIL, sailYaw);
    b.addBox(skiff.x + Math.cos(sailYaw) * reach, yy, skiff.z - Math.sin(sailYaw) * reach, w, 0.07, 0.12, RIB, sailYaw);
  }
  if (skiff.boosting) {
    b.addBox(skiff.x - s * 5.2, skiff.y + 0.18, skiff.z - c * 5.2, 1.1, 0.14, 4.4, [0.98, 0.82, 0.40], skiff.heading);
    b.addBox(skiff.x - s * 8.0, skiff.y + 0.10, skiff.z - c * 8.0, 0.7, 0.10, 3.2, [0.98, 0.90, 0.62], skiff.heading);
    b.addBox(skiff.x - s * 10.4, skiff.y + 0.06, skiff.z - c * 10.4, 0.4, 0.08, 2.2, [1.0, 0.94, 0.72], skiff.heading);
  }
}

function glider(b, player) {
  const y = player.y + 3.8;
  b.addBox(player.x, y, player.z, 11.2, 0.16, 3.6, [0.86, 0.68, 0.30], player.heading);
  b.addBox(player.x, y + 0.1, player.z, 9.4, 0.1, 0.22, [0.98, 0.84, 0.46], player.heading);
  b.addBox(player.x, player.y + 2.3, player.z, 0.08, 2.8, 0.08, MAST, 0);
  b.addBox(player.x, y - 0.18, player.z, 0.1, 0.1, 3.1, RIB, player.heading);
}

function fieldMeshes(b, world, live) {
  const field = live.field;
  if (!field) return;
  if (live.skiff && field.state.cargo) {
    const s = Math.sin(live.skiff.heading);
    const c = Math.cos(live.skiff.heading);
    b.addBox(live.skiff.x - s * 1.6, live.skiff.y + 1.05, live.skiff.z - c * 1.6, 1.45, 1.15, 1.45, [0.86, 0.62, 0.28], live.skiff.heading);
    b.addBox(live.skiff.x - s * 1.6 + c * 1.05, live.skiff.y + 0.92, live.skiff.z - c * 1.6 - s * 1.05, 1.05, 0.88, 1.05, [0.70, 0.48, 0.22], live.skiff.heading);
  }
  for (const camp of field.camps) {
    const y = world.walkHeight(camp.x, camp.z);
    b.addCylinder(camp.x, y, camp.z, 1.45, 0.4, [0.28, 0.18, 0.12], 8);
    b.addCone(camp.x, y + 0.22, camp.z, 1.15, 2.4, [0.98, 0.55, 0.18], 6);
    b.addCone(camp.x, y + 0.85, camp.z, 0.58, 1.45, [1.0, 0.86, 0.42], 5);
  }
  for (const site of field.salvage) {
    if (site.taken) continue;
    const y = world.walkHeight(site.x, site.z);
    b.addRing(site.x, y + 0.2, site.z, 3.4, 0.18, [0.35, 0.86, 0.80], 14, 0);
    b.addCylinder(site.x, y, site.z, 0.22, 1.6, [0.55, 0.42, 0.22], 6);
  }
  for (const course of field.courses) {
    const sy = world.walkHeight(course.start.x, course.start.z);
    b.addCylinder(course.start.x, sy, course.start.z, 0.7, 3.4, [0.92, 0.78, 0.32], 7);
    course.gates.forEach((gate, i) => {
      const y = world.walkHeight(gate.x, gate.z) + 5.4;
      const active = field.state.race && field.state.race.id === course.id && field.state.race.gate === i;
      b.addRing(gate.x, y, gate.z, 5.1, 0.28, active ? [1.0, 0.86, 0.38] : [0.72, 0.62, 0.32], 16, 1.57);
      b.addCylinder(gate.x - 5.1, world.walkHeight(gate.x, gate.z), gate.z, 0.22, 5.4, [0.70, 0.52, 0.22], 6);
      b.addCylinder(gate.x + 5.1, world.walkHeight(gate.x, gate.z), gate.z, 0.22, 5.4, [0.70, 0.52, 0.22], 6);
    });
  }
  for (const shrine of field.shrines) {
    const y = world.walkHeight(shrine.x, shrine.z);
    b.addBox(shrine.x, y + 7.4, shrine.z, 18, 0.45, 0.7, [0.78, 0.60, 0.26], 0.2);
    b.addCylinder(shrine.x - 8.4, y, shrine.z, 0.35, 7.6, [0.70, 0.52, 0.22], 6);
    b.addCylinder(shrine.x + 8.4, y, shrine.z, 0.35, 7.6, [0.70, 0.52, 0.22], 6);
    for (const chime of shrine.chimes) {
      b.addCylinder(chime.x, y + 3.4, chime.z, 0.28, 2.6, chime.hit > 0 ? [1.0, 0.88, 0.42] : [0.82, 0.64, 0.28], 7);
      if (chime.hit > 0 || shrine.flash > 0) b.addRing(chime.x, y + 4.6, chime.z, 1.5, 0.1, [1.0, 0.86, 0.42], 10, 0);
    }
  }
  for (const beacon of field.beacons) {
    const y = world.walkHeight(beacon.x, beacon.z);
    b.addCylinder(beacon.x, y, beacon.z, 0.28, 3.2, beacon.sampled ? [0.45, 0.78, 0.70] : [0.86, 0.62, 0.28], 6);
  }
  if (live.night > 0.35) {
    for (const spore of field.spores) {
      const y = world.walkHeight(spore.x, spore.z);
      if (y < 7) continue;
      b.addCone(spore.x, y + 0.2, spore.z, 0.18, 0.7 + Math.sin(spore.p) * 0.15, [0.55, 0.86, 0.92], 5);
    }
  }
  for (const ping of field.state.pings) {
    b.addCylinder(ping.x, ping.y, ping.z, 0.22, 16, [0.35, 0.92, 0.86], 5);
  }
  if (field.state.dredge) {
    const site = field.state.dredge.site;
    const src = live.player && !live.player.riding ? live.player : live.skiff;
    if (src) b.addBox((src.x + site.x) / 2, (src.y + 5.2) / 2, (src.z + site.z) / 2, 0.1, Math.hypot(src.x - site.x, src.z - site.z), 0.1, [0.86, 0.74, 0.42], Math.atan2(site.x - src.x, site.z - src.z));
  }
}

export function buildFigureMesh(world, live) {
  const b = createMeshBuilder();
  const { player, skiff, seeds, relay, wind } = live;
  kestrel(b, skiff, world);
  if (skiff.occupied) {
    person(b, skiff.x, skiff.y + 0.38, skiff.z, skiff.heading, 0.2, CLOAK, HAT, skiff.lean || 0);
  }
  if (!player.riding) {
    shadow(b, player.x, world.walkHeight(player.x, player.z), player.z, player.gliding ? 1.8 : 1.15);
    person(b, player.x, player.y, player.z, player.heading, player.gait, CLOAK, HAT, 0);
    if (player.gliding) glider(b, player);
  }
  fieldMeshes(b, world, live);
  for (const npc of NPCS) {
    const y = world.walkHeight(npc.x, npc.z);
    shadow(b, npc.x, y, npc.z, 1.05);
    person(b, npc.x, y, npc.z, 0.35, 0, npc.coat, npc.id === 'pell' ? [0.42, 0.28, 0.16] : HAT, 0);
  }
  for (const seed of seeds) {
    if (seed.taken) continue;
    const y = world.walkHeight(seed.x, seed.z);
    b.addCone(seed.x, y + 0.12, seed.z, 0.32, 0.8, SEED, 5);
    b.addCone(seed.x, y + 0.58, seed.z, 0.24, 0.46, [0.78, 0.94, 0.90], 5);
  }
  if (relay) {
    for (const pylon of relay.pylons) {
      const y = world.walkHeight(pylon.x, pylon.z);
      b.addCylinder(pylon.x, y, pylon.z, 0.72, 1.3, [0.40, 0.36, 0.30], 7);
      b.addCone(pylon.x, y + 1.3, pylon.z, 0.95, 5.2, pylon.on ? PYLON_ON : PYLON, 6);
      b.addRing(pylon.x, y + 3.6, pylon.z, 1.55, 0.12, pylon.on ? PYLON_ON : [0.55, 0.62, 0.60], 14, 0.25);
      b.addCylinder(pylon.x, y + 5.6, pylon.z, 0.28, 0.7, pylon.on ? [1.0, 0.92, 0.62] : [0.70, 0.88, 0.84], 6);
    }
  }
  if (wind) {
    for (const ring of wind.rings) {
      const y = world.walkHeight(ring.x, ring.z) + 3.8;
      b.addRing(ring.x, y, ring.z, ring.r, 0.42, ring.cool > 0 ? [0.55, 0.50, 0.36] : RING, 22, 1.15);
      b.addRing(ring.x, y, ring.z, ring.r * 0.82, 0.16, [1.0, 0.92, 0.62], 18, 1.15);
    }
    for (const squall of wind.squalls) {
      const y = world.walkHeight(squall.x, squall.z);
      for (let i = 0; i < 5; i += 1) {
        const a = squall.spin + i * 1.2;
        b.addCone(squall.x + Math.cos(a) * (2 + i), y + i * 1.6, squall.z + Math.sin(a) * (2 + i), 1.4 + i * 0.5, 2.2, SQUALL, 5);
      }
    }
  }
  return b.build();
}
