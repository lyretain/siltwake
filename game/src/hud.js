// Title, play HUD, wind-rose, pause, dialogue and survey chrome.

import { FONT_DISPLAY, FONT_UI, PALETTE, SEED_GOAL } from './config.js';
import { drawDialogue } from './dialogue.js';
import { drawMinimap } from './minimap.js';
import { UPGRADES } from './upgrades.js';
import { drawWorldMap } from './worldmap.js';

export function drawTitle(ctx, width, height, muted) {
  const g = ctx.createLinearGradient(0, 0, width * 0.62, 0);
  g.addColorStop(0, 'rgba(8, 12, 16, 0.78)');
  g.addColorStop(0.55, 'rgba(8, 12, 16, 0.28)');
  g.addColorStop(1, 'rgba(8, 12, 16, 0.04)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = PALETTE.amber;
  ctx.font = `16px ${FONT_UI}`;
  ctx.textAlign = 'left';
  ctx.fillText('GLIDE, DREDGE, REGATTA, AND THE SILT SEA', 64, height * 0.28);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `92px ${FONT_DISPLAY}`;
  ctx.fillText('SILTWAKE', 60, height * 0.42);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `22px ${FONT_DISPLAY}`;
  wrap(ctx, 'Glide the dunes, dredge the wrecks, race the wind-rings, and wake the Watch-Lanterns.', 64, height * 0.48, 520, 28);
  button(ctx, 204, height * 0.64, 280, 54, 'Begin the Survey');
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `14px ${FONT_UI}`;
  ctx.fillText('WASD move   Q/R trim   Space jump/boost   G glider   E talk', 64, height * 0.74);
  ctx.fillText(muted ? 'Sound muted    U to unmute' : 'X dredge   C sonar   B camp   M chart   L log', 64, height * 0.78);
}

export function drawPlayHud(ctx, world, game, width, height) {
  panel(ctx, 22, 22, 372, 96);
  ctx.fillStyle = PALETTE.amber;
  ctx.font = `12px ${FONT_UI}`;
  ctx.textAlign = 'left';
  ctx.fillText('ACTIVE SURVEY', 40, 44);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `22px ${FONT_DISPLAY}`;
  ctx.fillText(game.quest.title, 40, 70);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `13px ${FONT_UI}`;
  ctx.fillText(game.quest.detail, 40, 94);

  panel(ctx, width - 268, 22, 246, 86);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `14px ${FONT_UI}`;
  ctx.fillText(game.riding ? 'KESTREL' : 'ON FOOT', width - 250, 46);
  ctx.fillStyle = PALETTE.muted;
  ctx.fillText(game.riding ? `Speed  ${Math.abs(game.skiff.speed).toFixed(0)}   Sail  ${Math.round((game.skiff.efficiency || 0) * 100)}%` : `Glass seeds  ${game.quests.seeds} / ${SEED_GOAL}`, width - 250, 68);
  bar(ctx, width - 250, 78, 206, 8, game.riding ? game.skiff.boost : game.player.stamina);

  lanternPips(ctx, game, width);
  panel(ctx, width - 268, 116, 246, 30);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `13px ${FONT_UI}`;
  ctx.fillText(game.clock, width - 250, 136);

  drawMinimap(ctx, world, game, 22, height - 228, 188);
  if (game.riding) windRose(ctx, game, width - 92, height - 128);

  ctx.fillStyle = PALETTE.cream;
  ctx.font = `13px ${FONT_UI}`;
  ctx.fillText(game.biome, 22, height - 26);

  fieldHud(ctx, game, width, height);

  if (game.prompt) {
    ctx.textAlign = 'center';
    panel(ctx, width / 2 - 190, height - 82, 380, 42);
    ctx.fillStyle = PALETTE.amber;
    ctx.font = `15px ${FONT_UI}`;
    ctx.fillText(game.prompt, width / 2, height - 55);
    ctx.textAlign = 'left';
  }
  if (game.toast) {
    ctx.textAlign = 'center';
    panel(ctx, width / 2 - 310, 132, 620, 38);
    ctx.fillStyle = PALETTE.cream;
    ctx.font = `15px ${FONT_UI}`;
    ctx.fillText(game.toast, width / 2, 156);
    ctx.textAlign = 'left';
  }
  if (game.dialogue) drawDialogue(ctx, game.dialogue, width, height);
}

export function drawPause(ctx, width, height, muted) {
  ctx.fillStyle = 'rgba(8, 12, 16, 0.66)';
  ctx.fillRect(0, 0, width, height);
  panel(ctx, width / 2 - 220, height / 2 - 150, 440, 300);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `40px ${FONT_DISPLAY}`;
  ctx.textAlign = 'center';
  ctx.fillText('Paused', width / 2, height / 2 - 86);
  ctx.font = `16px ${FONT_UI}`;
  ctx.fillStyle = PALETTE.muted;
  ctx.fillText(muted ? 'Sound: muted' : 'Sound: on', width / 2, height / 2 - 28);
  ctx.fillText('U mute     L logbook     Esc resume', width / 2, height / 2 + 4);
  button(ctx, width / 2, height / 2 + 88, 220, 46, 'Resume');
  ctx.textAlign = 'left';
}

export function drawLogbook(ctx, game, width, height) {
  ctx.fillStyle = 'rgba(8, 14, 16, 0.92)';
  ctx.fillRect(0, 0, width, height);
  panel(ctx, 80, 70, width - 160, height - 140);
  ctx.fillStyle = PALETTE.amber;
  ctx.font = `28px ${FONT_DISPLAY}`;
  ctx.fillText('Surveyor Logbook', 112, 118);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `15px ${FONT_UI}`;
  ctx.fillText(`Glass seeds  ${game.quests.seeds}     Lanterns  ${game.lit} / 7`, 112, 152);
  ctx.fillStyle = PALETTE.muted;
  ctx.fillText(`Codex  ${(game.field && game.field.codex.length) || 0}     Contract  ${game.field && game.field.contract ? game.field.contract.title : 'none'}`, 112, 174);
  UPGRADES.forEach((item, i) => {
    const y = 190 + i * 92;
    const owned = game.upgrades.owned[item.id];
    ctx.fillStyle = owned ? '#ffd27a' : '#f4ead4';
    ctx.font = `20px ${FONT_DISPLAY}`;
    ctx.fillText(item.name, 112, y);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `14px ${FONT_UI}`;
    ctx.fillText(item.blurb, 112, y + 24);
    ctx.fillStyle = owned ? '#7ad0c8' : PALETTE.amber;
    ctx.fillText(owned ? 'Fitted' : `E  fit for ${item.cost} seeds`, 112, y + 46);
  });
  ctx.fillStyle = PALETTE.muted;
  ctx.fillText('L closes the logbook. Dockyard fittings also work at Reedhaven.', 112, height - 96);
}

export function drawMapScreen(ctx, world, game, width, height) {
  return drawWorldMap(ctx, world, game, width, height);
}

function fieldHud(ctx, game, width, height) {
  const field = game.field;
  if (!field) return;
  if (game.player.gliding || game.player.air) {
    panel(ctx, 22, 128, 210, 54);
    ctx.fillStyle = PALETTE.amber;
    ctx.font = `12px ${FONT_UI}`;
    ctx.fillText(game.player.gliding ? 'REED-WING' : 'AIRBORNE', 36, 148);
    ctx.fillStyle = PALETTE.cream;
    ctx.fillText(`Alt  ${game.player.alt.toFixed(1)} m`, 36, 168);
  }
  if (field.race) {
    panel(ctx, width / 2 - 130, 58, 260, 40);
    ctx.fillStyle = PALETTE.amber;
    ctx.font = `13px ${FONT_UI}`;
    ctx.textAlign = 'center';
    ctx.fillText(`${field.race.name}   ${field.race.t.toFixed(1)}s   gate ${field.race.gate}/4`, width / 2, 83);
    ctx.textAlign = 'left';
  }
  if (field.contract) {
    panel(ctx, 22, height - 268, 300, 32);
    ctx.fillStyle = PALETTE.cream;
    ctx.font = `13px ${FONT_UI}`;
    ctx.fillText(`${field.cargo ? 'CARGO' : 'CONTRACT'}  ${field.contract.title}`, 34, height - 247);
  }
  if (field.dredge) {
    const x = width / 2 - 160;
    const y = height - 148;
    panel(ctx, x, y, 320, 52);
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fillRect(x + 16, y + 28, 288, 10);
    ctx.fillStyle = '#e8b15a';
    ctx.fillRect(x + 16 + 288 * (field.dredge.zone - 0.13), y + 28, 288 * 0.26, 10);
    ctx.fillStyle = '#f4ead4';
    ctx.fillRect(x + 16 + 288 * field.dredge.needle - 2, y + 24, 4, 18);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `12px ${FONT_UI}`;
    ctx.fillText(`Haul ${field.dredge.haul}/3   Tension ${Math.round(field.dredge.tension * 100)}%`, x + 16, y + 18);
  }
  if (field.sonar && field.sonar.on) {
    ctx.fillStyle = '#7ad0c8';
    ctx.font = `12px ${FONT_UI}`;
    ctx.fillText('ECHO PULSE', width - 250, 158);
  }
}

function windRose(ctx, game, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = 'rgba(10, 18, 22, 0.82)';
  ctx.beginPath();
  ctx.arc(0, 0, 54, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(232, 177, 90, 0.7)';
  ctx.stroke();
  ctx.rotate(game.wind.dir);
  ctx.fillStyle = '#9fe0d4';
  ctx.beginPath();
  ctx.moveTo(0, -40);
  ctx.lineTo(7, 10);
  ctx.lineTo(-7, 10);
  ctx.fill();
  ctx.rotate(-game.wind.dir + game.skiff.heading + game.skiff.trim);
  ctx.strokeStyle = '#ffe2a0';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -34);
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = '#f4ead4';
  ctx.font = '12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`SAIL  ${Math.round(game.skiff.efficiency * 100)}%`, cx, cy + 72);
  ctx.fillText(`BOOST  ${Math.round(game.skiff.boost * 100)}%`, cx, cy + 88);
  ctx.textAlign = 'left';
}

function lanternPips(ctx, game, width) {
  const x = width / 2 - 84;
  for (let i = 0; i < 7; i += 1) {
    const lit = game.quests.lanterns[i] && game.quests.lanterns[i].lit;
    ctx.fillStyle = lit ? '#ffd27a' : 'rgba(244, 234, 212, 0.22)';
    ctx.beginPath();
    ctx.arc(x + i * 28, 42, 7, 0, Math.PI * 2);
    ctx.fill();
  }
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = PALETTE.panel;
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1.5;
  roundRect(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.stroke();
}

function button(ctx, cx, cy, w, h, label) {
  ctx.fillStyle = 'rgba(232, 177, 90, 0.94)';
  roundRect(ctx, cx - w / 2, cy - h / 2, w, h, 6);
  ctx.fill();
  ctx.fillStyle = '#1a140c';
  ctx.font = `20px ${FONT_DISPLAY}`;
  ctx.textAlign = 'center';
  ctx.fillText(label, cx, cy + 7);
}

function bar(ctx, x, y, w, h, t) {
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = PALETTE.teal;
  ctx.fillRect(x, y, w * Math.max(0, Math.min(1, t)), h);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrap(ctx, text, x, y, width, line) {
  const words = text.split(' ');
  let row = '';
  let yy = y;
  for (const word of words) {
    const next = row ? `${row} ${word}` : word;
    if (ctx.measureText(next).width > width) {
      ctx.fillText(row, x, yy);
      row = word;
      yy += line;
    } else row = next;
  }
  if (row) ctx.fillText(row, x, yy);
}
