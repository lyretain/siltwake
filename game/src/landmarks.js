// Sculpted landmark silhouettes: stilt harbor, glyph obelisk, canyon arch, shrine, choir, lighthouse, orrery, watch.

import { LANDMARKS } from './config.js';
import { createMeshBuilder } from './meshes.js';

const WOOD = [0.40, 0.26, 0.14];
const REED = [0.64, 0.52, 0.26];
const THATCH = [0.50, 0.34, 0.16];
const STONE = [0.56, 0.50, 0.42];
const AMBER = [0.88, 0.62, 0.26];
const GLYPH = [0.98, 0.82, 0.42];
const COPPER = [0.74, 0.38, 0.20];
const TEAL = [0.20, 0.46, 0.48];
const SALT = [0.90, 0.88, 0.80];
const BRASS = [0.76, 0.60, 0.28];
const LANTERN = [0.98, 0.82, 0.42];
const DARK = [0.16, 0.14, 0.12];
const WINDOW = [0.18, 0.28, 0.32];
const CLOTH = [0.72, 0.28, 0.18];

function hut(b, x, y, z, yaw) {
  b.addCylinder(x, y, z, 0.32, 5.0, WOOD, 6);
  b.addBox(x, y + 5.5, z, 7.6, 3.3, 6.4, REED, yaw);
  b.addBox(x, y + 5.7, z, 1.2, 1.3, 0.2, WINDOW, yaw);
  b.addCone(x, y + 7.15, z, 5.4, 3.6, THATCH, 9);
  b.addBox(x, y + 4.15, z, 8.2, 0.22, 6.8, WOOD, yaw);
  b.addBox(x + 2.2, y + 7.6, z, 0.6, 1.5, 0.6, STONE, yaw);
}

function placeVillage(b, x, y, z) {
  b.addBox(x, y + 0.4, z, 52, 0.5, 16, WOOD, 0.08);
  b.addBox(x + 20, y + 0.15, z + 12, 22, 0.35, 4.4, WOOD, 0.35);
  b.addCylinder(x + 28, y, z + 16, 0.28, 4.2, WOOD, 5);
  const huts = [[-12, -6, 0.1], [8, -5, -0.2], [-3, 8, 0.3], [13, 7, 0.15], [-16, 6, -0.1]];
  for (const [dx, dz, yaw] of huts) hut(b, x + dx, y, z + dz, yaw);
  b.addCylinder(x + 4, y + 3.6, z - 1, 0.16, 4.8, WOOD, 6);
  b.addBox(x + 4, y + 8.4, z - 1, 1.2, 1.4, 1.2, LANTERN, 0);
  b.addBox(x - 22, y + 6.4, z + 2, 0.18, 2.6, 1.5, CLOTH, 0.2);
}

function placeObelisk(b, x, y, z) {
  b.addCylinder(x, y, z, 9.4, 1.2, STONE, 14);
  b.addCylinder(x, y + 1.2, z, 7.2, 1.3, STONE, 12);
  b.addCylinder(x, y + 2.5, z, 5.2, 1.2, [0.62, 0.52, 0.36], 10);
  b.addCylinder(x, y + 3.7, z, 3.4, 8.4, AMBER, 6);
  b.addCylinder(x, y + 12.1, z, 2.7, 8.2, [0.92, 0.66, 0.28], 6);
  b.addCylinder(x, y + 20.3, z, 2.05, 7.4, AMBER, 6);
  for (let i = 0; i < 5; i += 1) {
    b.addRing(x, y + 6.2 + i * 3.6, z, 3.5 - i * 0.28, 0.16, GLYPH, 12, 0.2);
  }
  b.addRing(x, y + 13.4, z, 5.8, 0.22, BRASS, 18, 0.45);
  b.addRing(x, y + 19.6, z, 4.6, 0.18, BRASS, 16, -0.55);
  b.addCone(x, y + 27.7, z, 2.5, 6.8, [0.96, 0.74, 0.32], 6);
  b.addCylinder(x, y + 17.8, z, 0.85, 1.8, LANTERN, 8);
}

function placeArch(b, x, y, z) {
  b.addBox(x - 12, y + 11, z, 4.6, 22, 5.2, COPPER, 0.06);
  b.addBox(x + 12, y + 11, z, 4.6, 22, 5.2, COPPER, -0.06);
  b.addBox(x - 12, y + 2.4, z, 6.6, 4.8, 6.4, [0.48, 0.28, 0.18], 0.06);
  b.addBox(x + 12, y + 2.4, z, 6.6, 4.8, 6.4, [0.48, 0.28, 0.18], -0.06);
  b.addBox(x, y + 22.4, z, 30, 3.4, 5.6, COPPER, 0);
  b.addRing(x, y + 18.5, z, 9.5, 0.35, [0.82, 0.50, 0.24], 14, 1.57);
  b.addBox(x, y + 17.8, z, 1.6, 1.9, 1.6, LANTERN, 0);
}

function placeShrine(b, x, y, z) {
  b.addCylinder(x, y, z, 11.5, 0.9, TEAL, 16);
  b.addCylinder(x, y + 0.9, z, 8.4, 0.7, STONE, 12);
  b.addCylinder(x, y + 1.6, z, 1.6, 11.6, STONE, 8);
  b.addRing(x, y + 10.2, z, 6.8, 0.34, TEAL, 18, 0.18);
  b.addRing(x, y + 10.2, z, 4.5, 0.26, [0.72, 0.78, 0.74], 16, -0.4);
  b.addBox(x, y + 13.2, z, 1.6, 1.9, 1.6, LANTERN, 0);
}

function placeSpire(b, x, y, z) {
  b.addCylinder(x, y, z, 13.2, 2.2, STONE, 12);
  b.addCylinder(x, y + 2.2, z, 10.6, 1.3, STONE, 10);
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2;
    b.addCylinder(x + Math.cos(a) * 7.6, y + 3.4, z + Math.sin(a) * 7.6, 1.45, 26 + i * 1.6, STONE, 7);
    b.addCone(x + Math.cos(a) * 7.6, y + 29.4 + i * 1.6, z + Math.sin(a) * 7.6, 1.8, 4.8, STONE, 7);
  }
  b.addCylinder(x, y + 3.4, z, 3.1, 40, [0.50, 0.44, 0.36], 8);
  b.addCone(x, y + 43.4, z, 3.9, 8.6, AMBER, 8);
  b.addBox(x, y + 22.6, z, 1.8, 2.0, 1.8, LANTERN, 0);
}

function placeLight(b, x, y, z) {
  b.addBox(x + 11, y + 0.28, z + 7, 18, 0.38, 3.8, WOOD, 0.48);
  b.addCylinder(x + 18, y, z + 10, 0.28, 3.4, WOOD, 6);
  b.addCylinder(x, y, z, 7.2, 1.5, SALT, 16);
  b.addCylinder(x, y + 1.5, z, 3.7, 7.2, SALT, 16);
  b.addCylinder(x, y + 8.7, z, 3.45, 7.2, [0.70, 0.24, 0.16], 16);
  b.addCylinder(x, y + 15.9, z, 3.2, 7.2, SALT, 16);
  b.addCylinder(x, y + 23.1, z, 4.6, 2.2, [0.58, 0.20, 0.16], 16);
  b.addCylinder(x, y + 25.3, z, 3.3, 2.6, [0.92, 0.86, 0.62], 14);
  b.addRing(x, y + 26.6, z, 3.8, 0.2, BRASS, 16, 0);
  b.addCylinder(x, y + 26.4, z, 1.15, 2.4, LANTERN, 10);
  b.addCone(x, y + 28.8, z, 3.6, 2.4, [0.55, 0.20, 0.16], 12);
  b.addBox(x, y + 6.2, z + 3.5, 1.2, 1.7, 0.2, WINDOW, 0);
}

function placeOrrery(b, x, y, z) {
  b.addCylinder(x, y, z, 9.2, 1.3, BRASS, 14);
  b.addCylinder(x, y + 1.3, z, 2.1, 6.6, STONE, 8);
  b.addRing(x, y + 9.4, z, 12.6, 0.38, BRASS, 22, 0.5);
  b.addRing(x, y + 9.4, z, 9.0, 0.30, [0.55, 0.42, 0.22], 20, -0.7);
  b.addRing(x, y + 9.4, z, 5.6, 0.24, AMBER, 18, 1.1);
  b.addBox(x, y + 9.4, z, 1.6, 1.9, 1.6, LANTERN, 0);
}

function placeWatch(b, x, y, z) {
  b.addCylinder(x, y, z, 4.1, 18.6, STONE, 8);
  b.addBox(x, y + 19.4, z, 9.2, 2.0, 9.2, DARK, 0.3);
  for (let i = 0; i < 4; i += 1) {
    const a = (i / 4) * Math.PI * 2 + 0.3;
    b.addBox(x + Math.cos(a) * 3.8, y + 21.1, z + Math.sin(a) * 3.8, 1.3, 1.5, 1.3, STONE, a);
  }
  b.addBox(x, y + 21.5, z, 1.5, 1.8, 1.5, LANTERN, 0);
  b.addBox(x + 0.2, y + 23.5, z, 0.14, 2.5, 1.5, CLOTH, 0.3);
}

const PLACERS = {
  village: placeVillage,
  obelisk: placeObelisk,
  arch: placeArch,
  shrine: placeShrine,
  spire: placeSpire,
  light: placeLight,
  orrery: placeOrrery,
  watch: placeWatch,
};

export function buildLandmarkMesh(world) {
  const b = createMeshBuilder();
  for (const mark of LANDMARKS) {
    const y = world.walkHeight(mark.x, mark.z);
    PLACERS[mark.kind](b, mark.x, y, mark.z);
  }
  return b.build();
}

export function buildFoliageMesh(world, items) {
  const b = createMeshBuilder();
  for (const item of items) {
    if (item.kind === 'reed' || item.kind === 'cattail') {
      const green = item.kind === 'cattail' ? [0.32, 0.42, 0.18] : [0.34, 0.48, 0.22];
      const lean = Math.sin(item.yaw) * 0.35;
      for (let k = 0; k < 3; k += 1) {
        const ox = Math.cos(item.yaw + k * 2.1) * 0.18 * item.s;
        const oz = Math.sin(item.yaw + k * 2.1) * 0.18 * item.s;
        const blade = item.s * (0.85 + k * 0.12);
        b.addCylinder(item.x + ox, item.y, item.z + oz, 0.045 * item.s, blade, green, 4, false);
        b.addCylinder(item.x + ox + lean, item.y + blade * 0.72, item.z + oz + 0.12, 0.03 * item.s, blade * 0.42, [0.42, 0.54, 0.24], 4, false);
      }
      if (item.kind === 'cattail') b.addCylinder(item.x, item.y + item.s * 1.05, item.z, 0.10 * item.s, 0.36 * item.s, [0.42, 0.26, 0.12], 5);
    } else if (item.kind === 'pine') {
      b.addCylinder(item.x, item.y, item.z, 0.22, item.s * 0.4, WOOD, 5);
      b.addCone(item.x, item.y + item.s * 0.2, item.z, item.s * 0.55, item.s * 0.68, [0.20, 0.34, 0.22], 6);
      b.addCone(item.x, item.y + item.s * 0.52, item.z, item.s * 0.40, item.s * 0.6, [0.18, 0.32, 0.20], 6);
    } else if (item.kind === 'scrub') {
      b.addCone(item.x, item.y, item.z, item.s * 0.7, item.s * 0.7, [0.50, 0.40, 0.20], 6);
      b.addCylinder(item.x, item.y, item.z, item.s * 0.45, item.s * 0.28, [0.42, 0.34, 0.18], 6);
    } else if (item.kind === 'crystal') {
      b.addCone(item.x, item.y, item.z, item.s * 0.26, item.s * 1.2, [0.78, 0.86, 0.90], 5);
    } else {
      b.addCylinder(item.x, item.y, item.z, item.s * 0.55, item.s * 0.45, COPPER, 6);
      b.addBox(item.x, item.y + item.s * 0.35, item.z, item.s * 0.8, item.s * 0.4, item.s * 0.7, [0.58, 0.32, 0.18], item.yaw);
    }
  }
  return b.build();
}

export function lanternAnchor(mark, world) {
  const y = world.walkHeight(mark.x, mark.z);
  if (mark.kind === 'spire') return { x: mark.x, y: y + 22.6, z: mark.z };
  if (mark.kind === 'light') return { x: mark.x, y: y + 27.4, z: mark.z };
  if (mark.kind === 'obelisk') return { x: mark.x, y: y + 18.6, z: mark.z };
  if (mark.kind === 'arch') return { x: mark.x, y: y + 17.8, z: mark.z };
  if (mark.kind === 'orrery') return { x: mark.x, y: y + 9.4, z: mark.z };
  if (mark.kind === 'watch') return { x: mark.x, y: y + 21.5, z: mark.z };
  if (mark.kind === 'shrine') return { x: mark.x, y: y + 13.2, z: mark.z };
  return { x: mark.x, y: y + 8, z: mark.z };
}
