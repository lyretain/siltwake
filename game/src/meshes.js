// CPU mesh builder: boxes, cylinders, cones and rings, merged into one indexed buffer.

export function createMeshBuilder() {
  const position = [];
  const normal = [];
  const color = [];
  const index = [];

  function vert(x, y, z, nx, ny, nz, col) {
    position.push(x, y, z);
    normal.push(nx, ny, nz);
    color.push(col[0], col[1], col[2]);
    return position.length / 3 - 1;
  }

  function tri(a, b, c) {
    index.push(a, b, c);
  }

  function addBox(cx, cy, cz, sx, sy, sz, col, yaw) {
    const hx = sx / 2;
    const hy = sy / 2;
    const hz = sz / 2;
    const c = Math.cos(yaw || 0);
    const s = Math.sin(yaw || 0);
    const faces = [
      { n: [0, 0, 1], v: [[-hx, -hy, hz], [hx, -hy, hz], [hx, hy, hz], [-hx, hy, hz]] },
      { n: [0, 0, -1], v: [[hx, -hy, -hz], [-hx, -hy, -hz], [-hx, hy, -hz], [hx, hy, -hz]] },
      { n: [1, 0, 0], v: [[hx, -hy, hz], [hx, -hy, -hz], [hx, hy, -hz], [hx, hy, hz]] },
      { n: [-1, 0, 0], v: [[-hx, -hy, -hz], [-hx, -hy, hz], [-hx, hy, hz], [-hx, hy, -hz]] },
      { n: [0, 1, 0], v: [[-hx, hy, hz], [hx, hy, hz], [hx, hy, -hz], [-hx, hy, -hz]] },
      { n: [0, -1, 0], v: [[-hx, -hy, -hz], [hx, -hy, -hz], [hx, -hy, hz], [-hx, -hy, hz]] },
    ];
    for (const face of faces) {
      const ids = face.v.map((p) => {
        const x = cx + p[0] * c - p[2] * s;
        const z = cz + p[0] * s + p[2] * c;
        const nx = face.n[0] * c - face.n[2] * s;
        const nz = face.n[0] * s + face.n[2] * c;
        return vert(x, cy + p[1], z, nx, face.n[1], nz, col);
      });
      tri(ids[0], ids[1], ids[2]);
      tri(ids[0], ids[2], ids[3]);
    }
  }

  function addCylinder(cx, cy, cz, radius, height, col, sides, cap) {
    const n = sides || 10;
    const y0 = cy;
    const y1 = cy + height;
    const base = [];
    const top = [];
    for (let i = 0; i < n; i += 1) {
      const a = (i / n) * Math.PI * 2;
      const x = cx + Math.cos(a) * radius;
      const z = cz + Math.sin(a) * radius;
      const nx = Math.cos(a);
      const nz = Math.sin(a);
      base.push(vert(x, y0, z, nx, 0, nz, col));
      top.push(vert(x, y1, z, nx, 0, nz, col));
    }
    for (let i = 0; i < n; i += 1) {
      const j = (i + 1) % n;
      tri(base[i], base[j], top[j]);
      tri(base[i], top[j], top[i]);
    }
    if (cap !== false) {
      const c0 = vert(cx, y1, cz, 0, 1, 0, col);
      const c1 = vert(cx, y0, cz, 0, -1, 0, col);
      for (let i = 0; i < n; i += 1) {
        const j = (i + 1) % n;
        const a = (i / n) * Math.PI * 2;
        const b = (j / n) * Math.PI * 2;
        const t0 = vert(cx + Math.cos(a) * radius, y1, cz + Math.sin(a) * radius, 0, 1, 0, col);
        const t1 = vert(cx + Math.cos(b) * radius, y1, cz + Math.sin(b) * radius, 0, 1, 0, col);
        const b0 = vert(cx + Math.cos(a) * radius, y0, cz + Math.sin(a) * radius, 0, -1, 0, col);
        const b1 = vert(cx + Math.cos(b) * radius, y0, cz + Math.sin(b) * radius, 0, -1, 0, col);
        tri(c0, t0, t1);
        tri(c1, b1, b0);
      }
    }
  }

  function addCone(cx, cy, cz, radius, height, col, sides) {
    const n = sides || 8;
    const tip = vert(cx, cy + height, cz, 0, 1, 0, col);
    const ring = [];
    for (let i = 0; i < n; i += 1) {
      const a = (i / n) * Math.PI * 2;
      ring.push(vert(cx + Math.cos(a) * radius, cy, cz + Math.sin(a) * radius, Math.cos(a), 0.35, Math.sin(a), col));
    }
    for (let i = 0; i < n; i += 1) tri(ring[i], ring[(i + 1) % n], tip);
  }

  function addRing(cx, cy, cz, radius, tube, col, segs, tilt) {
    const n = segs || 18;
    const m = 6;
    const ids = [];
    const ct = Math.cos(tilt || 0);
    const st = Math.sin(tilt || 0);
    for (let i = 0; i < n; i += 1) {
      const a = (i / n) * Math.PI * 2;
      ids[i] = [];
      for (let j = 0; j < m; j += 1) {
        const b = (j / m) * Math.PI * 2;
        const rx = Math.cos(a) * (radius + Math.cos(b) * tube);
        const ry = Math.sin(b) * tube;
        const rz = Math.sin(a) * (radius + Math.cos(b) * tube);
        const y = cy + ry * ct - rz * st;
        const z = cz + ry * st + rz * ct;
        ids[i][j] = vert(cx + rx, y, z, Math.cos(a), Math.sin(b), Math.sin(a), col);
      }
    }
    for (let i = 0; i < n; i += 1) {
      const i2 = (i + 1) % n;
      for (let j = 0; j < m; j += 1) {
        const j2 = (j + 1) % m;
        tri(ids[i][j], ids[i2][j], ids[i2][j2]);
        tri(ids[i][j], ids[i2][j2], ids[i][j2]);
      }
    }
  }

  function build() {
    const verts = position.length / 3;
    return {
      position: new Float32Array(position),
      normal: new Float32Array(normal),
      color: new Float32Array(color),
      index: verts > 65535 ? new Uint32Array(index) : new Uint16Array(index),
    };
  }

  return { addBox, addCylinder, addCone, addRing, build, vertCount: () => position.length / 3 };
}

export function createGridWater(half, y, cells) {
  const position = [];
  const index = [];
  const n = cells;
  for (let z = 0; z <= n; z += 1) {
    for (let x = 0; x <= n; x += 1) {
      const px = -half + (x / n) * half * 2;
      const pz = -half + (z / n) * half * 2;
      position.push(px, y, pz);
    }
  }
  for (let z = 0; z < n; z += 1) {
    for (let x = 0; x < n; x += 1) {
      const i = z * (n + 1) + x;
      index.push(i, i + n + 1, i + 1, i + 1, i + n + 1, i + n + 2);
    }
  }
  const verts = (cells + 1) * (cells + 1);
  return { position: new Float32Array(position), index: verts > 65535 ? new Uint32Array(index) : new Uint16Array(index) };
}
