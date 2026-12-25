// On-foot traveller: walking, sprint, jump, dune drops and the reed-wing glider.

import { FOOT } from './config.js';
import { clamp, wrapAngle } from './math3d.js';

export function createPlayer(world) {
  const state = {
    x: -424, z: 368, y: 0, vx: 0, vz: 0, vy: 0,
    heading: 0.4, gait: 0, stamina: 1, riding: false,
    air: false, gliding: false, alt: 0, lastGround: 0,
  };

  function reset() {
    state.x = -424; state.z = 368; state.vx = 0; state.vz = 0; state.vy = 0;
    state.heading = 0.4; state.gait = 0; state.stamina = 1; state.riding = false;
    state.air = false; state.gliding = false; state.alt = 0;
    state.y = world.walkHeight(state.x, state.z);
    state.lastGround = state.y;
  }

  function launch(boost) {
    state.air = true;
    state.vy = boost || 8.5;
    state.gliding = false;
  }

  function deploy() {
    if (!state.air && state.y - world.walkHeight(state.x, state.z) < 1.2) return false;
    state.air = true;
    state.gliding = true;
    if (state.vy < -4.2) state.vy = -4.2;
    return true;
  }

  function step(dt, axis, camYaw, env) {
    if (state.riding) return;
    const wishX = Math.sin(camYaw) * axis.z + Math.cos(camYaw) * axis.x;
    const wishZ = Math.cos(camYaw) * axis.z - Math.sin(camYaw) * axis.x;
    const wishLen = Math.hypot(wishX, wishZ);
    const sprinting = axis.sprint && state.stamina > 0.05 && wishLen > 0 && !state.gliding;
    const speed = state.gliding ? 16 : sprinting ? FOOT.sprint : FOOT.walk;
    const slope = world.slopeAt(state.x, state.z);
    const wet = world.heightAt(state.x, state.z) < 7.2 ? 0.78 : 1;
    const max = speed * (state.air ? 1 : wet) * (1 - clamp(slope, 0, 1) * (state.air ? 0 : 0.35));
    if (wishLen > 0) {
      const nx = wishX / wishLen;
      const nz = wishZ / wishLen;
      state.vx += nx * FOOT.accel * dt * (state.gliding ? 0.55 : 1);
      state.vz += nz * FOOT.accel * dt * (state.gliding ? 0.55 : 1);
      state.heading = wrapAngle(Math.atan2(nx, nz));
    }
    const damp = Math.exp(-FOOT.friction * dt * (state.air ? 0.25 : 1));
    if (wishLen === 0) {
      state.vx *= damp;
      state.vz *= damp;
    }
    const v = Math.hypot(state.vx, state.vz);
    if (v > max) {
      state.vx *= max / v;
      state.vz *= max / v;
    }
    if (env && env.wind && state.gliding) {
      state.vx += Math.sin(env.wind.dir) * env.wind.strength * 10 * dt;
      state.vz += Math.cos(env.wind.dir) * env.wind.strength * 10 * dt;
    }
    let nx = state.x + state.vx * dt;
    let nz = state.z + state.vz * dt;
    if (world.blocked(nx, state.z) && !state.air) {
      nx = state.x;
      state.vx = 0;
    }
    if (world.blocked(nx, nz) && !state.air) {
      nz = state.z;
      state.vz = 0;
    }
    state.x = nx;
    state.z = nz;
    const ground = world.walkHeight(state.x, state.z);
    if (!state.air) {
      if (state.lastGround - ground > 1.8 && Math.hypot(state.vx, state.vz) > 5) {
        state.air = true;
        state.vy = -0.4;
        state.y = state.lastGround;
      } else {
        state.y = ground;
        state.lastGround = ground;
      }
    }
    if (state.air) {
      if (axis.boost) state.gliding = true;
      const thermal = env && env.thermalAt ? env.thermalAt(state.x, state.z) : null;
      if (thermal) {
        state.vy += 14 * dt;
        state.gliding = true;
      }
      const sink = state.gliding ? 3.1 : 16;
      state.vy -= sink * dt;
      if (state.gliding) state.vy = Math.max(state.vy, -4.2);
      if (env && env.wind && state.gliding) state.vy += env.wind.strength * 1.6 * dt;
      state.y += state.vy * dt;
      state.alt = Math.max(0, state.y - ground);
      if (state.gliding) state.stamina = clamp(state.stamina - dt * 0.08, 0, 1);
      if (state.y <= ground + 0.08) {
        state.y = ground;
        state.air = false;
        state.gliding = false;
        state.vy = 0;
        state.alt = 0;
        state.lastGround = ground;
        if (env && env.skiff && Math.hypot(state.x - env.skiff.x, state.z - env.skiff.z) < 10) {
          state.x = env.skiff.x + 3.2;
          state.z = env.skiff.z + 2.4;
          state.y = world.walkHeight(state.x, state.z);
        }
      }
    } else {
      state.alt = 0;
    }
    state.gait += Math.hypot(state.vx, state.vz) * dt * 1.7;
    if (sprinting) state.stamina = clamp(state.stamina - dt * 0.28, 0, 1);
    else if (!state.gliding) state.stamina = clamp(state.stamina + dt * 0.18, 0, 1);
  }

  reset();
  return { state, reset, step, launch, deploy };
}
