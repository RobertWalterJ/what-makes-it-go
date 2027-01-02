/* Plays the shared sounds of js/sound.js one at a time and listens for ringing. The same file is in both apps.
   A wooden toy knocks and rumbles. If a knock goes on ringing high up, or the floor sings a note, it tinkles, and a room full of that is unpleasant. */
module.exports = async (br, base, ready, RATE, filter, ok) => {
  const p = await br.newPage({ viewport: { width: 390, height: 700 } }), GAP = 0.5, FLOORS = [['floor', 0.12], ['floor', 0.5], ['floor', 1], ['wood', 0.4], ['track', 0.6]];
  await p.addInitScript(RATE => { const O = window.OfflineAudioContext; window.AudioContext = window.webkitAudioContext = function () { return window.__ac = new O(1, 24 * RATE, RATE); }; window.requestAnimationFrame = () => 0; }, RATE); await p.goto(base); await p.waitForFunction(k => window[k], ready);
  const out = await p.evaluate(async ([FLOORS, GAP]) => {
    Sound.on = true; Sound.wake(); await Sound.ready; const ac = window.__ac, on = ac.resume.bind(ac); ac.resume = () => Promise.resolve(); const kinds = Object.keys(Sound.HIT), jobs = kinds.map((k, i) => [0.1 + i * GAP, () => Sound.hit(k, 0.8)]), t0 = 0.1 + kinds.length * GAP; FLOORS.forEach(([k, v], i) => jobs.push([t0 + i * 2.5, () => Sound.roll(v, k)])); Sound.open(1);
    for (const [t, f] of jobs) ac.suspend(t).then(() => { f(); on(); }); const b = await ac.startRendering(), d = b.getChannelData(0), i16 = new Int16Array(d.length); for (let i = 0; i < d.length; i++) i16[i] = Math.max(-1, Math.min(1, d[i])) * 32767; let s = ''; const u = new Uint8Array(i16.buffer); for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return { s: btoa(s), kinds, t0, live: Sound.live };
  }, [FLOORS, GAP]); await p.close(); const raw = Buffer.from(out.s, 'base64'), x = new Float64Array(raw.length / 2); for (let i = 0; i < x.length; i++) x[i] = raw.readInt16LE(i * 2) / 32768;
  ok(out.live, 'the engines run live on the sound card');
  // after a fortieth of a second a knock of wood is over, high up. What is left is the room
  const hi = filter(filter(x, 'high', 900), 'high', 900), sum = (y, a, b) => { let s = 0; for (let i = a * RATE | 0; i < b * RATE; i++) s += y[i] * y[i]; return s; }, left = out.kinds.map((k, i) => [k, 10 * Math.log10(sum(hi, 0.127 + i * GAP, 0.3 + i * GAP) / sum(x, 0.1 + i * GAP, 0.3 + i * GAP) + 1e-9)]), worst = left.slice().sort((a, b) => b[1] - a[1])[0];
  ok(worst[1] < -17, `no knock goes on ringing: the most is ${worst[0]}, ${worst[1].toFixed(1)} dB high up after it lands`);
  // the strength of each narrow band of a rolling sound, against the bands beside it: a rumble is smooth, a note stands out
  const band = (a, f) => { let e = 0; const M = 2048; for (let h = 0; h < 22; h++) { const i0 = (a + h * 0.07) * RATE | 0; for (const q of [0.975, 1, 1.025]) { const w = 2 * Math.PI * f * q / RATE; let c = 0, s = 0; for (let i = 0; i < M; i++) { const g = (0.5 - 0.5 * Math.cos(2 * Math.PI * i / M)) * x[i0 + i]; c += g * Math.cos(w * i); s += g * Math.sin(w * i); } e += c * c + s * s; } } return 10 * Math.log10(e); };
  let most = [-99]; FLOORS.forEach(([k, v], i) => { const fs = [], a = out.t0 + i * 2.5 + 0.7; for (let f = 380; f < 3200; f *= 1.085) fs.push(f); const e = fs.map(f => band(a, f)); for (let j = 4; j < e.length - 4; j++) { const up = e[j] - (e[j - 4] + e[j + 4] + e[j - 3] + e[j + 3]) / 4; if (up > most[0]) most = [up, fs[j], k, v]; } });
  ok(most[0] < 5, `wheels on a floor rumble and do not sing: the strongest note stands ${most[0].toFixed(1)} dB above the sound beside it, at ${most[1].toFixed(0)} Hz on ${most[2]}`);
};
