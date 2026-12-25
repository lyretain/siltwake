// Kestrel wind-sailing: sail trim, wind efficiency, silt-boost and squall skim.

import { SKIFF, WORLD } from './config.js';
import { clamp, wrapAngle } from './math3d.js';

export function createSkiff(world, wind, upgrades) {
  const state = {
    x: -448,
    z: 404,
    y: WORLD.water + SKIFF.hover,
    vx: 0,
    vz: 0,
    heading: -0.6,
    speed: 0,
    boost: 1,
    charge: 0.35,
    occupied: false,
    bob: 0,
    lean: 0,
    trim: 0,
    efficiency: 0.5,
    boosting: false,
  };

  function reset() {
    state.x = -448;
    state.z = 404;
    state.vx = 0;
    state.vz = 0;
    state.heading = -0.6;
    state.speed = 0;
    state.boost = 1;
    state.charge = 0.35;
    state.occupied = false;
    state.bob = 0;
    state.trim = 0;
    state.boosting = false;
    state.y = world.walkHeight(state.x, state.z) + SKIFF.hover;
  }

  function step(dt, axis) {
    state.bob += dt * (2.2 + state.speed * 0.08);
    if (!state.occupied) {
      state.speed *= Math.exp(-dt * 2);
      state.boosting = false;
      state.y = world.walkHeight(state.x, state.z) + SKIFF.hover + Math.sin(state.bob) * 0.12;
      return;
    }
    if (axis.trim) state.trim = clamp(state.trim + axis.trim * dt * 1.4, -0.9, 0.9);
    state.efficiency = wind ? wind.efficiency(state.heading, state.trim) : 0.7;
    const cap = upgrades ? upgrades.boostCap() : 1;
    const wantBoost = (axis.sprint || axis.boost) && state.charge > 0.08;
    state.boosting = wantBoost;
    const cruise = (SKIFF.cruise + (upgrades ? upgrades.cruiseBonus() : 0)) * (0.55 + state.efficiency * 0.55);
    const max = wantBoost ? cruise + 18 : cruise;
    if (axis.z !== 0) state.speed += axis.z * SKIFF.accel * dt * (0.7 + state.efficiency * 0.4);
    state.speed *= Math.exp(-SKIFF.drag * 0.08 * dt);
    state.speed = clamp(state.speed, -max * 0.35, max);
    state.heading = wrapAngle(state.heading + axis.x * SKIFF.turn * dt * (0.45 + Math.min(1, Math.abs(state.speed) / 12)));
    state.lean += ((-axis.x * Math.min(1, Math.abs(state.speed) / 18)) - state.lean) * Math.min(1, dt * 6);
    const fx = Math.sin(state.heading);
    const fz = Math.cos(state.heading);
    state.vx = fx * state.speed;
    state.vz = fz * state.speed;
    if (wind) {
      const hit = wind.hitRing(state.x, state.z);
      if (hit) state.charge = clamp(state.charge + 0.45, 0, cap);
      const squall = wind.hitSquall(state.x, state.z);
      if (squall) {
        if (squall.edge) state.charge = clamp(state.charge + dt * 0.35, 0, cap);
        else {
          state.x += Math.sin(wind.state.dir) * 10 * dt;
          state.z += Math.cos(wind.state.dir) * 10 * dt;
        }
      }
    }
    let nx = state.x + state.vx * dt;
    let nz = state.z + state.vz * dt;
    if (world.blocked(nx, nz) || Math.abs(nx) > WORLD.half - 16 || Math.abs(nz) > WORLD.half - 16) {
      nx = state.x;
      nz = state.z;
      state.speed *= 0.4;
    }
    state.x = nx;
    state.z = nz;
    const ground = world.walkHeight(state.x, state.z);
    state.y = ground + SKIFF.hover + Math.sin(state.bob) * 0.16 + Math.min(0.5, Math.abs(state.speed) * 0.012);
    if (wantBoost) state.charge = clamp(state.charge - dt * 0.28, 0, cap);
    else state.charge = clamp(state.charge + dt * 0.06 + state.efficiency * dt * 0.05, 0, cap);
    state.boost = state.charge / cap;
  }

  reset();
  return { state, reset, step };
}
