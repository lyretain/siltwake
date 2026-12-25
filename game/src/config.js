// Tuning, palette and world layout. Distances are world units; the silt sea is 1600 across.

export const WORLD = {
  size: 1600,
  half: 800,
  water: 6.4,
  mesh: 208,
  seed: 7,
};

export const STEP = 1 / 60;
export const DAY_SECONDS = 240;

export const FOOT = {
  walk: 11.5,
  sprint: 18.5,
  accel: 42,
  friction: 24,
  radius: 1.15,
};

export const SKIFF = {
  cruise: 30,
  boost: 44,
  accel: 24,
  drag: 8.2,
  turn: 1.95,
  hover: 1.55,
};

export const CAMERA = {
  footDist: 7.6,
  footHeight: 2.7,
  skiffDist: 11.6,
  skiffHeight: 4.1,
  look: 8.4,
  fov: 50,
};

export const PALETTE = {
  ink: '#102027',
  cream: '#f4ead4',
  muted: '#cbbfa6',
  amber: '#e8b15a',
  teal: '#3aa39a',
  cloak: '#2f8f8a',
  lantern: '#ffd27a',
  danger: '#d36a4a',
  panel: 'rgba(10, 18, 22, 0.82)',
  panelEdge: 'rgba(232, 177, 90, 0.55)',
};

export const FONT_DISPLAY = 'Palatino, "Palatino Linotype", "Book Antiqua", Georgia, serif';
export const FONT_UI = 'system-ui, "Segoe UI", sans-serif';

export const BIOME = {
  silt: 0,
  reed: 1,
  dune: 2,
  copper: 3,
  fen: 4,
  salt: 5,
  mesa: 6,
};

export const BIOME_NAME = ['Silt Shallows', 'Reedhaven Marsh', 'Amber Dunes', 'Copperreach', 'Moonfen', 'Salt Mirror', 'Choir Mesa'];

export const BIOME_COLOR = [
  [0.18, 0.40, 0.42],
  [0.27, 0.48, 0.24],
  [0.78, 0.56, 0.26],
  [0.66, 0.34, 0.20],
  [0.14, 0.36, 0.38],
  [0.74, 0.72, 0.64],
  [0.48, 0.42, 0.38],
];

export const LANDMARKS = [
  { id: 'reedhaven', name: 'Reedhaven', kind: 'village', x: -430, z: 390, radius: 28, lantern: false },
  { id: 'obelisk', name: 'Amber Obelisk', kind: 'obelisk', x: 210, z: 430, radius: 16, lantern: true },
  { id: 'arch', name: 'Copper Arch', kind: 'arch', x: 470, z: -70, radius: 18, lantern: true },
  { id: 'shrine', name: 'Moonfen Shrine', kind: 'shrine', x: -90, z: -370, radius: 16, lantern: true },
  { id: 'choir', name: 'Choir Spire', kind: 'spire', x: 30, z: 20, radius: 22, lantern: true },
  { id: 'light', name: 'Salt Lighthouse', kind: 'light', x: -390, z: -290, radius: 16, lantern: true },
  { id: 'orrery', name: 'Sunken Orrery', kind: 'orrery', x: 330, z: 270, radius: 20, lantern: true },
  { id: 'watch', name: 'West Watch', kind: 'watch', x: -520, z: 40, radius: 14, lantern: true },
];

export const NPCS = [
  { id: 'pell', name: 'Warden Pell', x: -418, z: 372, role: 'quest', coat: [0.62, 0.38, 0.18] },
  { id: 'iri', name: 'Iri of the Mirror', x: -404, z: -276, role: 'lore', coat: [0.78, 0.80, 0.76] },
  { id: 'sable', name: 'Sable the Singer', x: 18, z: 38, role: 'lore', coat: [0.42, 0.28, 0.48] },
];

export const SEED_GOAL = 6;
export const SAVE_KEY = 'siltwake.survey';
