// Open-world field work: salvage, regatta, campfires, sonar, contracts, chimes and night spores.

import { BIOME_NAME, LANDMARKS } from './config.js';

const RELICS = ['Ancient Sextant', 'Amber Core', 'Ship Log', 'Brass Compass', 'Reed Chart', 'Moonfen Bell'];
const PHASES = [0.28, 0.5, 0.76, 0.9];
const NOTES = [392, 440, 523, 587];

function placeSite(world, x, z) {
  if (!world.blocked(x, z)) return { x, z };
  for (let r = 8; r <= 64; r += 8) {
    for (let a = 0; a < 6.28; a += 0.6) {
      const nx = x + Math.cos(a) * r;
      const nz = z + Math.sin(a) * r;
      if (!world.blocked(nx, nz)) return { x: nx, z: nz };
    }
  }
  return { x, z };
}

export function createField(world, seed) {
  const wrecks = [[-400, -286], [-168, 52], [92, -128], [-48, 236], [188, 64], [-252, -96]];
  const salvage = RELICS.map((relic, i) => {
    const p = placeSite(world, wrecks[i][0] + (seed % 5), wrecks[i][1]);
    return { id: i, x: p.x, z: p.z, relic, taken: false, glow: 0.4 + (i % 3) * 0.15 };
  });
  const courses = [
    { id: 'salt', name: 'Salt Mirror Run', gold: 26, silver: 38, bronze: 52, start: { x: -318, z: -188 }, gates: [{ x: -338, z: -214 }, { x: -362, z: -242 }, { x: -388, z: -268 }, { x: -372, z: -292 }] },
    { id: 'dune', name: 'Amber Dune Dash', gold: 24, silver: 36, bronze: 50, start: { x: 348, z: 268 }, gates: [{ x: 372, z: 298 }, { x: 396, z: 328 }, { x: 420, z: 358 }, { x: 444, z: 388 }] },
    { id: 'reed', name: 'Reedhaven Reach', gold: 22, silver: 34, bronze: 48, start: { x: -392, z: 332 }, gates: [{ x: -352, z: 286 }, { x: -308, z: 236 }, { x: -262, z: 196 }, { x: -228, z: 168 }] },
  ];
  const camps = [
    { id: 'haven', name: 'Reedhaven Hearth', x: -416, z: 374 },
    { id: 'obelisk', name: 'Obelisk Hearth', x: 196, z: 416 },
    { id: 'light', name: 'Mirror Hearth', x: -376, z: -276 },
    { id: 'choir', name: 'Choir Hearth', x: 44, z: 34 },
  ];
  const thermals = [
    { x: 228, z: 402, r: 16 },
    { x: 48, z: 8, r: 18 },
    { x: 452, z: -48, r: 15 },
    { x: -86, z: -348, r: 14 },
  ];
  const shrines = [
    { id: 'copper', name: 'Copper Chimes', x: 448, z: -42, next: 0, done: false, flash: 0 },
    { id: 'fen', name: 'Moonfen Chimes', x: -68, z: -338, next: 0, done: false, flash: 0 },
  ];
  for (const shrine of shrines) {
    shrine.chimes = [0, 1, 2, 3].map((i) => {
      const a = -0.7 + i * 0.48;
      return { i, x: shrine.x + Math.sin(a) * 11, z: shrine.z + Math.cos(a) * 11, hit: 0 };
    });
  }
  const beacons = [
    { id: 0, biome: 1, x: -404, z: 352, sampled: false },
    { id: 1, biome: 5, x: -368, z: -248, sampled: false },
    { id: 2, biome: 2, x: 188, z: 392, sampled: false },
  ];
  const spores = [];
  for (let i = 0; i < 36; i += 1) {
    spores.push({ x: ((i * 89 + seed * 17) % 1400) - 700, z: ((i * 61 + seed * 9) % 1400) - 700, p: i * 0.4 });
  }
  const jobs = {
    pell: { id: 'pell', kind: 'deliver', title: 'Glass Instruments', detail: 'Haul the crate to Salt Lighthouse. Keep clear of squall cores.', dest: 'light', reward: 3 },
    iri: { id: 'iri', kind: 'sample', title: 'Three Biome Samples', detail: 'Sample the Reedhaven, Salt Mirror and Amber Dune beacons.', reward: 3 },
    sable: { id: 'sable', kind: 'deliver', title: 'Choir Survey Kit', detail: 'Carry the kit to Choir Spire without striking a squall core.', dest: 'choir', reward: 2 },
  };

  const state = {
    salvage,
    courses,
    camps,
    thermals,
    shrines,
    beacons,
    spores,
    jobs,
    medals: { salt: '', dune: '', reed: '' },
    race: null,
    dredge: null,
    sonar: { cool: 0, t: 0, r: 0, on: false },
    pings: [],
    contract: null,
    cargo: false,
    cargoHurt: false,
    codex: [],
    corridors: [],
    toast: '',
  };
  state.medals = { salt: '', dune: '', reed: '' };

  function near(live, x, z, r) {
    const p = live.riding ? live.skiff : live.player;
    return Math.hypot(p.x - x, p.z - z) < r;
  }

  function thermalAt(x, z) {
    return thermals.find((t) => Math.hypot(x - t.x, z - t.z) < t.r) || null;
  }

  function tailwind(x, z) {
    return state.corridors.some((c) => Math.hypot(x - c.x, z - c.z) < c.r);
  }

  function phaseName(t) {
    if (t < 0.22 || t > 0.86) return 'Starlight';
    if (t < 0.34) return 'Dawn';
    if (t < 0.68) return 'Noon';
    return 'Dusk';
  }

  function rest(weather) {
    const t = weather.state.time;
    const next = PHASES.find((p) => p > t + 0.03) ?? PHASES[0];
    weather.setTime(next);
    return phaseName(next);
  }

  function nearestSalvage(live) {
    const p = live.riding ? live.skiff : live.player;
    return salvage.find((s) => !s.taken && Math.hypot(p.x - s.x, p.z - s.z) < 14) || null;
  }

  function startDredge(live) {
    if (state.dredge) return 'haul';
    const site = nearestSalvage(live);
    if (!site) return null;
    if (!live.riding && Math.hypot(live.player.x - site.x, live.player.z - site.z) > 10) return null;
    state.dredge = { site, needle: 0, dir: 1, haul: 0, tension: 0, zone: 0.5 };
    return 'drop';
  }

  function haul(live) {
    const d = state.dredge;
    if (!d) return startDredge(live);
    const hit = Math.abs(d.needle - d.zone) < 0.16;
    if (hit) {
      d.haul += 1;
      d.zone = 0.28 + ((d.haul * 37) % 50) / 100;
      if (d.haul >= 3) {
        d.site.taken = true;
        state.codex.push(d.site.relic);
        live.quests.seeds += 2;
        live.toast(`${d.site.relic} hauled. +2 glass seeds.`);
        state.dredge = null;
        return 'catch';
      }
      return 'tick';
    }
    d.tension += 0.34;
    if (d.tension >= 1) {
      live.toast('The line snapped. The wreck still waits.');
      state.dredge = null;
      return 'snap';
    }
    return 'miss';
  }

  function pulse(live) {
    if (state.sonar.cool > 0) return false;
    state.sonar = { cool: 2.4, t: 0, r: 2, on: true };
    live.toast('Echo pulse.');
    return true;
  }

  function offer(npc, live) {
    if (state.contract) return false;
    const job = jobs[npc];
    if (!job) return false;
    state.contract = { ...job, samples: 0 };
    state.cargo = job.kind === 'deliver';
    state.cargoHurt = false;
    live.toast(`${job.title} accepted.`);
    return true;
  }

  function finishContract(live) {
    const job = state.contract;
    if (!job) return;
    live.quests.seeds += job.reward;
    live.toast(`${job.title} complete. +${job.reward} glass seeds.`);
    state.contract = null;
    state.cargo = false;
    state.cargoHurt = false;
  }

  function strike(shrine, live) {
    const chime = shrine.chimes[shrine.next];
    chime.hit = 0.8;
    shrine.flash = 0.6;
    shrine.next += 1;
    if (shrine.next >= shrine.chimes.length) {
      shrine.done = true;
      shrine.next = 0;
      state.corridors.push({ x: shrine.x, z: shrine.z, r: 70 });
      live.quests.seeds += 2;
      state.codex.push(`${shrine.name} Relic`);
      live.toast(`${shrine.name} answer. Tailwind corridor open.`);
      return NOTES[3];
    }
    return NOTES[shrine.next - 1];
  }

  function tryChime(live) {
    const p = live.riding ? live.skiff : live.player;
    for (const shrine of shrines) {
      if (shrine.done) continue;
      const want = shrine.chimes[shrine.next];
      if (Math.hypot(p.x - want.x, p.z - want.z) < 5.2) return strike(shrine, live);
      for (const chime of shrine.chimes) {
        if (chime !== want && Math.hypot(p.x - chime.x, p.z - chime.z) < 4.2) {
          shrine.next = 0;
          live.toast('The chimes want the rising phrase.');
          return 220;
        }
      }
    }
    return 0;
  }

  function step(dt, live) {
    const p = live.riding ? live.skiff : live.player;
    if (state.sonar.cool > 0) state.sonar.cool -= dt;
    if (state.sonar.on) {
      state.sonar.t += dt;
      state.sonar.r += 78 * dt;
      const mark = (x, z, y) => {
        if (Math.hypot(p.x - x, p.z - z) < state.sonar.r + 2 && !state.pings.some((g) => g.x === x && g.z === z && g.life > 1.2)) {
          state.pings.push({ x, z, y, life: 3.4 });
        }
      };
      for (const s of salvage) if (!s.taken) mark(s.x, s.z, world.walkHeight(s.x, s.z) + 1);
      for (const pylon of live.relay.pylons) if (!pylon.on) mark(pylon.x, pylon.z, world.walkHeight(pylon.x, pylon.z) + 2);
      for (const seed of live.seeds) if (!seed.taken) mark(seed.x, seed.z, world.walkHeight(seed.x, seed.z) + 1);
      for (const squall of live.wind.squalls) mark(squall.x, squall.z, world.walkHeight(squall.x, squall.z) + 2);
      if (state.sonar.r > 96) state.sonar.on = false;
    }
    for (let i = state.pings.length - 1; i >= 0; i -= 1) {
      state.pings[i].life -= dt;
      if (state.pings[i].life <= 0) state.pings.splice(i, 1);
    }
    if (state.dredge) {
      const d = state.dredge;
      d.needle += d.dir * dt * 0.85;
      if (d.needle > 1) { d.needle = 1; d.dir = -1; }
      if (d.needle < 0) { d.needle = 0; d.dir = 1; }
    }
    if (live.riding) {
      for (const course of courses) {
        if (!state.race && Math.hypot(p.x - course.start.x, p.z - course.start.z) < 12) {
          state.race = { id: course.id, name: course.name, t: 0, gate: 0, split: 0 };
          live.toast(`${course.name} begun.`);
        }
      }
      if (state.race) {
        const course = courses.find((c) => c.id === state.race.id);
        state.race.t += dt;
        const gate = course.gates[state.race.gate];
        if (gate && Math.hypot(p.x - gate.x, p.z - gate.z) < 13) {
          state.race.gate += 1;
          state.race.split = state.race.t;
          if (state.race.gate >= course.gates.length) {
            const t = state.race.t;
            const medal = t <= course.gold ? 'Gold' : t <= course.silver ? 'Silver' : t <= course.bronze ? 'Bronze' : 'Finish';
            const rank = { Gold: 3, Silver: 2, Bronze: 1, Finish: 0 };
            const prev = state.medals[course.id];
            if (!prev || rank[medal] > rank[prev]) state.medals[course.id] = medal;
            live.quests.seeds += medal === 'Finish' ? 1 : 2;
            live.toast(`${course.name}  ${medal}  ${t.toFixed(1)}s`);
            state.race = null;
          }
        }
      }
      if (state.cargo && live.wind.hitSquall(p.x, p.z) && !live.wind.hitSquall(p.x, p.z).edge) {
        state.cargoHurt = true;
      }
    }
    if (state.contract && state.contract.kind === 'deliver') {
      const mark = LANDMARKS.find((m) => m.id === state.contract.dest);
      if (mark && Math.hypot(p.x - mark.x, p.z - mark.z) < 16) {
        if (state.cargoHurt) live.toast('The instruments cracked in the squall. Contract failed.');
        else finishContract(live);
        if (state.cargoHurt) { state.contract = null; state.cargo = false; state.cargoHurt = false; }
      }
    }
    for (const shrine of shrines) {
      shrine.flash = Math.max(0, shrine.flash - dt);
      for (const chime of shrine.chimes) chime.hit = Math.max(0, chime.hit - dt);
    }
    const note = tryChime(live);
    if (note) state.note = note;
    for (const spore of spores) spore.p += dt;
  }

  function prompt(live) {
    if (state.dredge) return 'X  Haul on the gold band';
    const camp = camps.find((c) => near(live, c.x, c.z, 12));
    if (camp) return `B / E  Rest at ${camp.name}`;
    const site = nearestSalvage(live);
    if (site) return `X  Dredge ${site.relic}`;
    const beacon = beacons.find((b) => !b.sampled && near(live, b.x, b.z, 6));
    if (beacon && state.contract && state.contract.kind === 'sample') return 'E  Sample biome beacon';
    const shrine = shrines.find((s) => !s.done && near(live, s.x, s.z, 16));
    if (shrine) return `Sail the ${shrine.name} in rising order`;
    if (thermalAt((live.riding ? live.skiff : live.player).x, (live.riding ? live.skiff : live.player).z)) return 'G  Launch the reed-wing';
    return '';
  }

  function interact(live) {
    const camp = camps.find((c) => near(live, c.x, c.z, 12));
    if (camp) return { kind: 'camp', camp };
    const beacon = beacons.find((b) => !b.sampled && near(live, b.x, b.z, 6));
    if (beacon && state.contract && state.contract.kind === 'sample') {
      beacon.sampled = true;
      state.contract.samples += 1;
      live.toast(`Sampled ${BIOME_NAME[beacon.biome]}  ${state.contract.samples} / 3`);
      if (state.contract.samples >= 3) finishContract(live);
      return { kind: 'sample' };
    }
    return null;
  }

  function draw(ctx, project, live, night) {
    if (state.sonar.on) {
      const p = live.riding ? live.skiff : live.player;
      ctx.strokeStyle = 'rgba(90, 245, 230, 0.95)';
      ctx.lineWidth = 6;
      ctx.beginPath();
      let started = false;
      for (let i = 0; i <= 28; i += 1) {
        const a = (i / 28) * Math.PI * 2;
        const x = p.x + Math.cos(a) * state.sonar.r;
        const z = p.z + Math.sin(a) * state.sonar.r;
        const s = project(x, world.walkHeight(x, z) + 1.2, z);
        if (!s) continue;
        if (!started) { ctx.moveTo(s.x, s.y); started = true; }
        else ctx.lineTo(s.x, s.y);
      }
      ctx.stroke();
    }
    for (const ping of state.pings) {
      const a = project(ping.x, ping.y, ping.z);
      const b = project(ping.x, ping.y + 18, ping.z);
      if (!a || !b) continue;
      ctx.strokeStyle = `rgba(120, 255, 236, ${Math.min(1, ping.life / 2)})`;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
    if (night > 0.35) {
      ctx.strokeStyle = `rgba(190, 230, 255, ${0.42 + night * 0.4})`;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      const stars = [[0.18, 0.16], [0.27, 0.12], [0.34, 0.18], [0.46, 0.11], [0.58, 0.17], [0.66, 0.13]];
      stars.forEach((st, i) => {
        const x = st[0] * ctx.canvas.width;
        const y = st[1] * ctx.canvas.height;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
    }
    for (const camp of camps) {
      const a = project(camp.x, world.walkHeight(camp.x, camp.z) + 1.4, camp.z);
      if (!a) continue;
      const g = ctx.createRadialGradient(a.x, a.y, 2, a.x, a.y, night > 0.4 ? 52 : 22);
      g.addColorStop(0, 'rgba(255, 190, 80, 0.95)');
      g.addColorStop(1, 'rgba(255, 140, 40, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(a.x, a.y, night > 0.4 ? 52 : 22, 0, Math.PI * 2);
      ctx.fill();
    }
    if (state.dredge) {
      const p = live.riding ? live.skiff : live.player;
      const a = project(p.x, p.y + 1.2, p.z);
      const b = project(state.dredge.site.x, world.walkHeight(state.dredge.site.x, state.dredge.site.z) + 0.4, state.dredge.site.z);
      if (a && b) {
        ctx.strokeStyle = 'rgba(232, 210, 140, 0.9)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    }
  }

  function stage(kind) {
    if (kind === 'play') {
      state.sonar = { cool: 1.2, t: 0.5, r: 32, on: true };
      salvage[2].x = 186;
      salvage[2].z = 416;
      state.pings = [
        { x: 210, z: 430, y: world.walkHeight(210, 430) + 2, life: 3.2 },
        { x: 226, z: 434, y: world.walkHeight(226, 434) + 2, life: 3.2 },
        { x: 200, z: 444, y: world.walkHeight(200, 444) + 2, life: 3.2 },
        { x: 186, z: 416, y: world.walkHeight(186, 416) + 1, life: 3.2 },
      ];
    }
    if (kind === 'kestrel') {
      state.cargo = true;
      state.contract = { ...jobs.pell, samples: 0 };
      const course = courses[0];
      state.race = { id: course.id, name: course.name, t: 11.4, gate: 1, split: 6.2 };
      course.gates[0].x = -286;
      course.gates[0].z = -158;
      course.gates[1].x = -360;
      course.gates[1].z = -246;
      course.gates[2].x = -376;
      course.gates[2].z = -266;
      course.gates[3].x = -388;
      course.gates[3].z = -284;
    }
    if (kind === 'chart') {
      state.codex = ['Ancient Sextant', 'Amber Core', 'Ship Log'];
      state.medals.salt = 'Gold';
      state.medals.dune = 'Silver';
      state.contract = { ...jobs.iri, samples: 1 };
      beacons[0].sampled = true;
      salvage[0].taken = true;
      shrines[0].done = true;
      state.corridors.push({ x: shrines[0].x, z: shrines[0].z, r: 70 });
    }
  }

  return {
    state, salvage, courses, camps, thermals, shrines, beacons, spores,
    step, prompt, interact, draw, stage, haul, startDredge, pulse, offer, rest, phaseName,
    thermalAt, tailwind, nearestSalvage, near,
  };
}
