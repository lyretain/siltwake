// Procedural silt sea: height, moisture, biome, walk height and the terrain mesh.

import { BIOME, BIOME_COLOR, LANDMARKS, WORLD } from './config.js';
import { fbm, ridge } from './noise.js';
import { clamp, lerp, smooth } from './math3d.js';
import { createRng } from './rng.js';

function region(x, z, cx, cz, radius) {
  const d = Math.hypot(x - cx, z - cz);
  return smooth(clamp(1 - d / radius, 0, 1));
}

export function createWorld(seed) {
  const rng = createRng(seed);
  const size = WORLD.size;
  const half = WORLD.half;

  function heightAt(x, z) {
    const nx = x / 220;
    const nz = z / 220;
    let h = 8 + fbm(nx, nz, seed, 5) * 20;
    h += ridge(nx * 0.55, nz * 0.55, seed + 3) * 12;
    h += region(x, z, 30, 20, 210) * 30;
    h += region(x, z, 470, -70, 180) * 18;
    h += region(x, z, 210, 430, 200) * (4 + ridge(x / 90, z / 90, seed + 7) * 7);
    h -= region(x, z, -390, -290, 210) * 16;
    if (region(x, z, -390, -290, 180) > 0.4 && fbm(x / 52, z / 52, seed + 9, 3) > 0.64) h = Math.min(h, WORLD.water - 0.25);
    h -= region(x, z, -90, -370, 190) * 6;
    h -= region(x, z, -430, 390, 170) * 3.2;
    h += Math.sin(x * 0.012) * Math.cos(z * 0.01) * 1.6;
    const edge = Math.max(Math.abs(x), Math.abs(z)) / half;
    if (edge > 0.86) h -= (edge - 0.86) * 40;
    return h;
  }

  function moistureAt(x, z) {
    return fbm(x / 260 + 8, z / 260 - 3, seed + 11, 4);
  }

  function biomeAt(x, z) {
    const h = heightAt(x, z);
    const m = moistureAt(x, z);
    if (h < WORLD.water + 0.35) return BIOME.silt;
    if (region(x, z, -430, 390, 150) > 0.22) return BIOME.reed;
    if (region(x, z, 210, 430, 200) > 0.22) return BIOME.dune;
    if (region(x, z, 470, -70, 170) > 0.28) return BIOME.copper;
    if (region(x, z, -390, -290, 190) > 0.28) return BIOME.salt;
    if (region(x, z, -90, -370, 170) > 0.28) return BIOME.fen;
    if (region(x, z, 30, 20, 160) > 0.32 || h > 38) return BIOME.mesa;
    if (h > 16 && m < 0.42) return BIOME.dune;
    if (m > 0.55 || region(x, z, -430, 390, 170) > 0.2) return BIOME.reed;
    return h < 12 ? BIOME.silt : BIOME.reed;
  }

  function walkHeight(x, z) {
    return Math.max(heightAt(x, z), WORLD.water);
  }

  function slopeAt(x, z) {
    const e = 2.2;
    const hx = heightAt(x + e, z) - heightAt(x - e, z);
    const hz = heightAt(x, z + e) - heightAt(x, z - e);
    return Math.hypot(hx, hz) / (e * 2);
  }

  function blocked(x, z) {
    if (Math.abs(x) > half - 18 || Math.abs(z) > half - 18) return true;
    for (const mark of LANDMARKS) {
      if (mark.kind === 'village') continue;
      if (Math.hypot(x - mark.x, z - mark.z) < mark.radius * 0.42) return true;
    }
    return slopeAt(x, z) > 1.35 && heightAt(x, z) > WORLD.water + 1;
  }

  function tintAt(x, z) {
    const biome = biomeAt(x, z);
    const base = BIOME_COLOR[biome];
    const y = heightAt(x, z);
    const slope = slopeAt(x, z);
    const n = fbm(x / 36, z / 36, seed + 21, 3);
    const shade = 0.78 + n * 0.34;
    const wet = y < WORLD.water + 1.1 ? 0.74 : 1;
    let r = base[0] * shade * wet;
    let g = base[1] * shade * wet;
    let b = base[2] * shade * wet;
    if (slope > 0.55) {
      const rock = clamp((slope - 0.55) / 0.8, 0, 1);
      r = lerp(r, 0.42, rock * 0.55);
      g = lerp(g, 0.36, rock * 0.55);
      b = lerp(b, 0.30, rock * 0.55);
    }
    if (biome === BIOME.salt) {
      const crack = ridge(x / 28, z / 28, seed + 41);
      r *= 0.92 + crack * 0.12;
      g *= 0.94 + crack * 0.08;
      b = lerp(b, 0.70, crack * 0.25);
    }
    if (biome === BIOME.dune) {
      const band = 0.5 + 0.5 * Math.sin(x * 0.035 + z * 0.02);
      r *= 0.92 + band * 0.12;
      g *= 0.90 + band * 0.10;
    }
    const ao = 0.86 + clamp(y / 40, 0, 1) * 0.14;
    return [r * ao, g * ao, b * ao];
  }

  function buildTerrain() {
    const n = WORLD.mesh;
    const position = [];
    const normal = [];
    const color = [];
    const index = [];
    const step = size / n;
    for (let iz = 0; iz <= n; iz += 1) {
      for (let ix = 0; ix <= n; ix += 1) {
        const x = -half + ix * step;
        const z = -half + iz * step;
        const y = heightAt(x, z);
        const hx = heightAt(x + 2, z) - heightAt(x - 2, z);
        const hz = heightAt(x, z + 2) - heightAt(x, z - 2);
        let nx = -hx;
        let ny = 4;
        let nz = -hz;
        const len = Math.hypot(nx, ny, nz) || 1;
        nx /= len; ny /= len; nz /= len;
        const c = tintAt(x, z);
        position.push(x, y, z);
        normal.push(nx, ny, nz);
        color.push(c[0], c[1], c[2]);
      }
    }
    for (let iz = 0; iz < n; iz += 1) {
      for (let ix = 0; ix < n; ix += 1) {
        const i = iz * (n + 1) + ix;
        index.push(i, i + n + 1, i + 1, i + 1, i + n + 1, i + n + 2);
      }
    }
    return {
      position: new Float32Array(position),
      normal: new Float32Array(normal),
      color: new Float32Array(color),
      index: (n + 1) * (n + 1) > 65535 ? new Uint32Array(index) : new Uint16Array(index),
    };
  }

  function scatterFoliage() {
    const items = [];
    for (let i = 0; i < 1500; i += 1) {
      const x = (rng() * 2 - 1) * (half - 30);
      const z = (rng() * 2 - 1) * (half - 30);
      const biome = biomeAt(x, z);
      const y = heightAt(x, z);
      if (y < WORLD.water + 0.25) continue;
      if (LANDMARKS.some((m) => Math.hypot(x - m.x, z - m.z) < m.radius + 5)) continue;
      if (biome === BIOME.reed || biome === BIOME.fen) {
        items.push({ kind: rng() > 0.82 ? 'cattail' : 'reed', x, z, y, s: 1.5 + rng() * 2.1, yaw: rng() * 6.28 });
      } else if (biome === BIOME.dune && rng() > 0.42) {
        items.push({ kind: 'scrub', x, z, y, s: 0.7 + rng() * 0.9, yaw: rng() * 6.28 });
      } else if (biome === BIOME.mesa && rng() > 0.32) {
        items.push({ kind: 'pine', x, z, y, s: 2.6 + rng() * 2.6, yaw: rng() * 6.28 });
      } else if (biome === BIOME.copper && rng() > 0.58) {
        items.push({ kind: 'rock', x, z, y, s: 1.0 + rng() * 1.8, yaw: rng() * 6.28 });
      } else if (biome === BIOME.salt && rng() > 0.72) {
        items.push({ kind: 'crystal', x, z, y, s: 0.7 + rng() * 0.8, yaw: rng() * 6.28 });
      }
    }
    for (let i = 0; i < 80; i += 1) {
      const x = -430 + (rng() * 2 - 1) * 70;
      const z = 390 + (rng() * 2 - 1) * 70;
      const y = heightAt(x, z);
      if (y < WORLD.water + 0.2) continue;
      if (Math.hypot(x + 430, z - 390) < 22) continue;
      items.push({ kind: 'reed', x, z, y, s: 1.6 + rng() * 1.8, yaw: rng() * 6.28 });
    }
    return items;
  }

  function scatterSeeds() {
    const seeds = [];
    for (let i = 0; i < 22; i += 1) {
      let x = 0;
      let z = 0;
      for (let tries = 0; tries < 20; tries += 1) {
        x = (rng() * 2 - 1) * (half - 50);
        z = (rng() * 2 - 1) * (half - 50);
        if (heightAt(x, z) > WORLD.water + 0.6 && !blocked(x, z)) break;
      }
      seeds.push({ id: i, x, z, taken: false });
    }
    return seeds;
  }

  return {
    seed,
    heightAt,
    moistureAt,
    biomeAt,
    walkHeight,
    slopeAt,
    blocked,
    buildTerrain,
    scatterFoliage,
    scatterSeeds,
    sampleColor(x, z) {
      const c = tintAt(x, z);
      const y = heightAt(x, z);
      const wet = y < WORLD.water ? 0.62 : 1;
      return [c[0] * wet, c[1] * wet, c[2] * wet];
    },
  };
}

export function groundTint(world, x, z) {
  const c = world.sampleColor(x, z);
  return `rgb(${(c[0] * 255) | 0},${(c[1] * 255) | 0},${(c[2] * 255) | 0})`;
}
