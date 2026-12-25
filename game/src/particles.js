// Screen-space dust, wake, rain, birds and lantern motes drawn on the HUD canvas.

export function createParticles() {
  const bits = [];

  function emit(kind, x, y, n) {
    for (let i = 0; i < n; i += 1) {
      bits.push({
        kind,
        x: x + (Math.random() - 0.5) * 18,
        y: y + (Math.random() - 0.5) * 10,
        vx: (Math.random() - 0.5) * (kind === 'wake' ? 46 : 18),
        vy: kind === 'rain' ? 240 + Math.random() * 90 : kind === 'bird' ? (Math.random() - 0.5) * 8 : -10 - Math.random() * 20,
        life: kind === 'rain' ? 0.7 : kind === 'bird' ? 6 : 0.55 + Math.random() * 0.4,
        max: 1,
      });
    }
  }

  function step(dt, rain, width, height) {
    if (rain > 0.2) {
      for (let i = 0; i < 5; i += 1) emit('rain', Math.random() * width, -8, 1);
    }
    if (Math.random() < dt * 0.35) emit('bird', -10, 40 + Math.random() * 120, 1);
    for (let i = bits.length - 1; i >= 0; i -= 1) {
      const b = bits[i];
      b.life -= dt;
      if (b.kind === 'bird') b.vx = 28 + Math.sin(b.life * 3) * 6;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      if (b.life <= 0 || b.y > height + 10 || b.x > width + 20) bits.splice(i, 1);
    }
  }

  function draw(ctx) {
    for (const b of bits) {
      const a = Math.max(0, Math.min(1, b.life));
      if (b.kind === 'rain') {
        ctx.strokeStyle = `rgba(190,210,220,${0.28 * a})`;
        ctx.beginPath();
        ctx.moveTo(b.x, b.y);
        ctx.lineTo(b.x - 2, b.y + 11);
        ctx.stroke();
      } else if (b.kind === 'wake') {
        ctx.fillStyle = `rgba(255, 214, 120, ${0.42 * a})`;
        ctx.beginPath();
        ctx.ellipse(b.x, b.y, 11, 3.6, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (b.kind === 'spray') {
        ctx.fillStyle = `rgba(210, 240, 236, ${0.5 * a})`;
        ctx.fillRect(b.x, b.y, 2.4, 2.4);
      } else if (b.kind === 'dust') {
        ctx.fillStyle = `rgba(214,186,120,${0.32 * a})`;
        ctx.fillRect(b.x, b.y, 2.2, 2.2);
      } else if (b.kind === 'bird') {
        ctx.strokeStyle = `rgba(30, 28, 24, ${0.45 * Math.min(1, a)})`;
        ctx.beginPath();
        ctx.moveTo(b.x - 5, b.y);
        ctx.quadraticCurveTo(b.x - 2, b.y - 3, b.x, b.y);
        ctx.quadraticCurveTo(b.x + 2, b.y - 3, b.x + 5, b.y);
        ctx.stroke();
      } else {
        ctx.fillStyle = `rgba(255,214,120,${0.55 * a})`;
        ctx.beginPath();
        ctx.arc(b.x, b.y, 1.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  return { emit, step, draw };
}
