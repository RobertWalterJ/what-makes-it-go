/* The engines. This file is the same in both apps, and runs on the sound card's own clock (an AudioWorklet), so an engine never repeats itself and answers at once to speed and effort.
   It works the way an engine does. Each cylinder burns, then its valve opens and the gas bursts out, a little differently every time. The gas rushes, which hisses. The bursts run down pipes of different lengths, bounce back from the ends, and mix. The iron block knocks. The intake breathes in.
   hz: bursts a second. load: how hard it pulls, 0 to 1. */
const ENGINES = {
  // six lying flat: two rows of three, each with its own short pipe. Smooth, hollow, and a rasp when it pulls
  six: { level: 1, n: 6, banks: [[0, 2, 4], [1, 3, 5]], head: [0.46, 0.55, 0.41, 0.5, 0.6, 0.44], pipe: [1.02, 1.17], uneven: [1, 0.86, 0.97, 0.8, 1.04, 0.9], end: 0.62, dull: 2600, top: 4600, burst: [2.9, 1.15], rush: 0.5, knock: 0.5, breath: 0.95, breathHz: [420, 980], modes: [310, 520, 830, 1260, 1900, 2900], rough: 0.1, pops: 0.2, out: 8.5 },
  // six in a V: each row of three has its own long pipe, so the two sides come in turn and it growls
  vee: { level: 1, n: 6, banks: [[0, 2, 4], [1, 3, 5]], head: [0.62, 0.72, 0.56, 0.66, 0.78, 0.6], pipe: [1.45, 1.86], uneven: [1, 0.66, 0.94, 0.6, 1.05, 0.7], end: 0.66, dull: 2100, top: 4000, burst: [3.8, 1.5], rush: 0.42, knock: 0.6, breath: 0.6, breathHz: [330, 760], modes: [260, 430, 700, 1080, 1650, 2500], rough: 0.13, pops: 0.26, out: 8.5 },
  // four in a row that burn diesel: slow and heavy, and every burn is a knock on the iron
  truck: { level: 1.05, n: 4, banks: [[0, 1, 2, 3]], head: [0.7, 0.84, 0.62, 0.77], pipe: [2.1], uneven: [1, 0.84, 1.06, 0.78], end: 0.6, dull: 1700, top: 3200, burst: [4.6, 2.1], rush: 0.36, knock: 1.5, breath: 0.5, breathHz: [290, 640], modes: [240, 410, 690, 1020, 1480, 2150], rough: 0.14, pops: 0, out: 11 },
  // the locomotive: twelve in a V, one big stack. The two sides stand at 45 degrees, so the bursts come in uneven pairs. That is the chant from the platform
  v12: { level: 0.95, n: 12, banks: [[0, 2, 4, 6, 8, 10], [1, 3, 5, 7, 9, 11]], late: 0.5, head: [0.9, 1.05, 1.2, 0.84, 0.98, 1.12, 0.92, 1.08, 1.24, 0.88, 1.02, 1.16], pipe: [1.9, 2.15], uneven: [1, 0.72, 0.9, 0.62, 1.06, 0.68, 0.8, 0.6, 1.02, 0.72, 0.84, 0.58], end: 0.56, dull: 1400, top: 2800, burst: [6.5, 3.2], rush: 0.62, knock: 0.8, breath: 0.45, breathHz: [240, 560], modes: [150, 260, 440, 720, 1100, 1700], rough: 0.14, pops: 0, out: 13 }
};
class Cylinders {
  constructor(kind, sr, seed = 7) {
    const m = this.m = ENGINES[kind], n = m.n; this.sr = sr; this.seed = seed | 1; this.c = 0; this.hz = 1; this.load = 0; this.wander = 0; this.hop = 0;
    const line = metres => { const d = Math.max(2, Math.round(metres / 500 * sr)); let L = 1; while (L <= d + 2) L *= 2; return { b: new Float32Array(L), k: L - 1, d }; };   // hot gas carries sound at about 500 metres a second
    this.go = m.head.map(line); this.ret = m.head.map(line); this.pgo = m.pipe.map(line); this.pret = m.pipe.map(line); this.i = 0; this.ph = new Float32Array(n); this.a = new Float32Array(n).fill(1); this.b = new Float32Array(n); this.s = new Float32Array(n); this.f = new Float32Array(n); this.was = new Float32Array(n).fill(0.9); this.bank = new Uint8Array(n); m.banks.forEach((q, j) => q.forEach(i => { this.bank[i] = j; }));
    for (let i = 0; i < n; i++) this.ph[i] = (i + (m.late && i % 2 ? -m.late : 0)) / n; this.end = new Float32Array(2); this.hl = new Float32Array(n); this.box = new Float32Array(8); this.modes = m.modes.map((hz, j) => { const w = 2 * Math.PI * hz / sr, r = Math.exp(-1 / (sr * (0.0052 - 0.0005 * j))); return { c: 2 * r * Math.cos(w), r2: -r * r, g: (1 - r) * Math.sin(w) * 6.5, y1: 0, y2: 0 }; });
    for (let i = 0; i < n; i++) { const u = -this.ph[i]; this.was[i] = u - Math.floor(u); }
    this.kn = this.kl = this.k2 = this.il = this.ib = this.dl = this.hp = this.n1 = this.n2 = this.n3 = this.o1 = this.o2 = 0;
  }
  rnd() { let s = this.seed; s ^= s << 13; s ^= s >>> 17; s ^= s << 5; this.seed = s; return s / 2147483648; }
  /* fill out with the next stretch. hz and load glide to their new values inside it, so nothing steps. The exhaust goes in out. The iron, the valves and the breath go in near, if it is given, because they are heard best with the body off */
  run(out, hz, load, near) {
    const m = this.m, n = m.n, sr = this.sr, N = out.length, { ph, a, b, s, f, was, bank, hl } = this, B = m.banks.length, dh = (Math.max(0, hz) - this.hz) / N, dl = (load - this.load) / N, K = 2 / (n / B + 1), lp = k => 1 - Math.exp(-6.2832 * Math.min(k, sr * 0.45) / sr); let c = this.c, H = this.hz, L = this.load;
    this.wander += (this.rnd() * 0.02 - this.wander) * 0.02; const open = 0.015 + 0.195 * Math.min(1, Math.max(0, (hz - 8) / 22)), slow = Math.min(1, Math.max(0, 1 - hz / 60)), T = (m.burst[0] * slow + m.burst[1] * (1 - slow)) * (1.1 - 0.25 * load) / 1000, fall = Math.exp(-1 / (sr * T)), rise = 1 - Math.exp(-1 / (sr * (0.0005 - 0.0002 * load + 0.0006 * slow))), rough = m.rough * (1.7 - load), bend = lp(m.dull * (0.75 + 0.5 * load)), wall = lp(5200), gas = lp((900 + 700 * load) * (1 - 0.45 * slow)), low = lp(90), kf = lp(1700), kd = Math.exp(-1 / (sr * 0.00032)), edge = lp(m.top * (0.66 + 0.34 * load)), low2 = lp(28), rad = 0.00005 * sr, push = (0.3 + 0.7 * load) * (1 + 2.2 * Math.min(1, Math.max(0, 1 - hz / 25))), still = H < 0.4 && hz < 0.4 ? 0 : 1;
    const bw = k => 2 * Math.sin(Math.PI * Math.min(0.2, k / sr)), fi = bw(m.breathHz[0] + (m.breathHz[1] - m.breathHz[0]) * Math.min(1, hz / 200));
    for (let q = 0; q < N; q++) {
      H += dh; L += dl; c += H * (1 + this.wander) / n / sr; if (c >= 1) c -= 1; const i0 = this.i = (this.i + 1) | 0; let burn = 0, suck = 0, sum0 = 0, sum1 = 0; const w = this.rnd(); this.n1 += (w - this.n1) * gas; this.n2 += (this.n1 - this.n2) * gas; this.n3 += (this.n2 - this.n3) * low; const hiss = (this.n2 - this.n3) * 2.9;
      for (let i = 0; i < n; i++) {
        let u = c - ph[i]; if (u < 0) u += 1; const v = was[i]; was[i] = u;
        if (u < v) { const g = (this.rnd() + this.rnd() + this.rnd()) * 0.58; a[i] = m.uneven[i] * Math.max(0.12, 1 + rough * g); this.kn += a[i] * m.knock * (0.55 + 0.45 * L) * still; if (m.pops && L < 0.12 && H > 70 && this.rnd() > 1 - 2 * m.pops) a[i] *= 2.6; }        // it burns
        if (v < open && u >= open && u - v < 0.5) b[i] += a[i] * push * still;                                                                            // the valve opens and it bursts out
        if (u < 0.9 && (v < 0.5 && u >= 0.5 || v < 0.76 && u >= 0.76)) this.kn += (0.16 + 0.1 * this.rnd()) * still;                                         // a valve shuts
        b[i] *= fall; s[i] += (b[i] - s[i]) * rise; let flow = s[i]; if (u > 0.25 && u < 0.5) { const x = (u - 0.25) * 4; flow += 0.16 * a[i] * push * 4 * x * (1 - x) * still; } else if (u > 0.5 && u < 0.76) { const x = (u - 0.5) / 0.26; suck += 4 * x * (1 - x); }
        flow *= 1 + m.rush * (0.7 + 0.4 * L) * 0.6 * hiss; f[i] = flow;
        // down its own pipe to where the pipes meet
        const R = this.ret[i], back = R.b[(i0 - R.d) & R.k]; hl[i] += (back - hl[i]) * wall; const G = this.go[i]; G.b[i0 & G.k] = flow + 0.55 * hl[i]; const at = G.b[(i0 - G.d) & G.k]; if (bank[i]) sum1 += at; else sum0 += at; f[i] = at;
      }
      let tail = 0;
      for (let j = 0; j < B; j++) { const P = this.pret[j], inn = P.b[(i0 - P.d) & P.k], meet = K * ((j ? sum1 : sum0) + inn); const Q = this.pgo[j]; Q.b[i0 & Q.k] = (meet - inn) * 0.97; const x = Q.b[(i0 - Q.d) & Q.k]; this.end[j] += (x - this.end[j]) * bend; P.b[i0 & P.k] = -m.end * this.end[j]; tail += x - 0.5 * m.end * this.end[j]; if (j) sum1 = meet; else sum0 = meet; }
      for (let i = 0; i < n; i++) { const R = this.ret[i]; R.b[i0 & R.k] = (bank[i] ? sum1 : sum0) - f[i]; }
      // the block: the knock of each burn, rung through a few short dull notes, with the rattle that goes with it
      const kn = this.kn; this.kn *= kd; this.kl += (kn * (1 + 1.6 * hiss) - this.kl) * kf; const hit = this.kl - this.k2; this.k2 = this.kl; let iron = 0; for (const d of this.modes) { const y = d.c * d.y1 + d.r2 * d.y2 + d.g * (hit + 0.05 * suck * hiss * H * 0.01); d.y2 = d.y1; d.y1 = y; iron += y; }
      // breathing in
      const br = suck * (0.25 + L) * (0.35 + 1.1 * hiss); this.il += fi * this.ib; this.ib += fi * (br - this.il - 0.85 * this.ib);
      let y = tail * 0.5 + (tail - this.dl) * rad; this.dl = tail; y = y * (1 + 0.9 * L) * m.out; y = y / (1 + 0.42 * Math.abs(y)); const works = iron * 0.8 + this.ib * 0.12 * m.breath * Math.min(1, H / 30); if (near) near[q] = works * m.level; else y += works; this.hp += low2 * (y - this.hp); y -= this.hp; this.o1 += (y - this.o1) * edge; this.o2 += (this.o1 - this.o2) * edge; out[q] = this.o2 * m.level;
    }
    this.c = c; this.hz = Math.max(0, hz); this.load = load; return out;
  }
}
if (typeof registerProcessor !== 'undefined') registerProcessor('toy-engine', class extends AudioWorkletProcessor {
  static get parameterDescriptors() { return ['hz', 'load', 'awake'].map(name => ({ name, defaultValue: 0, automationRate: 'k-rate' })); }
  constructor(o) { super(); this.e = new Cylinders(o.processorOptions.kind, sampleRate, 1 + Math.random() * 1e6 | 0); this.on = true; this.port.onmessage = () => { this.on = false; }; }
  process(_, outs, p) { if (p.awake[0] > 0.5) this.e.run(outs[0][0], p.hz[0], p.load[0], outs[0][1]); return this.on; }
});
if (typeof module !== 'undefined') module.exports = { Cylinders, ENGINES };
