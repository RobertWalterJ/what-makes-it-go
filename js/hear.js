/* What What makes it go plays, and when. js/sound.js makes the sounds and is the same in both apps; this file listens to the machines.
   Every sound follows a part that can be seen: one bang for each piston that pops, one tick for each tooth that meets. Turn a wheel faster and its sound goes faster; stop it and it is quiet. */
const Hear = (() => {
  const TAU = Math.PI * 2, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), abs = Math.abs, S = Sound;
  let z = {}, key = '', since = 9;
  // true each time a count goes past a whole number: a tooth, a spoke, a turn
  const past = (name, v) => { const n = Math.floor(v), was = z[name]; z[name] = n; return was !== undefined && was !== n; };
  const rate = (name, v, dt) => { const was = z[name]; z[name] = v; return was === undefined || !(dt > 0) ? 0 : (v - was) / dt; };
  const reached = (name, on) => { const was = z[name]; z[name] = on; return on && was === false; };
  function begin(k) { if (k === key) return false; key = k; z = {}; since = 9; S.quiet(); return true; }

  /* ---------- the small machines ---------- */
  const SMALL = {
    // on wheels it rolls. Without them it scrapes
    wheel(s) { const v = abs(s.roll); S.roll(s.pick ? 0 : clamp(v) * 0.85, 'wood', v); S.rub(s.pick ? clamp(v * 5) * 0.8 : 0, 560, 64, 0.9); },
    ramp(s) { S.roll(clamp(abs(s.pv) / 60) * 0.95, 'wood'); if (reached('top', s.p > 0.999)) S.hit('block', 0.4); if (reached('low', s.p < 0.001)) S.hit('body', 0.5); },
    // the beam creaks as it tips, and groans when the push is not enough
    lever(s, dt) { const v = rate('u', s.u, dt); S.rub(s.stuck ? 0.7 : clamp(abs(v) * 0.6, 0, 0.8), s.stuck ? 380 : 440 + 260 * s.u, s.stuck ? 26 : 40, 1); if (reached('down', s.u < 0.01)) S.hit('body', 0.6, { pitch: 0.8 }); if (reached('up', s.u > 0.98)) S.hit('wheel', 0.4, { pitch: 0.8 }); },
    // rope over a wheel: a soft rub, and a tick for every hand's width
    pulley(s, dt) { const v = abs(rate('r', s.pull, dt)); S.rub(clamp(v / 40) * 0.6, 950, 170, 0.5); if (past('t', s.pull / 9)) S.hit('wheel', 0.45, { pitch: 1.1 }); if (reached('low', s.h < 0.05)) S.hit('body', 0.65, { pitch: 0.85 }); if (reached('top', s.h > 33.9)) S.hit('wheel', 0.4); },
    screw(s, dt) { const v = abs(rate('v', s.a, dt)); S.rub(clamp(v / 12) * 0.3, 1250, 90, 0.6); if (past('t', s.a / TAU * 6)) S.hit('tooth', 0.85, { pitch: 0.78 }); if (reached('end', !!s.end)) S.hit('latch', 0.5); },
    // one tick for every tooth that meets another
    gears(s) { if (past('t', s.a * s.ns[0] / TAU)) S.hit('tooth', 0.9, { pitch: [1.05, 0.82, 0.94][s.pick] }); if (s.ns.length > 2 && past('t2', s.a * s.ns[0] / TAU + 0.5)) S.hit('tooth', 0.6, { pitch: 1.2 }); },
    gearbox(s) { if (past('t', s.ai / TAU * 9)) S.hit('tooth', 0.75, { pitch: 0.95 }); if (s.lock && past('o', s.gz2 || s.ai / TAU * 9 + 0.5)) S.hit('tooth', 0.55, { pitch: s.lock < 0 ? 0.74 : 1.2 }); const miss = s.pick !== 1 && !s.lock && abs(s.wi) > 0.1; S.rub(miss ? 0.3 : 0, 1400, 70, 0.3); if (reached('in', !!s.lock)) S.hit('latch', 0.95); if (reached('out', !s.lock)) S.hit('latch', 0.5, { pitch: 1.15 }); },
    // the plates slip, then bite. The engine is working all the while
    clutch(s) { if (past('e', s.ae / Math.PI)) S.hit('bang', clamp(abs(s.we) / 9, 0.1, 0.5)); const slip = abs(s.we - s.wo), rub = s.grip > 0.02 && slip > 0.15; S.rub(rub ? clamp(0.18 + slip * 0.09) * clamp(0.4 + s.grip) : 0, 560 + 60 * slip, 80 + 16 * slip, 0.4); if (reached('one', s.grip > 0.5 && slip < 0.15 && abs(s.wo) > 0.3)) S.hit('soft', 0.6); if (reached('apart', s.grip < 0.01)) S.hit('wheel', 0.45, { pitch: 0.8 }); S.hum(clamp(abs(s.wo) / 12) * 0.25, 150 + 34 * abs(s.wo)); },
    brake(s) { const v = abs(s.wv); S.wind(clamp(v / 7) * 0.3, 420 + 110 * v, 0.8); S.rub(s.grip > 0 ? clamp(v / 2.5) * 0.8 * s.grip : 0, 1050 + 60 * v, 150 + 20 * v, 0.25); if (reached('touch', s.grip > 0.05)) S.hit('wheel', 0.5); if (reached('stop', s.grip > 0.3 && v < 0.04)) S.hit('soft', 0.7); if (reached('let', s.grip < 0.01)) S.hit('wheel', 0.3, { pitch: 1.2 }); },
    steering(s, dt) { const v = abs(rate('v', s.turn, dt)); if (past('t', s.turn / TAU * 14)) S.hit('tooth', 0.85, { pitch: 0.8 }); S.rub(clamp(v / 4) * 0.25, 480, 60, 0.6); },
    // the note of the spring goes up as it is squashed and down as it stretches
    spring(s, dt) { const c = s.w - s.yb, v = rate('c', c, dt), up = abs(rate('w', s.w, dt)); S.roll(clamp(abs(s.roll)) * 0.5, 'floor'); S.hum(s.pick === 2 ? 0 : clamp(abs(v) / 120) * (s.pick ? 0.55 : 0.3), 330 + 15 * c, 0.03); z.t = (z.t || 0) - dt; if (up > 55 && z.t < 0) { z.t = 0.28; S.hit(s.pick === 2 ? 'body' : 'soft', s.pick === 2 ? 0.85 : 0.5); if (s.pick === 2) S.hit('wheel', 0.5, { wait: 0.05 }); } },
    // air rushes in while the valve is open. It shuts with a tick
    cam(s) { S.wind(clamp(s.h / 9) * 0.5 * clamp(abs(s.hv) / 1.5, 0, 1), 900 + 70 * s.h, 0.8); if (reached('shut', s.h < 0.15)) S.hit('tooth', 0.75, { pitch: 0.9 }); if (reached('open', s.h > 0.8)) S.hit('wheel', 0.25, { pitch: 1.3 }); }
  };

  /* ---------- the car and the trains ---------- */
  // which engine each shape has, and how many cylinders pop in one turn of it
  const ENGINE = { car: ['six', 3], race: ['six', 3], police: ['vee', 3], fire: ['truck', 2], tow: ['truck', 2], loader: ['truck', 2] }, LATE = { boxer: TAU, vee: -TAU / 3 };
  // one cylinder, big and slow, so each of the four strokes has a sound of its own: a bang, a breath out, a breath in, and a squeeze that gets tighter
  function strokes(sim, big) {
    const turning = clamp(sim.wE / 0.8), p = ((sim.th % (2 * TAU)) + 2 * TAU) % (2 * TAU), j = Math.floor(p / Math.PI), f = p / Math.PI % 1, w = Math.sin(Math.PI * f) * turning;
    if (past('j', j) && turning > 0.1) { if (j === 0) S.hit('bang', 1); else S.hit('tooth', 0.4, { pitch: 0.85 }); }
    if (LATE[big] && past('k', (sim.th + LATE[big]) / (2 * TAU)) && turning > 0.1) S.hit('bang', 0.7, { pitch: 1.14 });
    S.wind(j === 0 ? 0.3 * (1 - f) * turning : j === 1 ? 0.6 * w : j === 2 ? 0.55 * w : 0.06 * turning, j === 0 ? 420 : j === 1 ? 950 - 450 * f : 900 + 900 * f, j === 2 ? 0.6 : 0.9); S.hum(j === 3 ? 0.5 * f * turning : 0, 170 + 380 * f * f, 0.03);
  }
  function toy(st, sim, t, big, dt) {
    if (!S.awake) return; begin(st.toy + st.shape + big + (st.stage === 3)); since += dt; const s = st.stage, v = clamp(sim.wW * t.r / 75), train = st.toy !== 'car'; S.pace(1);
    S.here(s ? 0 : clamp(sim.x / Math.max(60, sim.half), -1) * 0.7, 1); S.open([0, 0.5, 0.85, 1][s]); S.roll(v * [0.62, 0.55, 0.5, 0.3][s], v > 0.004 ? train ? 'track' : 'floor' : 'air', sim.wW / TAU);
    if (train && s < 3 && past('joint', sim.ph * t.r / 60)) { S.hit('joint', clamp(0.2 + v * 0.5)); S.hit('joint', clamp(0.15 + v * 0.36), { pitch: 0.92, wait: clamp(0.07 / Math.max(0.2, v), 0.06, 0.22) }); }
    const foot = sim.foot > 0.3 && sim.wW > 0.05 && !train; S.rub(foot ? 0.34 * sim.foot * clamp(sim.wW * 2) : 0, 900, 150, 0.25);
    if (st.toy === 'car') {
      const [kind, n] = ENGINE[st.shape] || ENGINE.car;
      if (big === 'axle' && s === 3) { S.engine(null); S.wind(0); S.hum(0); if (past('tooth', sim.th / TAU * 9)) S.hit('tooth', 0.85, { pitch: 0.7 }); if (sim.bend && past('side', sim.ph / TAU * 10)) S.hit('tooth', 0.6, { pitch: 1.1 }); }
      else if (s === 3) { S.engine(null); strokes(sim, big); }
      else if (s) { S.engine(null); if (past('bang', sim.th / TAU * n) && sim.wE > 0.3) S.hit('bang', 0.42 + 0.2 * sim.power, { pitch: (kind === 'truck' ? 0.82 : 1) * (z.bang % 2 ? 1.05 : 0.97) }); }   // with the lid off, one bang for each piston
      else S.engine(kind, sim.wE / TAU * n * (kind === 'truck' ? 5.2 : 6), 0.25 + 0.5 * sim.power, clamp(sim.wE / 4));
      work(st, sim, dt); if (sim.bump != null) for (const a of [46, -46]) if (reached('b' + a, sim.bump < a)) { S.hit('soft', 0.7); S.hit('wheel', 0.4, { wait: 0.06 }); }
    } else if (st.toy === 'diesel') {
      // the engine first. Then the motors, climbing with the wheels
      if (s === 3) { S.engine(null); S.hum(clamp(sim.wE / 2) * 0.35 * clamp(0.3 + sim.current), 150 + 75 * sim.wE); S.motor(0.9 * sim.current * clamp(sim.wW * 3), 150 + 260 * sim.wW); }
      else { S.engine('v12', sim.wE / TAU * 12 * [2.9, 2.7, 2.6][s], 0.2 + 0.6 * sim.power, clamp(sim.wE / 3)); S.motor(clamp(sim.wW * 1.5) * (0.25 + 0.6 * sim.current), 130 + 200 * sim.wW); S.blower(clamp(sim.wE / 8) * 0.6, 800 + 70 * sim.wE); }
    } else S.wind(sim.power > 0.02 ? (0.05 + 0.2 * clamp(1 - sim.wW / 1.4)) * sim.power : 0, 2400, 0.6);
  }
  // the bucket is pushed by oil from a pump. The cable comes off its drum a click at a time
  function work(st, sim, dt) { const d = rate('work', sim.work || 0, dt), on = abs(d) > 0.01; if (st.shape === 'loader' && st.stage < 3) { S.hum(on ? 0.55 : 0, 300 + 250 * sim.work + (d > 0 ? 60 : -40)); } else if (st.shape === 'tow' && past('click', (sim.work || 0) * 16)) S.hit('tooth', 0.7, { pitch: 0.8 }); if (reached('set', !on) && (st.shape === 'loader' || st.shape === 'tow')) S.hit('latch', 0.5); }
  return { toy, SMALL, ENGINE, chuff(stage) { S.chuff(stage === 3 ? 1 : 0.8, clamp(since, 0.12, 1.1)); since = 0; }, small(k, s, dt) { if (!S.awake) return; if (begin('small ' + k)) { S.here(0, 1); S.open(1); S.pace(1); } SMALL[k](s, dt); } };
})();
