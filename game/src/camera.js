// Third-person camera that sits behind the traveller and frames the horizon.

import { CAMERA } from './config.js';
import { clamp, lerp, lookAt, mat4, multiply, perspective } from './math3d.js';

export function createCamera() {
  const view = mat4();
  const proj = mat4();
  const viewProj = mat4();
  const eye = { x: 0, y: 12, z: 0 };
  const target = { x: 0, y: 4, z: 0 };
  let yaw = 0.6;
  let pitch = 0.28;
  let dist = CAMERA.footDist;

  function orbit(dx, dy) {
    yaw -= dx * 0.005;
    pitch = clamp(pitch + dy * 0.004, 0.08, 0.72);
  }

  function follow(focus, heading, riding, dt) {
    const wantDist = riding ? CAMERA.skiffDist : CAMERA.footDist;
    const wantHeight = riding ? CAMERA.skiffHeight : CAMERA.footHeight;
    dist = lerp(dist, wantDist, 1 - Math.exp(-dt * 4));
    const cy = Math.cos(pitch);
    const ox = Math.sin(yaw) * dist * cy;
    const oz = Math.cos(yaw) * dist * cy;
    const wantEye = {
      x: focus.x - ox,
      y: focus.y + wantHeight + Math.sin(pitch) * dist * 0.35,
      z: focus.z - oz,
    };
    const k = 1 - Math.exp(-dt * 6);
    eye.x = lerp(eye.x, wantEye.x, k);
    eye.y = lerp(eye.y, wantEye.y, k);
    eye.z = lerp(eye.z, wantEye.z, k);
    target.x = lerp(target.x, focus.x + Math.sin(heading) * CAMERA.look * 0.15, k);
    target.y = lerp(target.y, focus.y + (riding ? 2.6 : 2.0), k);
    target.z = lerp(target.z, focus.z + Math.cos(heading) * CAMERA.look * 0.15, k);
  }

  function snap(focus, heading, riding) {
    yaw = heading + Math.PI;
    pitch = riding ? 0.26 : 0.3;
    dist = riding ? CAMERA.skiffDist : CAMERA.footDist;
    eye.x = focus.x - Math.sin(yaw) * dist;
    eye.y = focus.y + (riding ? CAMERA.skiffHeight : CAMERA.footHeight);
    eye.z = focus.z - Math.cos(yaw) * dist;
    target.x = focus.x;
    target.y = focus.y + 2.2;
    target.z = focus.z;
  }

  function matrices(width, height) {
    perspective(proj, (CAMERA.fov * Math.PI) / 180, width / Math.max(1, height), 0.4, 1400);
    lookAt(view, eye, target, { x: 0, y: 1, z: 0 });
    multiply(viewProj, proj, view);
    return viewProj;
  }

  return { eye, target, orbit, follow, snap, matrices, get yaw() { return yaw; }, setYaw(v) { yaw = v; } };
}
