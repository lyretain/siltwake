// Boot, screens and the one loop. ?shot=start|play|kestrel|chart stages a still for screenshots.

import { BIOME_NAME, LANDMARKS, NPCS, STEP, WORLD } from './config.js';
import { createAudio } from './audio.js';
import { createCamera } from './camera.js';
import { createContext } from './gl.js';
import { drawLanternGlow, drawNameplate, drawSeedSpark, drawWaypoint } from './actors.js';
import { createDialogue } from './dialogue.js';
import { drawLogbook, drawMapScreen, drawPause, drawPlayHud, drawTitle } from './hud.js';
import { ACT_BOOST, ACT_CAMP, ACT_CONFIRM, ACT_DREDGE, ACT_GLIDE, ACT_INTERACT, ACT_LOG, ACT_MAP, ACT_MOUNT, ACT_MUTE, ACT_PAUSE, ACT_SONAR, createInput } from './input.js';
import { createField } from './field.js';
import { lanternAnchor } from './landmarks.js';
import { projectPoint } from './math3d.js';
import { createParticles } from './particles.js';
import { createPlayer } from './player.js';
import { createQuests } from './quests.js';
import { createRelay, drawFresnel, drawRelayBeams } from './relay.js';
import { createRenderer } from './renderer.js';
import { applyShot } from './shots.js';
import { createSkiff } from './skiff.js';
import { createUpgrades, UPGRADES } from './upgrades.js';
import { createWeather } from './weather.js';
import { createWind, drawWindRibbons } from './wind.js';
import { mapClickToWorld } from './worldmap.js';
import { createWorld } from './world.js';

const view = document.getElementById('view');
const hud = document.getElementById('hud');
const status = document.getElementById('status');
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : WORLD.seed;

const gl = createContext(view);
const ctx = hud.getContext('2d');
const world = createWorld(seed);
const renderer = createRenderer(gl, world);
const player = createPlayer(world);
const upgrades = createUpgrades();
const wind = createWind(seed);
const skiff = createSkiff(world, wind, upgrades);
const quests = createQuests();
const relay = createRelay();
const dialogue = createDialogue();
const weather = createWeather(seed);
const camera = createCamera();
const audio = createAudio();
const particles = createParticles();
const input = createInput(hud);
const seeds = world.scatterSeeds();
const field = createField(world, seed);

const game = {
  screen: 'title',
  world,
  player: player.state,
  skiff: skiff.state,
  quests: quests.state,
  weather,
  camera,
  seeds,
  wind: wind.state,
  relay,
  upgrades,
  dialogue,
  field: field.state,
  route: null,
  riding: false,
  quest: quests.current(),
  prompt: '',
  toast: '',
  biome: '',
  clock: '',
  lit: 0,
  routeScreen: null,
};

let mapLayout = null;
let last = performance.now();
let acc = 0;
let stepClock = 0;

function resize() {
  const ratio = Math.min(2, window.devicePixelRatio || 1);
  const width = Math.round(window.innerWidth * ratio);
  const height = Math.round(window.innerHeight * ratio);
  view.width = width;
  view.height = height;
  hud.width = width;
  hud.height = height;
}

function focus() {
  return player.state.riding ? skiff.state : player.state;
}

function nearestInteract() {
  const p = player.state;
  if (dialogue.state.open) return { kind: 'talk', prompt: 'E  Continue' };
  const live = { player: player.state, skiff: skiff.state, riding: player.state.riding };
  const extra = field.prompt(live);
  if (field.state.dredge) return { kind: 'dredge', prompt: extra };
  if (!p.riding) {
    if (Math.hypot(p.x - skiff.state.x, p.z - skiff.state.z) < 6) return { kind: 'skiff', prompt: 'F  Board the Kestrel' };
  } else if (!extra) {
    return { kind: 'skiff', prompt: 'F  Step ashore    Space  Silt-Boost' };
  }
  for (const npc of NPCS) {
    if (Math.hypot(p.x - npc.x, p.z - npc.z) < 7) return { kind: 'npc', id: npc.id, prompt: `E  Speak with ${npc.name}` };
  }
  for (const pylon of relay.pylons) {
    if (!pylon.on && Math.hypot(p.x - pylon.x, p.z - pylon.z) < 5.5) {
      return { kind: 'pylon', id: pylon.id, mark: pylon.mark, prompt: 'E  Align resonant pylon' };
    }
  }
  for (const mark of LANDMARKS) {
    if (!mark.lantern) continue;
    if (Math.hypot(p.x - mark.x, p.z - mark.z) < 10) {
      const lit = quests.state.lanterns.find((l) => l.id === mark.id);
      if (lit && lit.lit) return { kind: 'lantern', id: mark.id, prompt: `${mark.name} burns` };
      return {
        kind: 'lantern',
        id: mark.id,
        prompt: relay.aligned(mark.id) ? `E  Wake ${mark.name}` : `Align pylons for ${mark.name}`,
      };
    }
  }
  for (const seed of seeds) {
    if (!seed.taken && Math.hypot(p.x - seed.x, p.z - seed.z) < 4) return { kind: 'seed', id: seed.id, prompt: 'E  Gather glass seed' };
  }
  if (Math.hypot(p.x + 430, p.z - 390) < 22) return { kind: 'dock', prompt: 'E  Reedhaven Dockyard' };
  if (extra) return { kind: 'field', prompt: extra };
  if (p.riding) return { kind: 'skiff', prompt: 'F  Step ashore    Space  Silt-Boost' };
  return null;
}

function setRouteFromQuest() {
  const q = quests.current();
  const mark = LANDMARKS.find((m) => m.id === q.target);
  if (!mark) return;
  if (q.target && mark.lantern && !relay.aligned(mark.id)) {
    const next = relay.forMark(mark.id).find((p) => !p.on);
    if (next) {
      game.route = { x: next.x, z: next.z, name: mark.name };
      return;
    }
  }
  game.route = { x: mark.x, z: mark.z, name: mark.name };
}

function mountToggle() {
  if (player.state.riding) {
    player.state.riding = false;
    skiff.state.occupied = false;
    player.state.x = skiff.state.x + 3;
    player.state.z = skiff.state.z + 3;
    player.state.y = world.walkHeight(player.state.x, player.state.z);
    player.state.air = false;
    player.state.gliding = false;
    audio.ui();
    return;
  }
  if (Math.hypot(player.state.x - skiff.state.x, player.state.z - skiff.state.z) < 6) {
    player.state.riding = true;
    skiff.state.occupied = true;
    audio.ui();
  }
}

function buyNext() {
  const next = UPGRADES.find((item) => !upgrades.owned[item.id]);
  if (!next) {
    quests.toast('Every Kestrel fitting is already aboard.');
    return;
  }
  const result = upgrades.buy(next.id, quests.state.seeds);
  if (!result.ok) {
    quests.toast(`${next.name} needs ${next.cost} glass seeds.`);
    return;
  }
  quests.state.seeds = result.seeds;
  quests.toast(`Fitted ${next.name}.`);
  audio.chime();
}

function handleActions(actions) {
  if (actions & ACT_MUTE) audio.toggleMute();
  if (game.screen === 'title') {
    if (actions & (ACT_CONFIRM | ACT_BOOST)) {
      audio.resume();
      game.screen = 'play';
      setRouteFromQuest();
      status.textContent = 'Survey begun.';
    }
    return;
  }
  if (actions & ACT_PAUSE) {
    game.screen = game.screen === 'pause' ? 'play' : 'pause';
    audio.ui();
  }
  if (game.screen === 'pause') return;
  if (actions & ACT_MAP) {
    game.screen = game.screen === 'map' ? 'play' : 'map';
    audio.ui();
  }
  if (actions & ACT_LOG) {
    game.screen = game.screen === 'log' ? 'play' : 'log';
    audio.ui();
  }
  if (game.screen === 'log') {
    if (actions & ACT_INTERACT) buyNext();
    return;
  }
  if (game.screen !== 'play') return;
  if (actions & ACT_MOUNT) mountToggle();
  const live = liveField();
  if (actions & ACT_SONAR) {
    if (field.pulse(live)) audio.sonar();
  }
  if (actions & ACT_DREDGE) {
    const result = field.haul(live);
    if (result) audio.reel(result === 'tick' || result === 'catch' || result === 'drop');
  }
  if (actions & ACT_CAMP) restCamp();
  if ((actions & ACT_GLIDE) || ((actions & ACT_BOOST) && !player.state.riding)) tryGlide(Boolean(actions & ACT_GLIDE));
  if (actions & ACT_INTERACT) {
    const hit = nearestInteract();
    if (!hit) return;
    if (hit.kind === 'talk') {
      const npc = dialogue.state.npc;
      if (!dialogue.advance()) {
        if (npc === 'pell') quests.interact('npc', 'pell');
        field.offer(npc, liveField());
        setRouteFromQuest();
      }
      return;
    }
    if (hit.kind === 'dredge') {
      field.haul(liveField());
      return;
    }
    if (hit.kind === 'field') {
      const used = field.interact(liveField());
      if (used && used.kind === 'camp') restCamp();
      return;
    }
    if (hit.kind === 'skiff') mountToggle();
    else if (hit.kind === 'npc') {
      dialogue.start(hit.id);
      if (hit.id !== 'pell') quests.interact('npc', hit.id);
      audio.ui();
    } else if (hit.kind === 'pylon') {
      if (quests.state.stage === 0) quests.toast('Pell keeps the rite. Speak with him first.');
      else if (relay.activate(hit.id)) {
        quests.toast(relay.aligned(hit.mark) ? 'The pylons answer. Wake the lantern.' : 'Pylon aligned.');
        audio.chime();
        setRouteFromQuest();
      }
    } else if (hit.kind === 'lantern') {
      if (!relay.aligned(hit.id)) quests.toast('Align the three pylons before the lantern will wake.');
      else if (quests.interact('lantern', hit.id)) {
        audio.chime();
        setRouteFromQuest();
      }
    } else if (hit.kind === 'seed') {
      const seed = seeds.find((s) => s.id === hit.id);
      if (seed && !seed.taken) {
        seed.taken = true;
        quests.interact('seed', hit.id);
        audio.chime();
        setRouteFromQuest();
      }
    } else if (hit.kind === 'dock') {
      game.screen = 'log';
      audio.ui();
    }
  }
}

function liveField() {
  return {
    player: player.state,
    skiff: skiff.state,
    riding: player.state.riding,
    quests: quests.state,
    relay,
    seeds,
    wind,
    toast(text) { quests.toast(text); },
  };
}

function restCamp() {
  const camp = field.camps.find((c) => field.near({ player: player.state, skiff: skiff.state, riding: player.state.riding }, c.x, c.z, 12));
  if (!camp) {
    quests.toast('Find a campfire to rest.');
    return;
  }
  const phase = field.rest(weather);
  quests.toast(`${camp.name}: the sky turns to ${phase}.`);
  audio.chime();
}

function tryGlide(fromG) {
  if (player.state.riding) return;
  if (fromG) {
    if (!player.state.air) {
      const thermal = field.thermalAt(player.state.x, player.state.z);
      const high = world.walkHeight(player.state.x, player.state.z) > 14;
      if (!thermal && !high) {
        quests.toast('Climb a dune or catch a thermal, then press G.');
        return;
      }
      player.launch(thermal ? 11 : 8.2);
    }
    player.deploy();
    quests.toast('Reed-wing open.');
    audio.ui();
    return;
  }
  if (!player.state.air) player.launch(7.6);
  else player.deploy();
}

function stepSim(dt) {
  weather.step(dt);
  wind.step(dt, weather.state.clock);
  quests.tick(dt);
  const axis = input.axis();
  if (game.screen === 'play') {
    if (player.state.riding) {
      skiff.step(dt, axis);
      if (field.tailwind(skiff.state.x, skiff.state.z)) skiff.state.speed += 10 * dt;
      player.state.x = skiff.state.x;
      player.state.z = skiff.state.z;
      player.state.y = skiff.state.y;
      player.state.heading = skiff.state.heading;
      field.step(dt, liveField());
      if (field.state.note) {
        audio.note(field.state.note);
        field.state.note = 0;
      }
    } else {
      player.step(dt, axis, camera.yaw, { wind: wind.state, thermalAt: field.thermalAt, skiff: skiff.state });
      const squall = wind.hitSquall(player.state.x, player.state.z);
      if (squall && !squall.edge) {
        player.state.x += Math.sin(wind.state.dir) * 9 * dt;
        player.state.z += Math.cos(wind.state.dir) * 9 * dt;
      } else if (squall && squall.edge) {
        player.state.stamina = Math.min(1, player.state.stamina + dt * 0.25);
      }
      skiff.step(dt, { x: 0, z: 0, sprint: false });
      field.step(dt, liveField());
      if (field.state.note) {
        audio.note(field.state.note);
        field.state.note = 0;
      }
      stepClock += Math.hypot(player.state.vx, player.state.vz) * dt;
      if (stepClock > 2.4) {
        audio.footstep(world.heightAt(player.state.x, player.state.z) < WORLD.water + 0.8);
        stepClock = 0;
      }
    }
  } else if (game.screen === 'title') {
    weather.step(0);
    skiff.step(dt, { x: 0, z: 0, sprint: false });
  }
  const look = input.takeLook();
  if (game.screen === 'play') camera.orbit(look.x, look.y);
  camera.follow(focus(), player.state.heading, player.state.riding, dt);
  audio.setRide(skiff.state.speed, player.state.riding);
}

function project(viewProj, x, y, z) {
  return projectPoint(viewProj, x, y, z, hud.width, hud.height);
}

function drawOverlays(viewProj) {
  drawWindRibbons(ctx, wind, (x, y, z) => project(viewProj, x, y, z), world);
  drawRelayBeams(ctx, relay, quests.state, world, (x, y, z) => project(viewProj, x, y, z), lanternAnchor, weather.sky().night);
  field.draw(ctx, (x, y, z) => project(viewProj, x, y, z), { player: player.state, skiff: skiff.state, riding: player.state.riding }, weather.sky().night);
  const light = LANDMARKS.find((m) => m.id === 'light');
  if (light) drawFresnel(ctx, light, world, (x, y, z) => project(viewProj, x, y, z), weather.state.clock + weather.state.time * 8);
  for (const ring of wind.rings) {
    const p = project(viewProj, ring.x, world.walkHeight(ring.x, ring.z) + 3.4, ring.z);
    if (!p) continue;
    ctx.strokeStyle = ring.cool > 0 ? 'rgba(180, 160, 110, 0.35)' : 'rgba(255, 214, 120, 0.85)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, 46, 18, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 244, 200, 0.45)';
    ctx.lineWidth = 8;
    ctx.stroke();
  }
  for (const npc of NPCS) {
    const p = project(viewProj, npc.x, world.walkHeight(npc.x, npc.z) + 2.6, npc.z);
    if (!p) continue;
    const dist = Math.hypot(npc.x - camera.eye.x, npc.z - camera.eye.z);
    if (dist < 90) drawNameplate(ctx, p, npc.name);
  }
  for (const seed of seeds) {
    if (seed.taken) continue;
    const p = project(viewProj, seed.x, world.walkHeight(seed.x, seed.z) + 1.1, seed.z);
    if (p) drawSeedSpark(ctx, p);
  }
  for (const mark of LANDMARKS) {
    if (!mark.lantern) continue;
    const a = lanternAnchor(mark, world);
    const p = project(viewProj, a.x, a.y, a.z);
    if (!p) continue;
    const lit = quests.state.lanterns.find((l) => l.id === mark.id);
    drawLanternGlow(ctx, p, lit && lit.lit);
  }
}

function drawRoute(viewProj) {
  game.routeScreen = null;
  if (!game.route) return;
  const y = world.walkHeight(game.route.x, game.route.z) + 16;
  game.routeScreen = project(viewProj, game.route.x, y, game.route.z);
  const from = project(viewProj, player.state.x, player.state.y + 1.2, player.state.z);
  if (from && game.routeScreen) {
    ctx.strokeStyle = 'rgba(255, 214, 120, 0.78)';
    ctx.setLineDash([8, 7]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(game.routeScreen.x, game.routeScreen.y);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  if (game.routeScreen) {
    const meters = Math.hypot(game.route.x - player.state.x, game.route.z - player.state.z);
    drawWaypoint(ctx, game.routeScreen, game.route.name, meters);
  }
}

function paint() {
  const look = weather.sky();
  look.time = weather.state.clock;
  const viewProj = camera.matrices(view.width, view.height);
  renderer.draw(viewProj, look, camera.eye, {
    player: player.state,
    skiff: skiff.state,
    seeds,
    relay,
    wind,
    quests: quests.state,
    field,
    night: look.night,
  });

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, hud.width, hud.height);
  if (game.screen !== 'map' && game.screen !== 'log') drawOverlays(viewProj);
  particles.draw(ctx);

  const vignette = ctx.createRadialGradient(hud.width / 2, hud.height / 2, hud.height * 0.34, hud.width / 2, hud.height / 2, hud.height * 0.82);
  vignette.addColorStop(0, 'rgba(0,0,0,0)');
  vignette.addColorStop(1, 'rgba(6,10,12,0.28)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, hud.width, hud.height);

  game.riding = player.state.riding;
  game.quest = quests.current();
  game.lit = quests.litCount();
  game.toast = quests.state.toastTime > 0 ? quests.state.toast : '';
  game.biome = BIOME_NAME[world.biomeAt(player.state.x, player.state.z)];
  const hour = Math.floor(weather.state.time * 24);
  game.clock = `${String(hour).padStart(2, '0')}:00  ${weather.phase()}  ${weather.state.kind}`;
  game.wind = wind.state;
  game.field = field.state;
  const hit = nearestInteract();
  game.prompt = game.screen === 'play' && hit ? hit.prompt : '';
  if (game.screen !== 'title' && game.screen !== 'map' && game.screen !== 'log') drawRoute(viewProj);

  if (game.screen === 'title') drawTitle(ctx, hud.width, hud.height, audio.state.muted);
  else if (game.screen === 'pause') {
    drawPlayHud(ctx, world, game, hud.width, hud.height);
    drawPause(ctx, hud.width, hud.height, audio.state.muted);
  } else if (game.screen === 'map') {
    mapLayout = drawMapScreen(ctx, world, game, hud.width, hud.height);
  } else if (game.screen === 'log') {
    drawLogbook(ctx, game, hud.width, hud.height);
  } else {
    drawPlayHud(ctx, world, game, hud.width, hud.height);
  }
}

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const actions = input.takeActions();
  handleActions(actions);
  const click = input.takeClick();
  if (click && game.screen === 'map') {
    const worldHit = mapClickToWorld({ x: click.x * (hud.width / hud.clientWidth), y: click.y * (hud.height / hud.clientHeight) }, mapLayout);
    if (worldHit) game.route = { x: worldHit.x, z: worldHit.z, name: 'Waypoint' };
  }
  if (game.screen === 'play' || game.screen === 'title') {
    acc += dt;
    while (acc >= STEP) {
      stepSim(STEP);
      acc -= STEP;
    }
  }
  const focusPos = focus();
  const screen = project(camera.matrices(view.width, view.height), focusPos.x, focusPos.y, focusPos.z);
  if (screen && player.state.riding && Math.abs(skiff.state.speed) > 4) particles.emit('wake', screen.x, screen.y + 18, skiff.state.boosting ? 4 : 2);
  if (screen && player.state.riding && skiff.state.boosting) particles.emit('spray', screen.x, screen.y + 10, 3);
  if (screen && !player.state.riding && Math.hypot(player.state.vx, player.state.vz) > 4) particles.emit('dust', screen.x, screen.y + 20, 1);
  particles.step(dt, weather.state.rain, hud.width, hud.height);
  paint();
}

function runShot() {
  applyShot(shot, {
    weather,
    player,
    skiff,
    quests,
    camera,
    world,
    wind,
    relay,
    upgrades,
    field,
    get route() { return game.route; },
    set route(v) { game.route = v; },
    set screen(v) { game.screen = v; },
  });
  for (let i = 0; i < 18; i += 1) {
    const focusPos = focus();
    const screen = project(camera.matrices(view.width, view.height), focusPos.x, focusPos.y, focusPos.z);
    if (screen && player.state.riding) particles.emit('wake', screen.x, screen.y + 28, 5);
    if (screen && player.state.riding && skiff.state.boosting) particles.emit('spray', screen.x, screen.y + 12, 4);
    particles.step(1 / 30, 0, hud.width, hud.height);
  }
  let painted = 0;
  function once() {
    paint();
    painted += 1;
    if (painted < 3) requestAnimationFrame(once);
    else window.__shotReady = true;
  }
  requestAnimationFrame(once);
}

resize();
window.addEventListener('resize', resize);
hud.focus();
camera.snap(player.state, player.state.heading, false);

if (shot) runShot();
else {
  status.textContent = 'Siltwake. Press Enter or click to begin.';
  requestAnimationFrame(frame);
}
