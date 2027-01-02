/* Every sound in the app, made on the spot. This file is the same in both apps; js/hear.js says what each app plays and when.
   - A sound always belongs to something you can see moving. No music, and no background noise, so there is room to talk.
   - Phones play almost nothing below about 400 Hz. Everything here carries its character above that, with the low part added for bigger speakers.
   - Everything goes through one limiter, so nothing can get suddenly loud. */
const Sound = (() => {
  const TAU = Math.PI * 2, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t, rnd = Math.random;
  let ac = null, on = true, pace = 1, bare = 0, N = null, horn = null, hits = [], engine = null;
  const ok = () => on && ac && ac.state !== 'closed';

  /* ---------- small pieces ---------- */
  const gain = (v, ...to) => { const g = ac.createGain(); g.gain.value = v; to.forEach(q => g.connect(q)); return g; };
  const filt = (type, hz, q, to, db = 0) => { const f = ac.createBiquadFilter(); f.type = type; f.frequency.value = hz; f.Q.value = q; f.gain.value = db; if (to) f.connect(to); return f; };
  const buffer = (secs, fn, ch = 1) => { const n = Math.round(secs * ac.sampleRate), b = ac.createBuffer(ch, n, ac.sampleRate); for (let c = 0; c < ch; c++) fn(b.getChannelData(c), n, c, ac.sampleRate); return b; };
  const loop = (b, to) => { const s = ac.createBufferSource(); s.buffer = b; s.loop = true; if (to) s.connect(to); s.start(0, rnd() * b.duration); return s; };
  const osc = (type, hz, to) => { const o = ac.createOscillator(); if (typeof type === 'string') o.type = type; else o.setPeriodicWave(type); o.frequency.value = hz; if (to) o.connect(to); o.start(); return o; };
  const wave = a => ac.createPeriodicWave(new Float32Array(a.length + 1), new Float32Array([0, ...a]));
  const curve = k => { const c = new Float32Array(1025); for (let i = 0; i < 1025; i++) c[i] = Math.tanh((i / 512 - 1) * k) / Math.tanh(k); return c; };
  // glide to a new value. It leaves the setting alone when nothing has changed, which is most of the time
  const go = (p, v, t = 0.05) => { if (!Number.isFinite(v)) return; if (p.was !== undefined && Math.abs(v - p.was) <= 1e-4 + Math.abs(p.was) * 0.002) return; p.was = v; p.setTargetAtTime(v, ac.currentTime, t); };

  /* ---------- the room ----------
     toy: everything the toy itself does, placed left or right and near or far. side: everything else, placed one by one.
     Both are sent on to a small soft room; horns and whistles also get a far echo, as if the world outside were big. */
  function build() {
    N = {}; N.clip = ac.createWaveShaper(); N.clip.curve = (() => { const c = new Float32Array(2049); for (let i = 0; i < 2049; i++) c[i] = 0.7 * Math.tanh((i / 1024 - 1) / 0.7); return c; })(); N.clip.connect(ac.destination);
    const comp = ac.createDynamicsCompressor(); comp.threshold.value = -15; comp.knee.value = 12; comp.ratio.value = 5; comp.attack.value = 0.004; comp.release.value = 0.16; comp.connect(N.clip); N.bus = filt('highpass', 62, 0.7, comp);
    N.white = buffer(2.1, (d, n) => { for (let i = 0; i < n; i++) d[i] = rnd() * 2 - 1; }); N.brown = buffer(3.3, (d, n) => { let b = 0; for (let i = 0; i < n; i++) { b = 0.985 * b + 0.015 * (rnd() * 2 - 1); d[i] = b * 7; } const e = n * 0.05 | 0; for (let i = 0; i < e; i++) d[i] = mix(d[n - e + i], d[i], i / e); });
    N.hiss = loop(N.white); N.soft = loop(N.brown);
    const room = ac.createConvolver(); room.buffer = buffer(0.55, (d, n, c, sr) => { let lp = 0; for (let i = 0; i < n; i++) { const t = i / sr; lp += (rnd() * 2 - 1 - lp) * (0.08 + 0.5 * Math.exp(-t * 7)); d[i] = lp * 0.5 * Math.exp(-t * 12.5) * (1 - Math.exp(-t * 200)); } (c ? [[6.7, 0.5], [13.1, -0.36], [17.3, 0.3], [33, 0.17]] : [[5.1, 0.5], [11.3, 0.38], [19.2, -0.3], [29, 0.19]]).forEach(([ms, g]) => { d[ms * sr / 1000 | 0] += g; }); }, 2);
    room.connect(N.bus); N.wet = gain(1, room);
    const far = filt('lowpass', 1500, 0.4), d1 = ac.createDelay(1), d2 = ac.createDelay(1), back = gain(0.34), p1 = pan(-0.5, N.bus), p2 = pan(0.5, N.bus); d1.delayTime.value = 0.235; d2.delayTime.value = 0.34; far.connect(d1); d1.connect(p1); d1.connect(d2); d2.connect(p2); d2.connect(back); back.connect(far); N.echo = gain(0.3, far); d2.connect(gain(0.4, N.wet));
    N.place = pan(0, N.bus); N.place.connect(gain(0.2, N.wet)); N.toy = gain(1, N.place);
    // inside the cardboard tunnel: the same sound again a moment later, boxed in
    const box = ac.createDelay(0.1), bf = filt('bandpass', 620, 0.7), bb = gain(0.62); box.delayTime.value = 0.0062; N.boxed = gain(0, box); N.toy.connect(N.boxed); box.connect(bf); bf.connect(bb); bb.connect(box); bf.connect(gain(1.5, N.place)); bf.connect(gain(0.7, N.wet));
    // the body of the toy. Closed, it keeps the sharp part of the engine in. Take it off, or make it glass, and the engine is right there
    N.hood = filt('lowpass', 2300, 0.3, N.toy); hitsBuild();
    N.roll = Roll(N.toy); N.rub = Rub(N.toy); N.hum = Hum(N.toy); N.wind = Wind(N.toy);
  }
  const pan = (v, to) => { if (!ac.createStereoPanner) return gain(1, to); const p = ac.createStereoPanner(); p.pan.value = v; p.connect(to); return p; };

  /* ---------- things that touch ----------
     Wood, steel and card each ring in their own way: a few notes that die away at their own speed, and a click where they meet.
     notes: [pitch against the lowest, loudness, how long in seconds]. Three of each are drawn, so no two knocks are quite the same. */
  const HIT = {
    block: { hz: 520, notes: [[1, 1, 0.032], [2.57, 0.55, 0.014], [4.3, 0.22, 0.007]], click: [1900, 0.5, 0.005], low: [165, 0.5, 0.032], g: 0.55 },
    tile: { hz: 760, notes: [[1, 1, 0.02], [2.76, 0.42, 0.009], [5.4, 0.12, 0.004]], click: [2300, 0.5, 0.004], low: [260, 0.5, 0.022], g: 0.4 },
    ball: { hz: 270, notes: [[1, 1, 0.085], [1.58, 0.7, 0.07], [2.24, 0.45, 0.045], [3.1, 0.25, 0.025]], click: [1200, 0.25, 0.006], g: 0.42 },
    body: { hz: 330, notes: [[1, 1, 0.05], [1.47, 0.72, 0.038], [2.35, 0.55, 0.024], [3.9, 0.25, 0.01]], click: [1700, 0.55, 0.006], low: [115, 0.6, 0.05], g: 0.58 },
    wheel: { hz: 430, notes: [[1, 1, 0.022], [2.3, 0.5, 0.011], [3.7, 0.18, 0.006]], click: [1500, 0.5, 0.005], low: [160, 0.45, 0.026], g: 0.34 },
    board: { hz: 205, notes: [[1, 1, 0.024], [2.2, 0.55, 0.014], [4.1, 0.2, 0.007]], click: [780, 0.8, 0.009], low: [105, 0.5, 0.03], g: 0.4 },
    joint: { hz: 360, notes: [[1, 1, 0.026], [2.1, 0.6, 0.016], [3.6, 0.3, 0.009]], click: [1500, 0.6, 0.006], low: [170, 0.6, 0.03], g: 0.38 },
    soft: { hz: 190, notes: [[1, 1, 0.06], [1.9, 0.35, 0.04]], click: [520, 1, 0.03], low: [95, 0.7, 0.06], g: 0.5 },
    book: { hz: 240, notes: [[1, 0.7, 0.04], [2.2, 0.45, 0.03], [3.4, 0.25, 0.014]], click: [1000, 1.1, 0.014], low: [120, 0.5, 0.04], g: 0.5 },
    steel: { hz: 480, notes: [[1, 1, 0.04], [2.32, 0.75, 0.017], [3.85, 0.35, 0.01], [5.7, 0.14, 0.006]], click: [2400, 0.5, 0.004], low: [210, 0.5, 0.034], g: 0.3 },
    latch: { hz: 350, notes: [[1, 1, 0.034], [2.1, 0.8, 0.026], [3.7, 0.5, 0.014], [6.2, 0.18, 0.006]], click: [2200, 0.8, 0.006], low: [150, 0.7, 0.034], g: 0.42 },
    tooth: { hz: 590, notes: [[1, 1, 0.013], [2.4, 0.5, 0.006]], click: [1700, 0.5, 0.003], low: [240, 0.8, 0.016], g: 0.26 },
    magnet: { hz: 620, notes: [[1, 1, 0.022], [1.52, 0.7, 0.018], [2.9, 0.35, 0.009]], click: [2400, 0.7, 0.004], low: [210, 0.6, 0.024], g: 0.3 },
    bang: { hz: 150, notes: [[1, 1, 0.075], [2.05, 0.85, 0.055], [3.3, 0.5, 0.036], [5.2, 0.22, 0.016]], click: [620, 1.1, 0.034], low: [74, 0.9, 0.08], g: 0.62 }
  };
  function hitsBuild() {
    for (const k in HIT) { const H = HIT[k], most = Math.max(...H.notes.map(n => n[2]), H.low ? H.low[2] : 0, H.click[2]); H.last = -1; H.b = [0, 1, 2].map(() => buffer(Math.min(0.9, most * 7 + 0.01), (d, n, c, sr) => {
      const add = (hz, a, tail) => { const f = TAU * hz * (0.975 + rnd() * 0.05) / sr, ph = rnd() * 0.6; for (let i = 0; i < n; i++) { const t = i / sr; d[i] += a * Math.sin(ph + f * i) * Math.exp(-t / tail) * Math.min(1, t / 0.0007); } };
      for (const [r, a, tail] of H.notes) add(H.hz * r, a * (0.85 + rnd() * 0.3), tail); if (H.low) add(H.low[0], H.low[1] * 1.3, H.low[2]);
      const [hz, a, tail] = H.click, w = TAU * hz / sr, kf = 2 * Math.sin(Math.min(w, 1) / 2); let lo = 0, bd = 0; for (let i = 0; i < n; i++) { const x = rnd() * 2 - 1; lo += kf * bd; bd += kf * (x - lo - bd * 0.9); d[i] += bd * a * 1.6 * Math.exp(-i / sr / tail); }
      let m = 0; for (let i = 0; i < n; i++) m = Math.max(m, Math.abs(d[i])); for (let i = 0; i < n; i++) d[i] *= 0.9 / m * Math.min(1, (n - i) / (sr * 0.004)); })); }
  }
  // v: how hard, 0 to 1. A gentle touch is duller as well as quieter. at: [left or right, near or far], or left out for the toy itself
  function hit(k, v = 1, o = {}) {
    if (!ok() || !(v > 0.01)) return; const H = HIT[k], t = ac.currentTime + (o.wait || 0); if (!H || (!o.wait && t - H.last < (o.gap || 0.012) && t >= H.last)) return; H.last = t; hits = hits.filter(e => e > ac.currentTime); if (hits.length > 26) return;
    const s = ac.createBufferSource(), f = filt('lowpass', 450 + 5600 * Math.pow(v, 1.3) * (o.bright || 1), 0.3), g = gain(H.g * Math.pow(v, 0.85) * (o.g || 1)); s.buffer = H.b[rnd() * 3 | 0]; s.playbackRate.value = (o.pitch || 1) * (0.975 + rnd() * 0.05) * mix(0.55, 1, pace); s.connect(f); f.connect(g);
    if (o.at) { const near = clamp(o.at[1]), p = pan(clamp(o.at[0], -1), N.bus); g.gain.value *= 0.25 + 0.75 * near; g.connect(p); g.connect(gain(0.3 + 0.3 * (1 - near), N.wet)); } else g.connect(N.toy);
    s.start(t); hits.push(t + s.buffer.duration);
  }

  /* ---------- an engine ----------
     js/engine.js works out every burst of every cylinder while it plays. Here it is only told how fast and how hard, and how loud. */
  // up: a phone plays little of an engine's low end, so what it can play is lifted, most of all standing still
  function Engine(kind) {
    const up = filt('peaking', 850, 0.55, N.hood, 8), out = gain(0, up), near = gain(0.7, out); let src, hzP, loadP, awake = null, sleeping = true;
    if (N.live) { src = new AudioWorkletNode(ac, 'toy-engine', { numberOfInputs: 0, outputChannelCount: [2], processorOptions: { kind } }); hzP = src.parameters.get('hz'); loadP = src.parameters.get('load'); awake = src.parameters.get('awake'); const two = ac.createChannelSplitter(2); src.connect(two); two.connect(out, 0); two.connect(near, 1); }
    else {     // an old browser: a few seconds of the same engine, worked out beforehand and played faster or slower
      const e = new Cylinders(kind, ac.sampleRate), L = e.m.n * 24, row = buffer(L / 90, d => { e.run(new Float32Array(9000), 90, 0.7); for (let i = 0; i < d.length; i += 128) e.run(d.subarray(i, i + 128), 90, 0.7); for (let i = 0; i < 400; i++) d[i] *= i / 400; }), cut = filt('lowpass', 2000, 0.3, out); src = loop(row, cut); hzP = { set: v => go(src.playbackRate, Math.max(0.03, v / 90), 0.045) }; loadP = { set: v => go(cut.frequency, 900 + 4000 * v, 0.08) }; }
    const to = (p, v, t) => p.set ? p.set(v) : go(p, v, t);
    return { kind, out, set(hz, load, vol) { const t = ac.currentTime; if (awake && sleeping !== !(vol > 0)) { sleeping = !(vol > 0); awake.cancelScheduledValues(t); awake.setValueAtTime(sleeping ? 0 : 1, sleeping ? t + 0.7 : t); } if (vol > 0 || !awake) { to(hzP, Math.max(0, hz), 0.045); to(loadP, clamp(load), 0.06); go(near.gain, 0.7 + 3 * bare, 0.1); go(up.gain, 9 - 3 * clamp(load), 0.1); } go(out.gain, 0.36 * vol * (1 + 0.55 * (1 - clamp(load)) ** 2), vol > 0 ? 0.05 : 0.1); },
      stop() { out.gain.cancelScheduledValues(ac.currentTime); out.gain.setTargetAtTime(0, ac.currentTime, 0.06); setTimeout(() => { out.disconnect(); src.disconnect(); if (src.stop) src.stop(); else src.port.postMessage(0); }, 600); } };
  }

  /* ---------- wheels on a floor ----------
     A wooden wheel on a wooden floor is thousands of tiny knocks, far too many to hear one by one. Together they are a low, rough rumble, and the wood it rolls on colours it, broadly, without ever ringing like a bell.
     No wheel is quite round, so it swells once in every turn.
     note: how high the floor speaks. ring: how loud. top: how much of that is the bright part. low: the rumble underneath. brush: cloth or paper */
  const FLOOR = { floor: { note: 1, ring: 1, top: 0.7, low: 0.5, brush: 0 }, wood: { note: 0.84, ring: 1.2, top: 0.7, low: 0.62, brush: 0 }, book: { note: 0.7, ring: 0.5, top: 0.3, low: 0.5, brush: 0.05 }, rug: { note: 0.7, ring: 0.16, top: 0.1, low: 0.42, brush: 0.12 }, cushion: { note: 0.5, ring: 0.05, top: 0, low: 0.42, brush: 0.06 }, track: { note: 1.1, ring: 1.05, top: 0.75, low: 0.45, brush: 0 }, air: { note: 1, ring: 0, top: 0, low: 0, brush: 0 } },
    BODY = [[170, 1.1, 0.8], [330, 1.5, 1], [600, 1.6, 0.95], [1050, 1.4, 0.5], [1900, 1, 0.2]];      // pitch, how narrow, how loud
  function Roll(to) {
    const grain = buffer(3.7, (d, n, c, sr) => { for (let k = 0; k < 5200; k++) { const t0 = rnd() * n | 0, a = (0.3 + 0.7 * rnd() * rnd()) * (rnd() < 0.5 ? -1 : 1), l = sr * (0.0005 + 0.0016 * rnd()) | 0; for (let i = 0; i < l; i++) d[(t0 + i) % n] += a * Math.sin(Math.PI * i / l); } });
    const out = gain(0, to), turn = gain(1, out), lop = osc(wave([1, 0.45]), 2), deep = gain(0, turn.gain), src = loop(grain), ring = gain(0, turn), low = filt('bandpass', 130, 0.8), lg = gain(0, turn), brush = filt('bandpass', 1900, 0.5), bg = gain(0, turn); lop.connect(deep); low.connect(lg); brush.connect(bg); const rum = loop(N.brown, low); N.hiss.connect(brush);
    const parts = BODY.map(([hz, q, a], i) => { const f = filt('bandpass', hz, q), g = gain(0, ring); src.connect(f); f.connect(g); return { hz, a, i, f, g }; });
    return (v, kind = 'floor', spin = 4.6 * v) => { const F = FLOOR[kind] || FLOOR.floor; v = clamp(v); go(out.gain, (0.06 + 0.12 * v) * clamp(v / 0.06), 0.07); go(src.playbackRate, 0.5 + 0.6 * v, 0.1); go(ring.gain, F.ring * (0.4 + 0.6 * v), 0.06); go(lop.frequency, Math.max(0.05, spin), 0.08); go(deep.gain, 0.22 - 0.1 * v, 0.1);
      for (const q of parts) { go(q.f.frequency, q.hz * F.note, 0.05); go(q.g.gain, q.a * (q.i < 3 ? 1 : F.top * (0.35 + 0.65 * v)), 0.06); } go(lg.gain, F.low * v * 1.6, 0.06); go(low.frequency, 100 + 80 * v, 0.08); go(rum.playbackRate, 0.5 + 0.9 * v, 0.1); go(bg.gain, F.brush * v, 0.05); };
  }
  // one thing dragged over another: a tyre that slips, a brake, a rope, a creaking hinge. hz is the note, rough is how much it stutters
  function Rub(to) {
    const out = gain(0, to), a = filt('bandpass', 700, 1.6), b = filt('bandpass', 1700, 1.4), saw = osc('sawtooth', 120), wob = gain(0), gate = gain(0.25), tone = gain(0.3); N.soft.connect(wob); wob.connect(saw.detune); saw.connect(tone); saw.connect(gate.gain); N.hiss.connect(gate); for (const q of [tone, gate]) { q.connect(a); q.connect(b); } a.connect(out); b.connect(gain(0.5, out));
    return (v, hz = 700, stick = 120, rough = 0.5) => { go(out.gain, 0.5 * clamp(v), 0.035); go(a.frequency, hz, 0.05); go(b.frequency, hz * 2.4, 0.05); go(saw.frequency, stick, 0.05); go(wob.gain, 900 * rough, 0.1); };
  }
  // one smooth note: an electric motor, a pump, gears that turn too fast to hear each tooth, a spring
  function Hum(to) {
    const out = gain(0, to), f = filt('lowpass', 1800, 0.6, out), w = wave([1, 0.42, 0.3, 0.1, 0.12, 0.04]), a = osc(w, 200, gain(0.5, f)), b = osc(w, 201, gain(0.4, f)); b.detune.value = 9;
    return (v, hz = 200, t = 0.06) => { go(out.gain, 0.24 * clamp(v), 0.06); go(a.frequency, hz, t); go(b.frequency, hz, t); go(f.frequency, 700 + hz * 2.6, 0.1); };
  }
  // air or steam going through a gap
  function Wind(to) { const out = gain(0, to), f = filt('bandpass', 1000, 0.9, out), f2 = filt('bandpass', 2600, 0.5, gain(0.35, out)); N.hiss.connect(f); N.hiss.connect(f2); return (v, hz = 1000, sharp = 0.9) => { go(out.gain, 0.4 * clamp(v), 0.05); go(f.frequency, hz, 0.06); go(f2.frequency, hz * 2.5, 0.06); f.Q.value = sharp; }; }

  // the motors on the axles of the electric drive: a whine that climbs with the wheels, two of them never quite together, and the growl of their gears
  function motor() {
    if (N.motor) return N.motor; const out = gain(0, N.toy), lp = filt('lowpass', 2600, 0.5, out), w = wave([0.5, 1, 0.34, 0.42, 0.12, 0.2, 0.05]), a = osc(w, 100, gain(0.34, lp)), b = osc(w, 100, gain(0.3, lp)), c = osc('sine', 300, gain(0.16, lp)), gr = filt('bandpass', 300, 5, gain(1.1, lp)); N.hiss.connect(gr); b.detune.value = 14;
    return N.motor = (v, hz) => { go(out.gain, 0.2 * clamp(v), 0.09); go(a.frequency, hz, 0.07); go(b.frequency, hz, 0.11); go(c.frequency, hz * 3.83, 0.07); go(gr.frequency, hz * 2, 0.07); };
  }
  // the air that blows into a big engine: a faint whistle that is always a little behind
  function blower() { if (N.blower) return N.blower; const out = gain(0, N.hood), a = osc('sine', 900, gain(0.5, out)), b = osc('sine', 1350, gain(0.22, out)), f = filt('bandpass', 900, 9, gain(1.2, out)); N.hiss.connect(f); return N.blower = (v, hz) => { go(out.gain, 0.05 * clamp(v), 0.35); go(a.frequency, hz, 0.4); go(b.frequency, hz * 1.5, 0.4); go(f.frequency, hz, 0.4); }; }

  // a puff of air or steam let go at once: brakes, a valve
  function puff(v = 1, secs = 0.35, hz = 3000, o = {}) {
    if (!ok()) return; const t = ac.currentTime, s = ac.createBufferSource(), f = filt('bandpass', hz, 0.5), g = ac.createGain(); s.buffer = N.white; f.frequency.setValueAtTime(hz * 1.25, t); f.frequency.exponentialRampToValueAtTime(hz * 0.6, t + secs); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.16 * v, t + 0.018); g.gain.setTargetAtTime(0, t + secs * 0.35, secs * 0.22); s.connect(f); f.connect(g); g.connect(N.toy); if (o.echo) g.connect(gain(o.echo, N.echo)); s.start(t, rnd() * 1.2); s.stop(t + secs * 1.7);
  }
  /* One beat of a steam engine: used steam let out of the cylinder and up the chimney. Slow and hard it is a long bark; quick and easy it is a short soft breath.
     secs: the time until the next one. There are four to a turn of the wheels, and the ear finds the pattern because they are not all the same. */
  let beatN = 0;
  function chuff(v = 1, secs = 0.4) {
    if (!ok()) return; const t = ac.currentTime, k = [1, 0.78, 0.92, 0.72][beatN++ % 4] * clamp(v, 0, 1.2), d = clamp(secs * 0.85, 0.09, 0.46) / mix(0.5, 1, pace), out = gain(0, N.toy); out.connect(gain(0.35, N.wet)); out.connect(gain(0.5 * k, N.echo));
    const e = out.gain; e.setValueAtTime(0.0001, t); e.linearRampToValueAtTime(0.5 * k, t + 0.012 + 0.014 * (1 - k)); e.setTargetAtTime(0.16 * k, t + 0.03, d * 0.14); e.setTargetAtTime(0, t + d * 0.45, d * 0.17);
    const s = ac.createBufferSource(), f = filt('bandpass', 900, 0.75), h = filt('highpass', 2600, 0.4, gain(0.2 + 0.16 * k, out)); s.buffer = N.white; f.frequency.setValueAtTime(700 + 1000 * k, t); f.frequency.exponentialRampToValueAtTime(420, t + d); s.connect(f); f.connect(gain(1.25, out)); s.connect(h); s.start(t, rnd() * 1.2); s.stop(t + d * 1.6);
    const o = ac.createOscillator(), og = gain(0, out); o.type = 'triangle'; o.frequency.setValueAtTime(230 * (0.9 + 0.2 * k), t); o.frequency.exponentialRampToValueAtTime(95, t + d * 0.6); og.gain.setValueAtTime(0.75 * k, t); og.gain.setTargetAtTime(0, t + 0.02, d * 0.13); o.connect(og); o.start(t); o.stop(t + d * 1.2);
  }

  /* ---------- horns, whistles and sirens ----------
     They sound for as long as the button is held, so a short toot and a long one are both yours to make. */
  const HORN = {
    // the five notes of a real locomotive horn, as measured from the recording in What makes it go
    diesel: { notes: [321, 387, 433, 517, 641], loud: [1, 0.95, 0.5, 0.85, 0.9], wave: [0.52, 1, 0.5, 0.2, 0.2, 0.1, 0.04], from: 0.93, up: 0.09, apart: 0.022, soft: 2300, breath: 0.05, g: 0.07, echo: 0.9 },
    // three pipes in one whistle, and the steam that blows them
    steam: { notes: [392, 494, 587], loud: [1, 0.85, 0.8], wave: [1, 0.2, 0.14, 0.03], from: 0.86, up: 0.13, apart: 0.03, soft: 2600, breath: 0.5, wobble: 7, g: 0.12, echo: 0.9 },
    beep: { notes: [440, 554], loud: [1, 0.8], wave: [0.7, 1, 0.5, 0.4, 0.18, 0.1], from: 0.97, up: 0.03, apart: 0.004, soft: 2100, breath: 0, g: 0.1, echo: 0.12 },
    race: { notes: [587, 740], loud: [1, 0.8], wave: [0.8, 1, 0.5, 0.3, 0.12], from: 0.97, up: 0.02, apart: 0.004, soft: 2500, breath: 0, g: 0.085, echo: 0.12 }
  };
  function blow(k) {
    if (!ok()) return; hush(true); const t = ac.currentTime, out = gain(0), own = [], air = [], H = HORN[k]; let drop, secs = 0.16;
    if (H) {
      const lp = filt('lowpass', H.soft * 0.5, 0.5, out), w = wave(H.wave), all = []; lp.frequency.setTargetAtTime(H.soft, t, H.up * 0.8);
      H.notes.forEach((hz, i) => { const a = t + i * H.apart, g = gain(0, lp), o = ac.createOscillator(); o.setPeriodicWave(w); o.frequency.setValueAtTime(hz * H.from, a); o.frequency.setTargetAtTime(hz, a, H.up * 0.45); g.gain.setValueAtTime(0, a); g.gain.setTargetAtTime(H.loud[i], a, H.up * 0.5); o.connect(g); o.start(a); own.push(o); all.push(o); if (H.wobble) { const l = ac.createOscillator(); l.frequency.value = 5.1 + i * 0.6; l.connect(gain(H.wobble, o.detune)); l.start(t); own.push(l); } if (H.breath) { const f = filt('bandpass', hz * 2, H.wobble ? 9 : 2, gain(H.breath * 2, g)); N.hiss.connect(f); air.push(f); } });
      out.gain.setTargetAtTime(1.7 * H.g, t, 0.018); drop = at => all.forEach(o => { o.frequency.cancelScheduledValues(at); o.frequency.setTargetAtTime(H.notes[all.indexOf(o)] * H.from, at, 0.07); }); secs = H.up;
    } else {
      // a siren is a wheel with holes in it, spinning in the wind. The fire truck's winds up and runs down. The police car's goes up and down by itself
      const fire = k === 'siren', o = ac.createOscillator(), o2 = ac.createOscillator(), lp = filt('lowpass', 2000, 0.6, out), w = wave(fire ? [1, 0.5, 0.36, 0.2, 0.14, 0.08] : [1, 0.16, 0.3, 0.05, 0.1]); [o, o2].forEach((q, i) => { q.setPeriodicWave(w); q.connect(gain(i ? (fire ? 0.6 : 0.25) : 1, lp)); const p = q.frequency, r = i ? (fire ? 1.2 : 1.006) : 1; if (fire) { p.setValueAtTime(150 * r, t); p.setTargetAtTime(760 * r, t, 0.75); } else { p.setValueAtTime(520 * r, t); let a = t; for (let n = 0; n < 4; n++) { p.exponentialRampToValueAtTime(1150 * r, a += n ? 0.95 : 0.42); p.exponentialRampToValueAtTime(600 * r, a += 1.35); } } q.start(t); own.push(q); });
      out.gain.setTargetAtTime(fire ? 0.14 : 0.125, t, fire ? 0.16 : 0.03); secs = fire ? 1.1 : 0.2; drop = at => [o, o2].forEach((q, i) => { const p = q.frequency; if (p.cancelAndHoldAtTime) p.cancelAndHoldAtTime(at); else p.cancelScheduledValues(at); p.setTargetAtTime((fire ? 130 : 430) * (i ? (fire ? 1.2 : 1.006) : 1), at, fire ? 0.9 : 0.2); });
    }
    out.connect(N.place); out.connect(gain(H ? H.echo * 0.7 : 0.4, N.echo)); const end = at => { at = Math.max(at, ac.currentTime); drop(at); out.gain.cancelScheduledValues(at); out.gain.setTargetAtTime(0, at, secs * 0.45); own[0].onended = () => { out.disconnect(); air.forEach(f => N.hiss.disconnect(f)); }; own.forEach(o => o.stop(at + secs * 3.2)); };
    horn = { t, k, end, late: setTimeout(() => hush(), 6000) };   // it lets go by itself, in case the finger's leaving was never noticed
  }
  function hush(now) { if (!horn) return; const h = horn; horn = null; clearTimeout(h.late); if (ac) h.end(now ? ac.currentTime : Math.max(ac.currentTime, h.t + (h.k === 'siren' ? 0.7 : h.k === 'wail' ? 0.5 : h.k === 'beep' || h.k === 'race' ? 0.13 : 0.3))); }

  return {
    get on() { return on; }, set on(v) { on = v; if (!v) this.quiet(); },
    get awake() { return !!ok(); }, get horn() { return horn && horn.k; }, get engineKind() { return engine && engine.kind; }, get live() { return !!(N && N.live); }, ready: Promise.resolve(), HIT, FLOOR,
    // the browser lets a page make sound only after a touch
    wake() { if (!on) return; if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; try { ac = new A(); build(); } catch (e) { ac = null; return; } const W = ac.audioWorklet; N.wait = !!W; if (W) this.ready = W.addModule('js/engine.js').then(() => { N.live = true; }, () => {}).then(() => { N.wait = false; }); } if (ac.state === 'suspended') { const r = ac.resume(); if (r && r.catch) r.catch(() => {}); } },
    // stop everything that keeps going: nothing is moving any more
    quiet() { hush(); if (!N) return; N.roll(0); N.rub(0); N.hum(0); N.wind(0); if (N.motor) N.motor(0, 100); if (N.blower) N.blower(0, 900); if (engine) engine.set(0, 0, 0); },
    pace(v) { pace = clamp(v, 0.05, 1); },
    here(side, near) { if (!ok()) return; if (N.place.pan) go(N.place.pan, clamp(side, -1), 0.06); go(N.toy.gain, 0.45 + 0.55 * clamp(near), 0.1); },
    open(v) { bare = clamp(v); if (ok()) go(N.hood.frequency, 2300 * Math.pow(4.4, bare), 0.1); }, tunnel(v) { if (ok()) go(N.boxed.gain, 0.5 * clamp(v), 0.08); },
    engine(kind, hz, load, vol = 1) { if (!ok()) return; if (!kind) { if (engine) engine.set(0, 0, 0); return; } if (N.wait) return; if (!engine || engine.kind !== kind) { if (engine) engine.stop(); engine = Engine(kind); } engine.set(hz, load, vol); },
    motor(v, hz) { if (ok() && (v > 0 || N.motor)) motor()(v, hz); }, blower(v, hz) { if (ok() && (v > 0 || N.blower)) blower()(v, hz); },
    roll(v, kind, spin) { if (ok()) N.roll(v, kind, spin); }, rub(v, hz, stick, rough) { if (ok()) N.rub(v, hz, stick, rough); }, hum(v, hz, t) { if (ok()) N.hum(v, hz, t); }, wind(v, hz, sharp) { if (ok()) N.wind(v, hz, sharp); },
    knock(v = 0.45) { hit('block', v, { pitch: 1.25, g: 0.8 }); },   // a tap of wood on wood, for a button
    hit, puff, chuff, blow, hush: () => hush()
  };
})();
