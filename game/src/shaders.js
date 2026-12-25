// GLSL for sky, lit world meshes and the silt water plane. WebGL 1 / GLSL ES 1.0.

export const SKY_VS = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.999, 1.0);
}
`;

export const SKY_FS = `
precision mediump float;
varying vec2 vUv;
uniform vec3 uZenith;
uniform vec3 uHorizon;
uniform vec3 uSunDir;
uniform vec3 uSunColor;
uniform float uTime;
uniform float uNight;
uniform float uDusk;
float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}
void main() {
  vec2 p = vUv * 2.0 - 1.0;
  float h = clamp(p.y * 0.72 + 0.38, 0.0, 1.0);
  vec3 col = mix(uHorizon, uZenith, pow(h, 0.72));
  col += vec3(0.10, 0.05, 0.02) * uDusk * (1.0 - h);
  vec3 view = normalize(vec3(p.x, p.y * 0.85 + 0.12, -1.15));
  float sun = pow(max(dot(view, normalize(uSunDir)), 0.0), 280.0);
  float glow = pow(max(dot(view, normalize(uSunDir)), 0.0), 7.0);
  col += uSunColor * (sun * 1.8 + glow * 0.34);
  float star = step(0.9968, hash(floor(vUv * 220.0)));
  col += vec3(star) * uNight * (0.30 + 0.70 * h);
  vec2 cuv = vec2(p.x * 1.6 + uTime * 0.012, p.y * 2.4);
  float cloud = noise(cuv * 2.2) * 0.55 + noise(cuv * 5.1 + 8.0) * 0.30 + noise(cuv * 11.0) * 0.15;
  float cover = smoothstep(0.48, 0.78, cloud) * smoothstep(0.08, 0.42, h) * (1.0 - uNight * 0.7);
  vec3 cloudCol = mix(vec3(0.92, 0.90, 0.86), uSunColor, 0.18 + uDusk * 0.35);
  col = mix(col, cloudCol, cover * 0.72);
  gl_FragColor = vec4(col, 1.0);
}
`;

export const LIT_VS = `
attribute vec3 aPos;
attribute vec3 aNrm;
attribute vec3 aCol;
uniform mat4 uViewProj;
varying vec3 vPos;
varying vec3 vNrm;
varying vec3 vCol;
void main() {
  vPos = aPos;
  vNrm = aNrm;
  vCol = aCol;
  gl_Position = uViewProj * vec4(aPos, 1.0);
}
`;

export const LIT_FS = `
precision mediump float;
varying vec3 vPos;
varying vec3 vNrm;
varying vec3 vCol;
uniform vec3 uSunDir;
uniform vec3 uSunColor;
uniform vec3 uAmb;
uniform vec3 uFogColor;
uniform vec3 uCam;
uniform float uFogNear;
uniform float uFogFar;
uniform float uTime;
uniform float uWet;
void main() {
  vec3 n = normalize(vNrm);
  vec3 l = normalize(uSunDir);
  float ndl = max(dot(n, l), 0.0);
  float wrap = ndl * 0.58 + 0.42;
  float hemi = n.y * 0.5 + 0.5;
  vec3 view = normalize(uCam - vPos);
  float rim = pow(1.0 - max(dot(n, view), 0.0), 2.2);
  vec3 lit = vCol * (uAmb * (0.55 + hemi * 0.55) + uSunColor * wrap);
  lit += uSunColor * rim * 0.22;
  float grain = fract(sin(dot(vPos.xz, vec2(12.9898, 78.233))) * 43758.5453);
  lit *= 0.96 + grain * 0.05;
  float dist = length(vPos - uCam);
  float fog = clamp((dist - uFogNear) / max(1.0, uFogFar - uFogNear), 0.0, 1.0);
  fog = fog * fog * (0.85 + uWet * 0.15);
  vec3 col = mix(lit, uFogColor, fog);
  gl_FragColor = vec4(col, 1.0);
}
`;

export const WATER_VS = `
attribute vec3 aPos;
uniform mat4 uViewProj;
uniform float uTime;
varying vec3 vPos;
varying float vWave;
void main() {
  vec3 p = aPos;
  float w = sin(p.x * 0.045 + uTime * 0.7) * 0.22 + cos(p.z * 0.038 - uTime * 0.55) * 0.16;
  w += sin((p.x + p.z) * 0.09 + uTime * 1.1) * 0.06;
  p.y += w;
  vWave = w;
  vPos = p;
  gl_Position = uViewProj * vec4(p, 1.0);
}
`;

export const WATER_FS = `
precision mediump float;
varying vec3 vPos;
varying float vWave;
uniform vec3 uSunDir;
uniform vec3 uSunColor;
uniform vec3 uFogColor;
uniform vec3 uCam;
uniform vec3 uDeep;
uniform vec3 uShallow;
uniform float uFogNear;
uniform float uFogFar;
uniform float uNight;
void main() {
  vec3 view = normalize(uCam - vPos);
  float fres = pow(1.0 - max(view.y, 0.0), 2.0);
  vec3 col = mix(uDeep, uShallow, 0.32 + vWave * 0.9);
  col = mix(col, uFogColor * 1.12, fres * 0.66);
  float spec = pow(max(dot(reflect(-normalize(uSunDir), vec3(0.0, 1.0, 0.0)), view), 0.0), 42.0);
  col += uSunColor * spec * (0.78 - uNight * 0.32);
  float foam = smoothstep(0.22, 0.34, vWave);
  col = mix(col, vec3(0.86, 0.90, 0.88), foam * 0.28);
  float dist = length(vPos - uCam);
  float fog = clamp((dist - uFogNear) / max(1.0, uFogFar - uFogNear), 0.0, 1.0);
  col = mix(col, uFogColor, fog * fog);
  gl_FragColor = vec4(col, 0.88);
}
`;
