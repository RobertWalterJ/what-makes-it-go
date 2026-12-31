/* Sounds are made on the spot and tied to something you can see moving. No music. */
const Sound = (() => {
  let ac, roll, rollG, noise, on = true;
  function start() {
    if (ac || !on) return; const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    try { ac = new A(); } catch (e) { return; }
    noise = ac.createBuffer(1, ac.sampleRate * 1.5, ac.sampleRate); const d = noise.getChannelData(0); let b = 0; for (let i = 0; i < d.length; i++) { b = 0.94 * b + 0.06 * (Math.random() * 2 - 1); d[i] = b * 3; }
    roll = ac.createBufferSource(); roll.buffer = noise; roll.loop = true; const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 420; f.Q.value = 0.8;
    rollG = ac.createGain(); rollG.gain.value = 0; roll.connect(f).connect(rollG).connect(ac.destination); roll.start();
  }
  const ok = () => on && ac && ac.state !== 'closed';
  return {
    get on() { return on; }, set on(v) { on = v; if (!v && rollG) rollG.gain.value = 0; }, wake() { start(); if (ac && ac.state === 'suspended') ac.resume().catch(() => {}); },
    roll(v) { if (ok()) rollG.gain.setTargetAtTime(Math.min(0.16, v * 0.16), ac.currentTime, 0.08); },
    putt(v = 1, hz = 92) { if (!ok()) return; const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; o.frequency.setValueAtTime(hz, t); o.frequency.exponentialRampToValueAtTime(hz * 0.5, t + 0.09); g.gain.setValueAtTime(0.13 * v, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.12); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + 0.13); },
    chuff(v = 1) { if (!ok()) return; const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime; s.buffer = noise; f.type = 'bandpass'; f.frequency.setValueAtTime(1500, t); f.frequency.exponentialRampToValueAtTime(500, t + 0.2); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.42 * v, t + 0.02); g.gain.exponentialRampToValueAtTime(0.001, t + 0.26); s.connect(f).connect(g).connect(ac.destination); s.start(t, Math.random()); s.stop(t + 0.28); },
    knock() { if (!ok()) return; const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; o.type = 'triangle'; o.frequency.setValueAtTime(520, t); o.frequency.exponentialRampToValueAtTime(240, t + 0.05); g.gain.setValueAtTime(0.2, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.09); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + 0.1); }
  };
})();
