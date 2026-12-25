// Illustrated NPC portraits and short survey dialogue.

const LINES = {
  pell: [
    'The Watch-Lanterns will not wake for a single spark.',
    'Align the three resonant pylons, then the core will answer.',
    'When a lantern burns, its sky-beam points the next march.',
  ],
  iri: [
    'The Salt Mirror keeps every lantern twice — sky and glass.',
    'Skim a geyser ring and the Kestrel drinks the heat.',
    'Ride the rim of a dust-devil if you want a reckless charge.',
  ],
  sable: [
    'The Choir Spire sings only when all seven flames agree.',
    'Bring glass seeds to the dockyard. Reed, condenser, compass.',
    'A trimmed sail is a promise the wind can keep.',
  ],
};

export function createDialogue() {
  const state = { open: false, npc: null, line: 0 };

  function start(id) {
    state.open = true;
    state.npc = id;
    state.line = 0;
  }

  function advance() {
    if (!state.open) return false;
    const lines = LINES[state.npc] || [];
    state.line += 1;
    if (state.line >= lines.length) {
      state.open = false;
      return false;
    }
    return true;
  }

  function text() {
    const lines = LINES[state.npc] || [''];
    return lines[Math.min(state.line, lines.length - 1)];
  }

  return { state, start, advance, text };
}

export function drawDialogue(ctx, dialogue, width, height) {
  if (!dialogue.state.open) return;
  const x = 48;
  const y = height - 188;
  ctx.fillStyle = 'rgba(10, 18, 22, 0.9)';
  ctx.strokeStyle = 'rgba(232, 177, 90, 0.6)';
  ctx.lineWidth = 1.5;
  ctx.fillRect(x, y, width - 96, 132);
  ctx.strokeRect(x, y, width - 96, 132);
  drawPortrait(ctx, dialogue.state.npc, x + 66, y + 66);
  ctx.fillStyle = '#e8b15a';
  ctx.font = '16px Palatino, Georgia, serif';
  ctx.textAlign = 'left';
  const names = { pell: 'Warden Pell', iri: 'Iri of the Mirror', sable: 'Sable the Singer' };
  ctx.fillText(names[dialogue.state.npc] || 'Surveyor', x + 128, y + 36);
  ctx.fillStyle = '#f4ead4';
  ctx.font = '16px system-ui, sans-serif';
  wrap(ctx, dialogue.text(), x + 128, y + 66, width - 250, 22);
  ctx.fillStyle = '#cbbfa6';
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText('E  continue', x + 128, y + 112);
}

function drawPortrait(ctx, id, cx, cy) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, 42, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = id === 'iri' ? '#d9ddd4' : id === 'sable' ? '#5a3d62' : '#8a5428';
  ctx.fillRect(cx - 42, cy - 42, 84, 84);
  ctx.fillStyle = '#e8c8a0';
  ctx.beginPath();
  ctx.arc(cx, cy - 4, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = id === 'pell' ? '#3a2818' : '#2a2420';
  ctx.fillRect(cx - 16, cy - 22, 32, 8);
  ctx.fillStyle = id === 'iri' ? '#eef2ea' : id === 'sable' ? '#c9a0d4' : '#d8a15a';
  ctx.beginPath();
  ctx.moveTo(cx - 28, cy + 18);
  ctx.quadraticCurveTo(cx, cy + 48, cx + 28, cy + 18);
  ctx.lineTo(cx + 22, cy + 42);
  ctx.lineTo(cx - 22, cy + 42);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#e8b15a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, 42, 0, Math.PI * 2);
  ctx.stroke();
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
