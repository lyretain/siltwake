// World wind, sail efficiency, silt-boost rings and drifting dust-devils.

import { LANDMARKS } from './config.js';
import { clamp, wrapAngle } from './math3d.js';

export function createWind(seed) {
  const state = {
    dir: 0.85,
    strength: 0.72,
    ribbons: [],
  };
  for (let i = 0; i < 12; i += 1) {
    state.ribbons.push({
      x: ((i * 97 + seed * 13) % 1400) - 700,
      z: ((i * 53 + seed * 7) % 1400) - 700,
      y: 10 + (i % 5) * 3.2,
      phase: i * 0.7,
    });
  }

  const rings = [];
  const haven = LANDMARKS.find((m) => m.id === 'reedhaven');
  const route = LANDMARKS.filter((m) => m.lantern);
  for (let i = 0; i < route.length; i += 1) {
    const b = route[i];
    const dx = haven.x - b.x;
    const dz = haven.z - b.z;
    const len = Math.hypot(dx, dz) || 1;
    rings.push({
      id: i,
      x: b.x + (dx / len) * 34,
      z: b.z + (dz / len) * 34,
      r: 10.5,
      cool: 0,
    });
  }

  const squalls = [
    { x: -180, z: 120, r: 16, spin: 0 },
    { x: 80, z: -160, r: 18, spin: 1.2 },
    { x: -260, z: -80, r: 15, spin: 2.4 },
    { x: 240, z: 180, r: 17, spin: 0.6 },
  ];

  function step(dt, clock) {
    state.dir = 0.85 + Math.sin(clock * 0.07 + seed) * 0.55;
    state.strength = 0.62 + Math.sin(clock * 0.11) * 0.18;
    for (const ribbon of state.ribbons) {
      ribbon.phase += dt * (0.8 + state.strength);
      ribbon.x += Math.sin(state.dir) * state.strength * 18 * dt;
      ribbon.z += Math.cos(state.dir) * state.strength * 18 * dt;
      if (ribbon.x > 760) ribbon.x -= 1520;
      if (ribbon.z > 760) ribbon.z -= 1520;
      if (ribbon.x < -760) ribbon.x += 1520;
      if (ribbon.z < -760) ribbon.z += 1520;
    }
    for (const ring of rings) ring.cool = Math.max(0, ring.cool - dt);
    for (const squall of squalls) {
      squall.spin += dt * 2.4;
      squall.x += Math.sin(state.dir + squall.spin * 0.15) * 6 * dt;
      squall.z += Math.cos(state.dir + squall.spin * 0.15) * 6 * dt;
    }
  }

  function efficiency(heading, trim) {
    const sail = heading + trim;
    const delta = Math.abs(wrapAngle(sail - state.dir));
    const aligned = 1 - clamp(delta / Math.PI, 0, 1);
    return clamp(0.28 + aligned * 0.72 * state.strength + 0.12, 0.2, 1);
  }

  function hitRing(x, z) {
    for (const ring of rings) {
      if (ring.cool > 0) continue;
      if (Math.hypot(x - ring.x, z - ring.z) < ring.r) {
        ring.cool = 6;
        return ring;
      }
    }
    return null;
  }

  function hitSquall(x, z) {
    for (const squall of squalls) {
      const d = Math.hypot(x - squall.x, z - squall.z);
      if (d < squall.r) return { squall, d, edge: d > squall.r * 0.55 };
    }
    return null;
  }

  function gather(x, z) {
    state.ribbons.forEach((ribbon, i) => {
      ribbon.x = x + ((i * 23) % 120) - 60;
      ribbon.z = z + ((i * 17) % 90) - 36;
      ribbon.y = 11 + (i % 4) * 3.1;
    });
  }

  return { state, rings, squalls, step, efficiency, hitRing, hitSquall, gather };
}

export function drawWindRibbons(ctx, wind, project, world) {
  ctx.save();
  ctx.lineCap = 'round';
  for (const ribbon of wind.state.ribbons) {
    const y = world.walkHeight(ribbon.x, ribbon.z) + ribbon.y;
    ctx.beginPath();
    let started = false;
    for (let i = 0; i < 10; i += 1) {
      const t = i / 9;
      const px = ribbon.x + Math.sin(wind.state.dir) * t * 42 + Math.sin(ribbon.phase + t * 2.2) * 1.4;
      const pz = ribbon.z + Math.cos(wind.state.dir) * t * 42;
      const py = y + Math.sin(ribbon.phase * 1.1 + t * 2.4) * 1.1;
      const p = project(px, py, pz);
      if (!p) continue;
      if (!started) {
        ctx.moveTo(p.x, p.y);
        started = true;
      } else ctx.lineTo(p.x, p.y);
    }
    ctx.strokeStyle = `rgba(255, 236, 190, ${0.22 + wind.state.strength * 0.18})`;
    ctx.lineWidth = 2.0;
    ctx.stroke();
  }
  ctx.restore();
}
