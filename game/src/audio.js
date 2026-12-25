// Synthesized soundscape: wind bed, silt lap, footsteps, skiff hum, lantern chime, UI ticks.

export function createAudio() {
  const state = { ctx: null, master: null, muted: false, volume: 0.72, started: false, wind: null, lap: null, engine: null };

  function ensure() {
    if (state.ctx) return state.ctx;
    const ctx = new AudioContext();
    const master = ctx.createGain();
    master.gain.value = state.muted ? 0 : state.volume;
    master.connect(ctx.destination);
    state.ctx = ctx;
    state.master = master;
    return ctx;
  }

  function noiseBuffer(ctx, seconds, brown) {
    const buffer = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < data.length; i += 1) {
      const white = Math.random() * 2 - 1;
      last = brown ? last * 0.97 + white * 0.03 : white * 0.4;
      data[i] = last;
    }
    return buffer;
  }

  function startBed() {
    const ctx = ensure();
    if (state.started) return;
    state.started = true;

    const wind = ctx.createBufferSource();
    wind.buffer = noiseBuffer(ctx, 2.4, true);
    wind.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 380;
    filter.Q.value = 0.7;
    const gain = ctx.createGain();
    gain.gain.value = 0.09;
    wind.connect(filter);
    filter.connect(gain);
    gain.connect(state.master);
    wind.start();
    state.wind = gain;

    const lap = ctx.createBufferSource();
    lap.buffer = noiseBuffer(ctx, 1.8, true);
    lap.loop = true;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 240;
    const lg = ctx.createGain();
    lg.gain.value = 0.045;
    lap.connect(lp);
    lp.connect(lg);
    lg.connect(state.master);
    lap.start();
    state.lap = lg;

    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.value = 46;
    const eg = ctx.createGain();
    eg.gain.value = 0;
    const elf = ctx.createBiquadFilter();
    elf.type = 'lowpass';
    elf.frequency.value = 180;
    osc.connect(elf);
    elf.connect(eg);
    eg.connect(state.master);
    osc.start();
    state.engine = { osc, gain: eg };
  }

  function beep(freq, dur, type, vol) {
    if (!state.ctx || state.muted) return;
    const ctx = state.ctx;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(vol, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    osc.connect(gain);
    gain.connect(state.master);
    osc.start();
    osc.stop(ctx.currentTime + dur);
  }

  function footstep(wet) {
    beep(wet ? 128 : 186, 0.08, 'triangle', 0.055);
    beep(wet ? 90 : 140, 0.05, 'sine', 0.03);
  }

  function chime() {
    beep(660, 0.42, 'sine', 0.08);
    beep(990, 0.58, 'sine', 0.05);
    beep(1320, 0.3, 'triangle', 0.025);
  }

  function note(freq) {
    beep(freq, 0.55, 'sine', 0.07);
    beep(freq * 1.5, 0.4, 'triangle', 0.03);
  }

  function sonar() {
    beep(420, 0.2, 'sine', 0.06);
    beep(210, 0.34, 'triangle', 0.04);
  }

  function reel(ok) {
    beep(ok ? 520 : 160, 0.1, ok ? 'sine' : 'square', 0.04);
  }

  function ui() {
    beep(420, 0.08, 'square', 0.028);
  }

  function setRide(speed, riding) {
    if (!state.engine) return;
    state.engine.gain.gain.value = riding ? 0.028 + Math.min(0.055, Math.abs(speed) * 0.0016) : 0;
    state.engine.osc.frequency.value = 40 + Math.abs(speed) * 1.5;
    if (state.lap) state.lap.gain.value = riding ? 0.07 : 0.04;
  }

  function setMuted(muted) {
    state.muted = muted;
    if (state.master) state.master.gain.value = muted ? 0 : state.volume;
  }

  function toggleMute() {
    setMuted(!state.muted);
    return state.muted;
  }

  function resume() {
    const ctx = ensure();
    if (ctx.state === 'suspended') ctx.resume();
    startBed();
  }

  return { state, resume, footstep, chime, note, sonar, reel, ui, setRide, toggleMute, setMuted };
}
