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
    lever(s, dt) { const v = rate('u', s.u, dt); S.rub(s.stuck ? 0.8 : clamp(abs(v) * 1.1, 0, 0.9), s.stuck ? 380 : 440 + 260 * s.u, s.stuck ? 26 : 40, 1); if (reached('down', s.u < 0.01)) S.hit('body', 0.6, { pitch: 0.8 }); if (reached('up', s.u > 0.98)) S.hit('wheel', 0.7, { pitch: 0.9 }); },
    // rope over a wheel: a soft rub, and a tick for every hand's width
    pulley(s, dt) { const v = abs(rate('r', s.pull, dt)); S.rub(clamp(v / 40) * 0.6, 950, 170, 0.5); if (past('t', s.pull / 9)) S.hit('wheel', 0.45, { pitch: 1.1 }); if (reached('low', s.h < 0.05)) S.hit('body', 0.65, { pitch: 0.85 }); if (reached('top', s.h > 33.9)) S.hit('wheel', 0.4); },
    screw(s, dt) { const v = abs(rate('v', s.a, dt)); S.rub(clamp(v / 12) * 0.3, 1250, 90, 0.6); if (past('t', s.a / TAU * 6)) S.hit('tooth', 0.85, { pitch: 0.78 }); if (reached('end', !!s.end)) S.hit('latch', 0.5); },
    // one tick for every tooth that meets another
    gears(s) { if (past('t', s.a * s.ns[0] / TAU)) S.hit('tooth', 0.9, { pitch: [1.05, 0.82, 0.94][s.pick] }); if (s.ns.length > 2 && past('t2', s.a * s.ns[0] / TAU + 0.5)) S.hit('tooth', 0.6, { pitch: 1.2 }); },
    gearbox(s) { if (past('t', s.ai / TAU * 9)) S.hit('tooth', 0.75, { pitch: 0.95 }); if (s.lock && past('o', s.gz2 || s.ai / TAU * 9 + 0.5)) S.hit('tooth', 0.55, { pitch: s.lock < 0 ? 0.74 : 1.2 }); const miss = s.pick !== 1 && !s.lock && abs(s.wi) > 0.1; S.rub(miss ? 0.3 : 0, 1400, 70, 0.3); if (reached('in', !!s.lock)) S.hit('latch', 0.95); if (reached('out', !s.lock)) S.hit('latch', 0.5, { pitch: 1.15 }); },
    // the plates slip, then bite. The engine is working all the while
    clutch(s) { const slip = abs(s.we - s.wo), rub = s.grip > 0.02 && slip > 0.15; S.engine('six', abs(s.we) / TAU * 40, 0.34 + (rub ? 0.4 * s.grip : 0), clamp(abs(s.we) / 3) * 0.75); S.rub(rub ? clamp(0.18 + slip * 0.09) * clamp(0.4 + s.grip) : 0, 560 + 60 * slip, 80 + 16 * slip, 0.4); if (reached('one', s.grip > 0.5 && slip < 0.15 && abs(s.wo) > 0.3)) S.hit('soft', 0.6); if (reached('apart', s.grip < 0.01)) S.hit('wheel', 0.45, { pitch: 0.8 }); S.hum(clamp(abs(s.wo) / 12) * 0.25, 150 + 34 * abs(s.wo)); },
    brake(s) { const v = abs(s.wv); S.wind(clamp(v / 7) * 0.3, 420 + 110 * v, 0.8); S.rub(s.grip > 0 ? clamp(v / 2.5) * 0.8 * s.grip : 0, 1050 + 60 * v, 150 + 20 * v, 0.25); if (reached('touch', s.grip > 0.05)) S.hit('wheel', 0.5); if (reached('stop', s.grip > 0.3 && v < 0.04)) S.hit('soft', 0.7); if (reached('let', s.grip < 0.01)) S.hit('wheel', 0.3, { pitch: 1.2 }); },
    steering(s, dt) { const v = abs(rate('v', s.turn, dt)); if (past('t', s.turn / TAU * 14)) S.hit('tooth', 0.85, { pitch: 0.8 }); S.rub(clamp(v / 4) * 0.25, 480, 60, 0.6); },
    // the note of the spring goes up as it is squashed and down as it stretches
    spring(s, dt) { const c = s.w - s.yb, v = rate('c', c, dt), up = abs(rate('w', s.w, dt)); S.roll(clamp(abs(s.roll)) * 0.5, 'floor'); S.hum(s.pick > 1 ? 0 : clamp(abs(v) / 120) * (s.pick ? 0.55 : 0.3), 330 + 15 * c, 0.03); S.rub(clamp(s.sq || 0) * 0.4, 560, 17, 1); z.t = (z.t || 0) - dt; if (up > 55 && z.t < 0) { z.t = 0.28; S.hit(s.pick === 3 ? 'body' : 'soft', s.pick === 3 ? 0.85 : 0.5); if (s.pick === 3) S.hit('wheel', 0.5, { wait: 0.05 }); } },
    // air rushes in while the valve is open. It shuts with a tick
    cam(s) { S.wind(clamp(s.h / 9) * 0.5 * clamp(abs(s.hv) / 1.5, 0, 1), 900 + 70 * s.h, 0.8); if (reached('shut', s.h < 0.15)) S.hit('tooth', 0.75, { pitch: 0.9 }); if (reached('open', s.h > 0.8)) S.hit('wheel', 0.25, { pitch: 1.3 }); },
    // two cars rolling: the wood floor first, and the rug under it, which hardly makes a sound. On the board, each block scrapes in its own way
    grip(s) { if (s.pick) { const v = s.slides, w = Math.max(...v), k = v.indexOf(w); S.roll(0); S.rub(clamp(w / 130) * 0.85, [820, 430, 620][k], [90, 50, 120][k], [0.6, 1, 0.3][k]); s.us.forEach((u, i) => { if (reached('b' + i, u < 15.6)) S.hit('block', [0.6, 0.45, 0.5][i], { pitch: [1, 0.85, 0.9][i] }); }); if (past('c', s.th * 24)) S.hit('tooth', 0.4); return; }
      S.rub(0); S.roll(clamp(s.vs[0] / 110), 'wood', s.vs[0] / 44); if (reached('go', s.ph === 1)) S.hit('wheel', 0.7); if (reached('rug', s.ph === 2 && !s.vs[1])) S.hit('soft', 0.4); },
    // a leg sliding, a bridge coming down, a block going over
    blocks(s, dt) { const v = abs(rate('v', s.pick === 0 ? s.d : s.pick === 1 ? s.mx : 0, dt)), down = s.pick === 0 ? s.an : s.pick === 1 ? s.a1 : s.ft; S.rub(s.pick === 1 && s.a1 ? 0 : clamp(v / 30) * 0.5, 520, 48, 0.9); if (past('n', s.bump || 0)) { S.hit('block', 0.95, { pitch: 0.8 }); S.hit('block', 0.5, { wait: 0.09, pitch: 0.9 }); } if (s.pick === 2 && past('c', s.th * 30)) S.hit('tooth', 0.4); if (s.pick === 0) S.roll(s.an && s.cx ? clamp(abs(rate('x', s.cx, dt)) / 90) : 0, 'wood'); if (reached('back', down < 0.01)) S.hit('block', 0.35); },
    // a spoon going into water, and butter dropping in
    warm(s, dt) { const v = Math.max(...s.low.map((q, i) => abs(rate('l' + i, q, dt)))); S.wind(clamp(v / 2) * 0.35, 620, 0.9); s.low.forEach((q, i) => { if (reached('in' + i, q > 0.9)) S.hit(i ? 'wheel' : 'steel', 0.3, { pitch: i ? 0.8 : 1.2 }); }); if (s.drop) S.hit('soft', 0.75, { wait: 0.5, pitch: 1.5 }); },
    // sticks folding over and landing, and the car on top with them
    frame(s) { S.rub(s.pick ? 0 : clamp(abs(s.om) / 3) * 0.35, 380, 40, 0.8); if (reached('flat', s.landed)) { S.hit('block', 0.9, { pitch: 0.8 }); S.hit('body', 0.5, { wait: 0.05 }); S.hit('block', 0.4, { wait: 0.12 }); } if (reached('up', !s.landed && abs(s.th) < 0.01)) S.hit('block', 0.35); if (reached('pull', abs(s.f) > 0.7)) S.hit('tooth', 0.4, { pitch: 0.8 }); },
    // the car rolling over, the plank creaking as it bends, and the blocks of the arch coming down
    bridge(s, dt) { S.roll(clamp(abs(s.v) / 45) * 0.9, 'wood'); S.hum(s.pick ? 0 : clamp(abs(rate('sag', s.sag, dt)) / 60) * 0.3, 150 + 6 * s.sag, 0.05); if (s.fell) for (let i = 0; i < 6; i++) S.hit('block', 0.8 - i * 0.08, { wait: 0.3 + i * 0.045, pitch: 0.85 + 0.09 * (i % 4) }); },
    // the engine runs and pops, the water gurgles as it goes by, the fan blows
    cooling(s, dt) { z.kick = (z.kick || 0) * Math.exp(-dt * 9); if (reached('p', !!s.pop)) { z.kick = 1; S.hit('bang', 0.28 + 0.2 * s.fire, { pitch: 1.1 }); } S.engine('six', 34 + 26 * clamp(s.fire), 0.3 + 0.2 * clamp(s.fire) + 0.35 * z.kick, clamp((s.fire - 0.1) * 2) * (0.36 + 0.32 * z.kick)); S.wind(0.42 * s.fan, 760, 0.7); S.hum(s.fan * 0.22, 410, 0.1); S.rub(clamp(s.flow / 50) * 0.3, 640, 17, 1); if (reached('open', s.pick === 1 && s.open > 0.25)) S.hit('latch', 0.35, { pitch: 1.2 }); },
    // the squeeze gets tighter and higher, then the pop. A diesel's pop is harder, with a knock to it
    diesel(s) { const sq = s.stroke === 3 ? s.k / Math.PI - 3 : 0, on = abs(s.w) > 0.15 ? 1 : 0, only = s.pick; S.hum(on * 0.5 * sq, 170 + (only === 0 ? 300 : 460) * sq * sq, 0.03); S.wind(on * (s.stroke === 2 ? 0.45 : s.stroke === 1 ? 0.5 : 0) * Math.sin(s.k % Math.PI), s.stroke === 2 ? 1300 : 620, 0.9); if (reached('pop', s.stroke === 0) && on) { if (only !== 1) { S.hit('tooth', 0.8, { pitch: 1.9 }); S.hit('bang', 0.8, { wait: 0.03, pitch: 1.1 }); } if (only !== 0) { S.hit('bang', 1, { wait: only === 2 ? 0.15 : 0.04, pitch: 0.82, gap: 0 }); S.hit('wheel', 0.9, { wait: only === 2 ? 0.16 : 0.05, pitch: 1.3 }); } } },
    // the switch, a piece lifted out or put back, a hum from the motor that comes and goes with the electricity, and a tap as each pair of doors shuts
    acdc(s) { const v = clamp(abs(s.amps)); if (reached('in', s.shut)) S.hit('latch', 0.8, { pitch: 1.3 }); if (reached('open', !s.shut)) S.hit('latch', 0.45, { pitch: 1.5 }); s.out.forEach((q, i) => { if (reached('o' + i, q)) S.hit('latch', 0.5, { pitch: 1.1 }); if (reached('b' + i, !q)) S.hit('block', 0.6, { pitch: 1.1 }); }); if (reached('o', !!s.over) || reached('n', !s.over)) S.hit('block', 0.5); S.hum(v * 0.44, s.pick ? 300 + 190 * v : 460, 0.06); if (s.pick && past('t', s.a / Math.PI)) S.hit(s.pick === 2 ? 'wheel' : 'tooth', 0.5 * clamp(0.35 + abs(s.w) / 5), { pitch: s.pick === 2 ? 1.25 : 0.9 }); },
    // led by hand, only the magnet going by and the wheel turning after it. With the coils there is a hum too, rougher when the wheel is stuck, and a tick as each coil takes its turn
    acmotor(s) { const v = abs(s.wr), far = s.pick === 1; S.wind(clamp(v / 3.4) * 0.42, 480 + 130 * v, 0.9); S.hum(far ? s.F * (s.stuck ? 0.5 : 0.34) : 0, s.stuck ? 330 : 330 + 42 * v, s.stuck ? 0.12 : 0.05); if (past('t', s.a / TAU * (far ? 6 : 2))) S.hit('tooth', (far ? 0.3 : 0.45) * clamp(0.3 + abs(s.w) / 4), { pitch: far ? 1.1 : 0.85 }); for (const n of [0, 1, 2, 3]) if (reached('g' + n, s.gone === n)) S.hit(n > (z.n || 0) ? 'latch' : 'block', 0.6, { pitch: 1.1 }); z.n = s.gone; },
    // only the switch makes a sound. Light is silent
    light(s) { if (reached('in', s.shut)) S.hit(s.pick ? 'block' : 'latch', s.pick ? 0.5 : 0.9, { pitch: s.pick ? 1.3 : 1.2 }); if (reached('out', !s.shut)) S.hit(s.pick ? 'wheel' : 'latch', 0.5, { pitch: 1.4 }); },
    // a hum that climbs as it speeds up, and a tick from the brushes at each half turn
    motor(s) { const v = clamp(abs(s.w) / 5.5); if (reached('in', s.on)) S.hit('latch', 0.8, { pitch: 1.3 }); if (reached('out', !s.on)) S.hit('latch', 0.4, { pitch: 1.5 }); S.hum(v * 0.5, 190 + 330 * v, 0.06); if (past('t', s.a / Math.PI - 0.5)) S.hit('tooth', 0.5 * clamp(0.3 + v), { pitch: 1.5 }); },
    // water down the pipe, and the hum of the big magnets going by
    station(s) { const v = clamp(abs(s.w) / 2.6); S.wind(0.6 * s.tap, 700, 0.6); S.rub(s.tap * 0.3, 420, 15, 1); S.hum(v * 0.42, 100 + 80 * v, 0.1); if (past('t', s.a * 4 / Math.PI)) S.hit('tooth', 0.22 * v, { pitch: 0.7 }); },
    generator(s) { const v = clamp(abs(s.w) / 5.2); S.hum(v * 0.42, 170 + 300 * v + (s.pick === 2 ? 60 * clamp(abs(s.vw) / 5) : 0), 0.06); if (past('t', s.a / Math.PI - 0.5)) S.hit('tooth', 0.45 * clamp(0.3 + v), { pitch: 1.4 }); S.wind(s.pick === 1 ? 0.7 * s.tap : 0, 1250, 0.45); if (s.pick === 1 && past('w', s.a / TAU * 12)) S.hit('soft', 0.35 * v, { pitch: 1.7 }); }
  };

  /* ---------- the car and the trains ---------- */
  // which engine each shape has, and how many cylinders pop in one turn of it
  const ENGINE = { car: ['six', 3], race: ['six', 3], police: ['vee', 3], fire: ['truck', 2], tow: ['truck', 2], loader: ['truck', 2] }, LATE = { boxer: TAU, vee: -TAU / 3 };
  // one cylinder, big and slow, so each of the four strokes has a sound of its own: a bang, a breath out, a breath in, and a squeeze that gets tighter
  function strokes(sim, big) {
    const turning = clamp(Math.abs(sim.wE) / 0.8), p = ((sim.th % (2 * TAU)) + 2 * TAU) % (2 * TAU), j = Math.floor(p / Math.PI), f = p / Math.PI % 1, w = Math.sin(Math.PI * f) * turning;
    if (past('j', j) && turning > 0.1) { if (j === 0) S.hit('bang', 1); else S.hit('tooth', 0.4, { pitch: 0.85 }); }
    if (LATE[big] && past('k', (sim.th + LATE[big]) / (2 * TAU)) && turning > 0.1) S.hit('bang', 0.7, { pitch: 1.14 });
    S.wind(j === 0 ? 0.3 * (1 - f) * turning : j === 1 ? 0.6 * w : j === 2 ? 0.55 * w : 0.06 * turning, j === 0 ? 420 : j === 1 ? 950 - 450 * f : 900 + 900 * f, j === 2 ? 0.6 : 0.9); S.hum(j === 3 ? 0.5 * f * turning : 0, 170 + 380 * f * f, 0.03);
  }
  function toy(st, sim, t, big, dt) {
    if (!S.awake) return; begin(st.toy + st.shape + big + (st.stage === 3)); since += dt; const s = st.stage, v = clamp(Math.abs(sim.wW) * t.r / 75), train = st.toy !== 'car'; S.pace(1);
    S.here(s ? 0 : clamp(sim.x / Math.max(60, sim.half), -1) * 0.7, 1); S.open([0, 0.5, 0.85, 1][s]); S.roll(v * [0.62, 0.55, 0.5, 0.3][s], v > 0.004 ? train ? 'track' : 'floor' : 'air', Math.abs(sim.wW) / TAU);
    if (train && s < 3 && past('joint', sim.ph * t.r / 60)) { S.hit('joint', clamp(0.2 + v * 0.5)); S.hit('joint', clamp(0.15 + v * 0.36), { pitch: 0.92, wait: clamp(0.07 / Math.max(0.2, v), 0.06, 0.22) }); }
    const foot = sim.foot > 0.3 && Math.abs(sim.wW) > 0.05 && !train; S.rub(foot ? 0.34 * sim.foot * clamp(Math.abs(sim.wW) * 2) : 0, 900, 150, 0.25);
    if (st.toy === 'car') {
      const [kind, n] = ENGINE[st.shape] || ENGINE.car;
      if (big === 'axle' && s === 3) { S.engine(null); S.wind(0); S.hum(0); if (past('tooth', sim.th / TAU * 9)) S.hit('tooth', 0.85, { pitch: 0.7 }); if (sim.bend && past('side', sim.ph / TAU * 10)) S.hit('tooth', 0.6, { pitch: 1.1 }); }
      else if (s === 3) { S.engine(null); strokes(sim, big); }
      else {
        // the engine itself, running. It works harder when it is made to speed up. With the lid off it also surges each time a piston you can see pops, so eye and ear agree
        const turns = Math.abs(sim.wE), pull = clamp(rate('we', turns, dt) / 9); z.pull = (z.pull || 0) + (pull - (z.pull || 0)) * Math.min(1, dt * 8); z.kick = (z.kick || 0) * Math.exp(-dt * 11);
        if (past('bang', sim.th / TAU * n) && turns > 0.3 && s) { z.kick = 1; S.hit('bang', (0.3 + 0.2 * sim.power) * Math.min(1, 9 / turns), { pitch: (kind === 'truck' ? 0.82 : 1) * (z.bang % 2 ? 1.05 : 0.97) }); }
        S.engine(kind, turns / TAU * n * (kind === 'truck' ? 7 : 10), 0.4 + 0.22 * sim.power + 0.3 * z.pull + 0.3 * z.kick, clamp(turns / 2.5) * (s ? 1.2 + 0.4 * z.kick : 1.6));
      }
      work(st, sim, dt); if (sim.bump != null) for (const a of [46, -46]) if (reached('b' + a, sim.bump < a)) { S.hit('soft', 0.7); S.hit('wheel', 0.4, { wait: 0.06 }); }
    } else if (st.toy === 'diesel') {
      // the engine first. Then the motors, climbing with the wheels
      if (s === 3) { S.engine(null); S.hum(clamp(Math.abs(sim.wE) / 2) * 0.35 * clamp(0.3 + sim.current), 150 + 75 * Math.abs(sim.wE)); S.motor(0.9 * sim.current * clamp(Math.abs(sim.wW) * 3), 150 + 260 * Math.abs(sim.wW)); }
      else { S.engine('v12', Math.abs(sim.wE) / TAU * 12 * [2.9, 2.7, 2.6][s], 0.36 + 0.55 * sim.power, 1.3 * clamp(Math.abs(sim.wE) / 3)); S.motor(clamp(Math.abs(sim.wW) * 1.5) * (0.25 + 0.6 * sim.current), 130 + 200 * Math.abs(sim.wW)); S.blower(clamp(Math.abs(sim.wE) / 8) * 0.6, 800 + 70 * Math.abs(sim.wE)); }
    } else S.wind(sim.power > 0.02 ? (0.05 + 0.2 * clamp(1 - Math.abs(sim.wW) / 1.4)) * sim.power : 0, 2400, 0.6);
  }
  // the bucket is pushed by oil from a pump. The cable comes off its drum a click at a time
  function work(st, sim, dt) { const d = rate('work', sim.work || 0, dt), on = abs(d) > 0.01; if (st.shape === 'loader' && st.stage < 3) { S.hum(on ? 0.55 : 0, 300 + 250 * sim.work + (d > 0 ? 60 : -40)); } else if (st.shape === 'tow' && past('click', (sim.work || 0) * 16)) S.hit('tooth', 0.7, { pitch: 0.8 }); if (reached('set', !on) && (st.shape === 'loader' || st.shape === 'tow')) S.hit('latch', 0.5); }
  return { toy, SMALL, ENGINE, chuff(stage) { S.chuff(stage === 3 ? 1 : 0.8, clamp(since, 0.12, 1.1)); since = 0; }, small(k, s, dt) { if (!S.awake) return; if (begin('small ' + k)) { S.here(0, 1); S.open(1); S.pace(1); } SMALL[k](s, dt); } };
})();
