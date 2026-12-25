// Day-night clock and a slow weather cycle: clear, wind, mist, rain.

import { DAY_SECONDS } from './config.js';
import { lerp } from './math3d.js';

export function createWeather(seed) {
  const state = {
    time: 0.28,
    clock: 0,
    kind: 'clear',
    wind: 0.2,
    rain: 0,
    mist: 0.08,
  };

  function sky() {
    const t = state.time;
    const night = t < 0.2 || t > 0.82 ? 1 : t < 0.28 ? (0.28 - t) / 0.08 : t > 0.74 ? (t - 0.74) / 0.08 : 0;
    const dusk = t > 0.68 && t < 0.84 ? 1 - Math.abs(t - 0.76) / 0.08 : t > 0.2 && t < 0.32 ? 1 - Math.abs(t - 0.26) / 0.06 : 0;
    const sunAngle = (t - 0.25) * Math.PI * 2;
    const sunDir = { x: Math.cos(sunAngle), y: Math.max(-0.15, Math.sin(sunAngle)), z: 0.38 };
    const zenith = night > 0.6 ? [0.04, 0.07, 0.16] : dusk > 0.35 ? [0.28, 0.22, 0.46] : [0.28, 0.52, 0.78];
    const horizon = night > 0.6 ? [0.10, 0.12, 0.22] : dusk > 0.35 ? [0.96, 0.58, 0.32] : [0.74, 0.84, 0.90];
    const sunColor = night > 0.5 ? [0.52, 0.58, 0.78] : dusk > 0.35 ? [1.0, 0.70, 0.38] : [1.0, 0.94, 0.80];
    const fog = [
      lerp(horizon[0], 0.58, state.mist),
      lerp(horizon[1], 0.60, state.mist),
      lerp(horizon[2], 0.64, state.mist),
    ];
    const amb = night > 0.5 ? [0.18, 0.22, 0.32] : dusk > 0.35 ? [0.46, 0.36, 0.34] : [0.42, 0.48, 0.52];
    return { night, dusk, sunDir, sunColor, zenith, horizon, fog, amb, mist: state.mist, rain: state.rain };
  }

  function step(dt) {
    state.clock += dt;
    state.time = (state.time + dt / DAY_SECONDS) % 1;
    const wave = Math.sin(state.clock * 0.035 + seed);
    if (wave > 0.55) state.kind = 'rain';
    else if (wave > 0.2) state.kind = 'wind';
    else if (wave < -0.45) state.kind = 'mist';
    else state.kind = 'clear';
    state.rain = lerp(state.rain, state.kind === 'rain' ? 1 : 0, dt * 0.6);
    state.mist = lerp(state.mist, state.kind === 'mist' ? 0.55 : state.kind === 'rain' ? 0.28 : 0.08, dt * 0.5);
    state.wind = lerp(state.wind, state.kind === 'wind' ? 0.8 : 0.25, dt * 0.4);
  }

  function setTime(t) {
    state.time = t;
  }

  function phase() {
    const t = state.time;
    if (t < 0.22 || t > 0.86) return 'Starlight';
    if (t < 0.34) return 'Dawn';
    if (t < 0.68) return 'Noon';
    return 'Dusk';
  }

  return { state, sky, step, setTime, phase };
}
