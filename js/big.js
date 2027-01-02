/* Layer four: one working piece of each machine, made big and cut in half. */
const Big = (() => {
  const K = Kit, { T, TAU, wood, paint, steel, poly, rect, ring, slab, box, turned, rod, tube, gear, group, at, Beads, mix, clamp, ease } = K;
  const RED = '#d63a2c', YEL = '#f5b51c', PI = Math.PI;
  const M = () => ({ red: paint(RED), redD: paint('#a92a20'), yel: paint(YEL), alu: K.metal('#c3c8cb', 0.5, 0.4), iron: K.metal('#6a7177', 0.5, 0.5), brass: K.metal('#d0a045', 0.32, 0.7), cream: paint('#fbf1dc'), plate: paint('#d7dcdf'), dark: paint('#35424e'), steel: steel(), copper: paint('#c8743a'), blue: paint('#2563b0'), water: new T.MeshStandardMaterial({ color: '#6fc0ea', roughness: 0.2 }),
    air: new T.MeshStandardMaterial({ color: '#58b7ec', emissive: '#184a6a', roughness: 0.6 }), used: new T.MeshStandardMaterial({ color: '#7d8890', roughness: 0.8 }), white: new T.MeshStandardMaterial({ color: '#fff', emissive: '#7f858c', roughness: 0.9 }), spark: new T.MeshBasicMaterial({ color: '#fffbd6' }) });
  const gas = c => new T.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.8, depthWrite: false });

  /* ---------- one gasoline cylinder: in, squeeze, pop, out. th = crank angle, th = 0 is the pop ----------
     Proportions follow a present-day 2.0 litre car engine: stroke 1.09 times the bore, rod 3.4 times the crank radius,
     a peaked roof with one inlet and one exhaust valve in view, two camshafts turning at half engine speed. */
  const LIFT = 4.6, IN = [TAU - 0.3, 3 * PI + 1.0], EX = [PI - 1.0, TAU + 0.3];
  const valveLift = (p, [a, b]) => { const u = (2 * p - a - b) / (b - a); return Math.abs(u) < 1 ? LIFT * (1 - u * u) ** 2 : 0; };
  // the cam is worked out from the lift it has to give, so it really does touch the top of the valve all the way round
  function camShape(Rb, [a, b]) { const d = (b - a) / 2, pts = []; for (let i = 0; i < 180; i++) { const f = i / 180 * TAU - PI, u = 2 * f / d, on = Math.abs(u) < 1, L = on ? LIFT * (1 - u * u) ** 2 : 0, dL = on ? -4 * LIFT * u * (1 - u * u) * 2 / d : 0; pts.push(new T.Vector2(-((Rb + L) * Math.sin(f) + dL * Math.cos(f)), (Rb + L) * Math.cos(f) - dL * Math.sin(f))); } return new T.Shape(pts); }
  // D = -1 draws it for a mirrored frame, so two of them can share one crank turning one way. bare leaves out the crankcase
  function cylinder({ D = 1, bare = false } = {}) {
    const m = M(), g = new T.Group(), r = 22, l = 74, B = 20.2, crownUp = 16, hd = r + l + crownUp + 1.2, bot = 34, q = 0.38, rise = B * Math.tan(q), W = 9.5, sz = 3;
    // block with water round the cylinder, thin iron liner
    for (const s of [-1, 1]) { const x = v => s * v, w = poly([[x(B), bot, 0.5], [x(B), hd - 0.4, 0.3], [x(B + W), hd - 0.4, 0.3], [x(B + W), bot, 2]]); w.holes.push(poly([[x(B + 2.6), bot + 22, 2], [x(B + 2.6), hd - 5, 2], [x(B + W - 2.4), hd - 5, 2], [x(B + W - 2.4), bot + 22, 2]], T.Path)); g.add(slab(w, -14, sz, [m.alu, m.red], 0.5), slab(rect(x(B + (s > 0 ? 2.4 : W - 2.2)), bot + 21.6, x(B + (s > 0 ? W - 2.2 : 2.4)), hd - 4.6, 2), -13, sz - 1.4, m.water, 0.2)); }
    // head: the roof is two slopes, one valve standing square to each
    const top = hd + 27, side = B + W, hs = poly([[-side, hd, 0.3], [-side, top, 3], [side, top, 3], [side, hd, 0.3], [B, hd, 0.3], [0, hd + rise, 2.5], [-B, hd, 0.3]]), seat = s => [s * B * 0.5, hd + rise * 0.5], loc = (s, u, v) => { const c = seat(s); return [c[0] + s * (u * Math.cos(q) + v * Math.sin(q)), c[1] - u * Math.sin(q) + v * Math.cos(q)]; };
    for (const s of [-1, 1]) hs.holes.push(poly([[...loc(s, -6.6, 0.7), 0.3], [...loc(s, -5.4, 10), 6], [s * (side - 1.4), hd + 23, 1], [s * (side - 1.4), hd + 11.6, 1], [...loc(s, 6.2, 5), 3], [...loc(s, 6.6, 0.7), 0.3]], T.Path));
    g.add(slab(hs, -14, sz, [m.alu, m.red], 0.4), slab(rect(-side, bot, side, top, 3), -17, -13, m.plate, 0.6));
    if (!bare) g.add(slab(poly([[-side, bot + 1, 1], [side, bot + 1, 1], [side + 5, -22, 14], [side - 6, -37, 12], [-side + 6, -37, 12], [-side - 5, -22, 14]]), -18, -14, m.redD, 0.6), slab(poly([[-side + 3, -29, 4], [side - 3, -29, 4], [side - 9, -35, 7], [-side + 9, -35, 7]]), -14.4, -13, paint('#6b5a34'), 0.3));    // crankcase, with oil lying in the bottom
    const vol = new T.Mesh(new T.PlaneGeometry(1, 1), gas('#fff')); vol.position.z = -3; g.add(vol); const roofGas = new T.Mesh(new T.ShapeGeometry(poly([[-B, hd, 0.1], [0, hd + rise, 2.5], [B, hd, 0.1]])), vol.material); roofGas.position.z = -3; g.add(roofGas);
    const piston = group(slab(poly([[-B + 0.4, -9, 1.5], [-B + 0.4, 16, 1.2], [B - 0.4, 16, 1.2], [B - 0.4, -9, 1.5], [B - 6, -9, 1], [B - 8, 3, 3], [-B + 8, 3, 3], [-B + 6, -9, 1]]), -12, 5, m.cream, 0.6)); for (const y of [12.6, 9.2, 5.8]) piston.add(at(slab(rect(-B + 0.1, -0.75, B - 0.1, 0.75, 0.2), -12, 5.2, m.dark, 0.1), 0, y, 0)); piston.add(slab(ring(6.4), -9, 5.6, m.cream, 0.5), at(rod(3.5, 17, m.steel, 'z', 0.5, 24), 0, 0, 0)); g.add(piston);
    const crank = new T.Group(); crank.add(slab(poly([[-8.5, r + 7.5, 8], [8.5, r + 7.5, 8], [11, 0, 4], [20, -8, 5], [15.5, -25, 11], [-15.5, -25, 11], [-20, -8, 5], [-11, 0, 4]]), -4, 4, m.yel, 1), rod(6.6, 24, m.steel, 'z', 0.8, 28), at(rod(5.6, 22, m.steel, 'z', 0.8, 28), 0, r, 4)); crank.position.z = -5; g.add(crank);
    const con = K.conrod(l, 9.6, 6.4, 6, m.yel); con.position.z = 8.4; g.add(con); con.add(slab(rect(12, -1.5, l - 9, 1.5, 1.4), 2.4, 3.4, paint('#d99a10'), 0.2), at(rod(3.5, 9, m.steel, 'z', 0.4, 20), l, 0, 0), at(rod(5.6, 9, m.steel, 'z', 0.4, 20), 0, 0, 0), at(rod(1.2, 8, m.steel, 'z', 0.3, 12), 0, 8, 0), at(rod(1.2, 8, m.steel, 'z', 0.3, 12), 0, -8, 0));
    // valves, springs, buckets and cams, each set standing square to its slope
    const stem = 34, Rb = 10, spr = K.spring(3.7, 0.65, 6, m.steel), valve = (s, mat) => { const v = at(new T.Group(), ...seat(s), 0), mv = new T.Group(); v.rotation.z = -s * q; mv.add(turned([[0, 0], [6.4, 0], [6.4, 0.9], [2, 4.4], [1.25, 7], [1.25, stem], [0, stem]], mat, 'y', 32), at(turned([[0, 0], [4.7, 0], [4.7, 0.6], [5.4, 0.6], [5.4, 4.4], [0, 4.4]], m.steel, 'y', 32), 0, stem - 4.4, 0)); const h0 = 22.4, sp = spr.make(stem - 4.4 - h0); sp.position.y = h0; v.add(mv, sp, at(rod(4.8, 1.2, m.dark, 'y', 0.2, 24), 0, h0 - 0.4, 0)); g.add(v); return { v, mv, sp, len: stem - 4.4 - h0 }; };
    const vi = valve(-1, m.blue), ve = valve(1, m.used), mkCam = (s, w) => { const c = at(new T.Group(), ...loc(s, 0, stem + Rb), 0); c.add(slab(camShape(Rb, w), -4, 4, m.yel, 0.4, 2), rod(3.4, 14, m.steel, 'z', 0.4, 24), at(rod(1.1, 1, m.dark, 'z', 0.2, 12), 0, 6.4, 3.9)); g.add(c); return c; }, camI = mkCam(-1, IN), camE = mkCam(1, EX);
    for (const s of [-1, 1]) g.add(slab(poly([[s * (side - 1), top - 3, 1], [...loc(s, 13, stem + 3), 3], [...loc(s, 13, stem + Rb + 2), 4], [...loc(s, 4, stem + Rb + 2), 3], [...loc(s, 4, stem + Rb - 5), 2], [...loc(s, 8, stem - 5), 2], [...loc(s, 8, 20), 1]]), -15, -8, m.red, 0.6));
    g.add(at(rod(2.5, 17, m.cream, 'y', 0.5, 20), 0, hd + 32, 0), at(rod(3.4, 4, m.steel, 'y', 0.4, 6), 0, hd + 23, 0), at(rod(1.9, 14, m.steel, 'y', 0.2, 16), 0, hd + rise + 6.6, 0), at(rod(0.5, 3, m.steel, 'y', 0.1, 8), 0, hd + rise - 1.4, 0), at(rod(1.6, 5, m.dark, 'y', 0.6, 16), 0, hd + 42.4, 0));   // spark plug
    const star = new T.Mesh(new T.ShapeGeometry((() => { const s = new T.Shape(); for (let i = 0; i < 20; i++) { const k = i % 2 ? 4.4 : 11.5, a = i / 20 * TAU; i ? s.lineTo(k * Math.cos(a), k * Math.sin(a)) : s.moveTo(k, 0); } return s; })()), new T.MeshBasicMaterial({ color: '#fff6b0', transparent: true })); star.position.set(0, hd + rise - 5, 15); g.add(star);
    const cv = p => new T.CatmullRomCurve3(p.map(k => new T.Vector3(...k))), path = s => [[s * (side + 20), hd + 19, 3], [s * side, hd + 17.4, 3], [...loc(s, 0, 10), 3], [...loc(s, s < 0 ? 5 : 5, -3), 3], [s * 9, hd - 20, 3]], bi = new Beads(cv(path(-1)), 9, 2.3, m.air), be = new Beads(cv(path(1).reverse()), 9, 2.3, m.used); g.add(bi.mesh, be.mesh);
    const cols = [new T.Color('#ff8b2b'), new T.Color('#b9b4ac'), new T.Color('#bfe4f7'), new T.Color('#4a9fe0')];
    return { g, w: 112, h: 208, cx: 0, cy: 65, anchors: { a: [-50, hd + 32], b: [47, 66], c: [46, 2], d: [50, hd + 32] }, geo: { r, l, B, hd, rise, crownUp, Rb, stem },
      update(s) {
        const th = s.th, p = ((th % (2 * TAU)) + 2 * TAU) % (2 * TAU), k = Math.floor(p / PI), y = K.slider(th, r, l), f = (p % PI) / PI;
        piston.position.y = y; crank.rotation.z = -D * th; K.aim(con, D * r * Math.sin(th), r * Math.cos(th), 0, y);
        const t0 = y + crownUp, h = Math.max(0.3, hd - t0); vol.scale.set(2 * B, h, 1); vol.position.y = t0 + h / 2; this.gap = hd - t0;
        const c = vol.material.color; if (k === 0) c.copy(cols[0]).lerp(cols[1], f * 0.8); else if (k === 1) c.copy(cols[1]); else if (k === 2) c.copy(cols[2]); else c.copy(cols[2]).lerp(cols[3], f);
        const li = valveLift(p, IN), le = valveLift(p, EX); [[vi, li], [ve, le]].forEach(([v, L]) => { v.mv.position.y = -L; v.sp.scale.y = (v.len - L) / v.len; });
        camI.rotation.z = q + PI - D * (p - (IN[0] + IN[1]) / 2) / 2; camE.rotation.z = -q + PI - D * (p - (EX[0] + EX[1]) / 2) / 2;
        star.visible = p < 0.5 || p > 2 * TAU - 0.35; star.material.opacity = p < 0.5 ? 1 - p / 0.5 : 1; star.scale.setScalar(p < 0.5 ? 1 + p : 0.6);
        bi.set(f * 0.8, k === 2 ? Math.sin(PI * clamp(f, 0.04, 0.96)) ** 0.5 : 0); be.set(f * 0.8, k === 1 ? Math.sin(PI * clamp(f, 0.04, 0.96)) ** 0.5 : 0);
        this.step = k; this.lift = [li, le]; this.cam = [camI.rotation.z - q, camE.rotation.z + q];
      } };
  }

  /* ---------- two cylinders leaning apart in a V over one crank: a pair out of a V6 ----------
     The same cylinder twice, 30 degrees each way. Air comes in between them and leaves on the outside. Their crank pins are 60 degrees apart, so the second pops exactly a third of a turn after the first,
     and with three pairs like this the six pops come evenly. The right one stands a little further back: on a real crank the two rods sit side by side */
  function vee() {
    const m = M(), g = new T.Group(), lean = PI / 6, Lb = cylinder({ D: -1, bare: true }), Rt = cylinder({ bare: true }), LG = new T.Group(), back = -21, late = TAU / 3; Lb.g.scale.x = -1; LG.add(Lb.g); LG.rotation.z = lean; Rt.g.rotation.z = -lean; Rt.g.position.z = back; g.add(LG, Rt.g);
    const cc = new T.Group(); cc.add(slab(poly([[-50, 22, 4], [-30, 44, 8], [30, 44, 8], [50, 22, 4], [44, -24, 16], [26, -40, 12], [-26, -40, 12], [-44, -24, 16]]), back - 19, back - 15, m.redD, 0.6), slab(poly([[-38, -31, 4], [38, -31, 4], [30, -38, 7], [-30, -38, 7]]), back - 15, -13, paint('#6b5a34'), 0.3), at(rod(5.6, 24, m.steel, 'z', 0.8, 28), 0, 0, back + 4)); g.add(K.bake(cc));
    return { g, w: 252, h: 222, cx: 0, cy: 62, anchors: { a: [0, 132], b: [-43, 74], c: [0, -4], d: [-112, 70] }, geo: { ...Lb.geo, lean, late }, sides: [Lb, Rt],
      pins: th => [lean * -1 + th, lean + th - late],
      update(s) { Lb.update({ ...s, th: s.th }); Rt.update({ ...s, th: s.th - late }); this.gap = Lb.gap; this.step = Lb.step; this.lift = Lb.lift; } };
  }
  /* ---------- two cylinders lying flat and facing each other on one crank: a pair out of a flat six ----------
     Proportions of the air-cooled Porsche 911 Carrera 3.2: stroke 0.783 of the bore, rod 3.41 times the crank radius, one camshaft a side working both valves through rockers.
     The two pistons always move out together and in together. They take turns to pop, one full turn apart. */
  function boxer() {
    const m = M(), g = new T.Group(), B = 21, r = 16.45, l = 56.1, up = 15, hd = r + l + up + 1.2, q = 0.25, rise = B * Math.tan(q), bot = 28.5, W = 9.4, stem = 34, Rb = 7, rho = 2.4, LF = 4, arm = 9, k = LF / LIFT;
    const lift = (p, w) => k * valveLift(p, w), loc = (s, u, v) => [s * (B * 0.5 + u * Math.cos(q) + v * Math.sin(q)), hd + rise * 0.5 - u * Math.sin(q) + v * Math.cos(q)];
    const C = [0, hd + 32.8], rock = s => { const P = loc(s, -arm, stem + 2), t = loc(s, 0, stem + 2), f0 = [s * 2, C[1] + Math.sqrt((Rb + rho) ** 2 - 4)]; return { P, t: [t[0] - P[0], t[1] - P[1]], f: [f0[0] - P[0], f0[1] - P[1]], phi: L => -s * Math.asin(L / arm) }; }, R2 = [rock(-1), rock(1)], turn = (v, a) => [v[0] * Math.cos(a) - v[1] * Math.sin(a), v[0] * Math.sin(a) + v[1] * Math.cos(a)];
    const pad = (i, L) => { const o = R2[i], v = turn(o.f, o.phi(L)); return [o.P[0] + v[0] - C[0], o.P[1] + v[1] - C[1]]; };                // middle of the round pad that rides on the cam
    // each lobe is worked out from the lift it has to give, by rolling the pad round the turning cam
    const lobe = (i, w, D) => { const N = 240, pit = Array.from({ length: N }, (_, j) => { const p = j / N * 2 * TAU; return turn(pad(i, lift(p, w)), D * p / 2); }), sh = new T.Shape(); pit.forEach((c, j) => { const a = pit[(j + N - 1) % N], b = pit[(j + 1) % N], dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy), e = D, x = c[0] - e * dy / n * rho, y = c[1] + e * dx / n * rho; j ? sh.lineTo(x, y) : sh.moveTo(x, y); }); sh.closePath(); return sh; };
    const spr = K.spring(3.5, 0.6, 6, m.steel), cols = [new T.Color('#ff8b2b'), new T.Color('#b9b4ac'), new T.Color('#bfe4f7'), new T.Color('#4a9fe0')];
    // D = -1 for the mirrored left-hand side, so that both share one crank turning one way
    const barrel = D => {
      const G = new T.Group(), st = new T.Group(), fins = (s, y0, y1, xi, xo, pit) => { const p = [[s * xi, y0, 0.1]]; for (let y = y0; y < y1 - 1; y += pit) p.push([s * xo, y, 0.4], [s * xo, y + 1.7, 0.4], [s * (xi + 2.6), y + 1.7, 0.3], [s * (xi + 2.6), Math.min(y1, y + pit), 0.3]); p.push([s * xi, y1, 0.1]); return slab(poly(p), -14, 3, [m.alu, m.alu], 0.15); }, cap = hd + 50;
      for (const s of [-1, 1]) { st.add(fins(s, bot + 2, hd - 1.2, B + 1.4, B + W + 2, 4.1), slab(rect(s > 0 ? B : -B - 1.8, bot - 8, s > 0 ? B + 1.8 : -B, hd, 0.2), -14, 3.2, m.steel, 0.1)); }
      // head: port on each side, fins between, thick roof over the fire
      const hs = [[-B - 6, hd - 0.8, 0.3], [-B - 6, hd + 27, 1], [B + 6, hd + 27, 1], [B + 6, hd - 0.8, 0.3], [B, hd - 0.8, 0.2], [0, hd + rise, 2], [-B, hd - 0.8, 0.2]], hp = poly(hs); for (const s of [-1, 1]) hp.holes.push(poly([[...loc(s, -6.4, 0.7), 0.3], [...loc(s, -5, 9), 5], [s * (B + 4.6), hd + 21.4, 1], [s * (B + 4.6), hd + 11.4, 1], [...loc(s, 6, 4.6), 3], [...loc(s, 6.4, 0.7), 0.3]], T.Path)); st.add(slab(hp, -14, 3, [m.alu, m.alu], 0.3)); for (const s of [-1, 1]) for (const y of [hd + 1, hd + 5, hd + 23.6]) st.add(slab(rect(s > 0 ? B + 5 : -B - W - 2, y, s > 0 ? B + W + 2 : -B - 5, y + 1.7, 0.4), -14, 2.8, m.alu, 0.15));
      st.add(slab(rect(-B - 6, bot - 6, B + 6, cap, 2), -17, -13, m.plate, 0.4)); const cv = poly([[-B - 6, hd + 26, 0.5], [-B - 6, cap - 4, 5], [-B + 2, cap + 3, 5], [B - 2, cap + 3, 5], [B + 6, cap - 4, 5], [B + 6, hd + 26, 0.5]]); cv.holes.push(poly([[-B - 3.6, hd + 27.4, 0.5], [-B - 3.6, cap - 5, 4], [-B + 3, cap + 0.6, 4], [B - 3, cap + 0.6, 4], [B + 3.6, cap - 5, 4], [B + 3.6, hd + 27.4, 0.5]], T.Path)); st.add(slab(cv, -14, 3, [m.red, m.red], 0.4));
      st.add(at(rod(2.4, 9, m.cream, 'y', 0.4, 18), 0, hd + rise + 11, 1), at(rod(3.2, 3, m.steel, 'y', 0.3, 6), 0, hd + rise + 5.4, 1), at(rod(0.6, 4, m.steel, 'y', 0.1, 8), 0, hd + rise - 0.6, 1)); G.add(K.bake(st));
      const vol = new T.Mesh(new T.PlaneGeometry(1, 1), gas('#fff')), roof = new T.Mesh(new T.ShapeGeometry(poly([[-B, hd, 0.1], [0, hd + rise, 2], [B, hd, 0.1]])), vol.material); vol.position.z = roof.position.z = -3; G.add(vol, roof);
      const ps = group(slab(poly([[-B + 0.3, -8, 1.5], [-B + 0.3, up, 1.2], [B - 0.3, up, 1.2], [B - 0.3, -8, 1.5], [B - 6, -8, 1], [B - 8, 3, 3], [-B + 8, 3, 3], [-B + 6, -8, 1]]), -12, 4.4, m.cream, 0.5), slab(ring(6.2), -9, 5, m.cream, 0.4)); for (const y of [11.8, 8.6, 5.4]) ps.add(at(slab(rect(-B + 0.1, -0.7, B - 0.1, 0.7, 0.2), -12, 4.6, m.dark, 0.1), 0, y, 0)); const piston = K.bake(ps); G.add(piston);
      const con = K.conrod(l, 9.4, 6.2, 4.6, m.yel); con.position.z = 8.4; con.add(slab(rect(12, -1.5, l - 9, 1.5, 1.4), 1.6, 2.7, paint('#d99a10'), 0.2), at(rod(3.4, 7, m.steel, 'z', 0.4, 20), l, 0, 0), at(rod(5.2, 5.4, m.steel, 'z', 0.4, 22), 0, 0, 0)); G.add(con);
      const valve = (i, mat) => { const s = i ? 1 : -1, v = at(new T.Group(), ...loc(s, 0, 0), 0), mv = new T.Group(); v.rotation.z = -s * q; mv.add(turned([[0, 0], [6.2, 0], [6.2, 0.9], [2, 4.2], [1.2, 7], [1.2, stem], [0, stem]], mat, 'y', 32), at(rod(4.4, 1.2, m.steel, 'y', 0.2, 24), 0, stem - 4, 0)); const h0 = 24.6, sp = spr.make(stem - 4.6 - h0); sp.position.y = h0; v.add(mv, sp); G.add(v); return { mv, sp, len: stem - 4.6 - h0 }; }, vs = [valve(0, m.blue), valve(1, m.used)];
      const cam = at(new T.Group(), ...C, 0); cam.add(slab(lobe(0, IN, D), 0.4, 5, m.yel, 0.2, 2), slab(lobe(1, EX, D), -5.4, -0.8, m.yel, 0.2, 2), rod(3, 18, m.steel, 'z', 0.4, 24), at(rod(0.9, 0.6, m.dark, 'z', 0.1, 10), 0, 4.6, 5)); G.add(cam);
      const rk = R2.map((o, i) => { const h = at(new T.Group(), ...o.P, i ? -3.1 : 2.7), z = 4, a = K.conrod(Math.hypot(...o.f), 2.7, rho, z, m.steel), b = K.conrod(Math.hypot(...o.t), 2.7, 2, z, m.steel); a.rotation.z = Math.atan2(o.f[1], o.f[0]); b.rotation.z = Math.atan2(o.t[1], o.t[0]); h.add(a, b, rod(1.4, 7, m.dark, 'z', 0.2, 16)); G.add(h); return h; });
      const star = new T.Mesh(new T.ShapeGeometry((() => { const z = new T.Shape(); for (let i = 0; i < 20; i++) { const e = i % 2 ? 4.4 : 11.5, a = i / 20 * TAU; i ? z.lineTo(e * Math.cos(a), e * Math.sin(a)) : z.moveTo(e, 0); } return z; })()), new T.MeshBasicMaterial({ color: '#fff6b0', transparent: true, side: 2 })); star.position.set(0, hd + rise - 5, 13); G.add(star);
      const path = s => new T.CatmullRomCurve3([[s * (B + 24), hd + 17, 3], [s * (B + 6), hd + 16.4, 3], [...loc(s, 0, 9), 3], [...loc(s, 5, -3), 3], [s * 9, hd - 18, 3]].map(v => new T.Vector3(...v))), bi = new Beads(path(-1), 9, 2.2, m.air), be = new Beads((() => { const c = path(1); c.points.reverse(); return c; })(), 9, 2.2, m.used); G.add(bi.mesh, be.mesh);
      return { G, vol, geo: null, set(th) {
        const p = ((th % (2 * TAU)) + 2 * TAU) % (2 * TAU), j = Math.floor(p / PI), y = K.slider(th, r, l), f = (p % PI) / PI; piston.position.y = y; K.aim(con, D * r * Math.sin(th), r * Math.cos(th), 0, y); const t0 = y + up, h = Math.max(0.3, hd - t0); vol.scale.set(2 * B, h, 1); vol.position.y = t0 + h / 2; this.gap = hd - t0; this.step = j;
        const c = vol.material.color; if (j === 0) c.copy(cols[0]).lerp(cols[1], f * 0.8); else if (j === 1) c.copy(cols[1]); else if (j === 2) c.copy(cols[2]); else c.copy(cols[2]).lerp(cols[3], f);
        this.lift = [lift(p, IN), lift(p, EX)]; this.lift.forEach((L, i) => { vs[i].mv.position.y = -L; vs[i].sp.scale.y = (vs[i].len - L) / vs[i].len; rk[i].rotation.z = R2[i].phi(L); }); cam.rotation.z = -D * p / 2; this.camA = cam.rotation.z;
        star.visible = p < 0.5 || p > 2 * TAU - 0.35; star.material.opacity = p < 0.5 ? 1 - p / 0.5 : 1; star.scale.setScalar(p < 0.5 ? 1 + p : 0.6); const w = Math.sin(PI * clamp(f, 0.04, 0.96)) ** 0.5; bi.set(f * 0.8, j === 2 ? w : 0); be.set(f * 0.8, j === 1 ? w : 0);
      } };
    };
    const Lb = barrel(-1), Rt = barrel(1), LG = new T.Group(); Lb.G.scale.x = -1; LG.add(Lb.G); LG.rotation.z = PI / 2; Rt.G.rotation.z = -PI / 2; Rt.G.position.z = -8.4; g.add(LG, Rt.G);
    // one crank for both: the two pins sit exactly opposite each other
    const crank = new T.Group(), web = z => slab(poly([[-r - 8.6, -6.6, 6.4], [-r - 8.6, 6.6, 6.4], [0, 12, 8], [r + 8.6, 6.6, 6.4], [r + 8.6, -6.6, 6.4], [0, -12, 8]]), z - 1, z + 1, m.yel, 0.4); crank.add(web(4.2), web(-5.4), at(rod(6.4, 12, m.steel, 'z', 0.6, 28), 0, 0, -11), at(rod(3, 1, m.steel, 'z', 0.2, 20), 0, 0, 5.4)); g.add(crank);
    const cc = new T.Group(); for (const s of [-1, 1]) cc.add(slab(poly([[-bot - 1, s * (B + 1.8), 0.4], [-bot - 1, s * (B + 9), 1], [-14, s * (B + 13), 6], [14, s * (B + 13), 6], [bot + 1, s * (B + 9), 1], [bot + 1, s * (B + 1.8), 0.4], [12, s * (B + 7.4), 4], [-12, s * (B + 7.4), 4]]), -20, 3, [m.red, m.red], 0.5)); cc.add(slab(rect(-bot - 2, -B - 6, bot + 2, B + 6, 2), -24, -20, m.redD, 0.4), at(rod(10, 2, m.iron, 'z', 0.4, 32), 0, 0, -19)); g.add(K.bake(cc));
    const ex = hd + 53;
    return { g, w: 2 * ex + 8, h: 104, cx: 0, cy: 0, anchors: { a: [-hd - 17, B + 25], b: [-62, 0], c: [0, -B - 21], d: [-hd - 17, -B - 25] }, geo: { r, l, B, hd, rise, Rb, rho }, sides: [Lb, Rt], pad, lobePts: (i, D) => lobe(i, i ? EX : IN, D).getPoints(1), C,
      update(s) { Lb.set(s.th); Rt.set(s.th + TAU); crank.rotation.z = -s.th; this.gap = Lb.gap; this.step = Lb.step; this.lift = Lb.lift; } };
  }

  /* ---------- the back axle from above: how one shaft turns two wheels, even round a bend. ph = average wheel turn ---------- */
  function axle() {
    const m = M(), g = new T.Group(), FD = [15, 43], mr = 1.36, dp = Math.atan(FD[0] / FD[1]), Rr = mr * FD[1] / 2, NS = [16, 12], ms = 1.06, dS = Math.atan(NS[0] / NS[1]), WX = 92, wr = 33;
    const pinA = new T.Group(), pin = K.bevelGear(FD[0], mr, dp, 11, m.yel); pinA.rotation.x = -PI / 2; pinA.rotation.order = 'YXZ'; pin.add(at(rod(4.6, 42, m.str = new T.MeshStandardMaterial({ color: YEL, map: K.stripes('#ffffff', '#b07a3c', 3), roughness: 0.4 }), 'z', 0.6, 24), 0, 0, -Rr - 22)); g.add(pinA);
    { const h = new T.Group(); h.rotation.x = PI / 2; h.add(pin); pinA.rotation.x = 0; pinA.add(h); }                                    // the pinion lies toward +y, pointing at the middle
    const carrier = new T.Group(), rg = K.bevelGear(FD[1], mr, PI / 2 - dp, 10, m.yel, { hole: 12, back: 3.4 }), rh = new T.Group(); rh.rotation.y = PI / 2; rg.rotation.z = PI / 2; rh.add(rg); carrier.add(rh, at(rod(13, 7, m.yel, 'x', 1, 36), -17, 0, 0));
    for (const s of [-1, 1]) carrier.add(at(box(34, 4.4, 9, m.yel, 1.6), 1, s * 17.4, 0)); carrier.add(at(box(5, 39, 9, m.yel, 1.6), 17.6, 0, 0), rod(1.9, 38, m.steel, 'y', 0.3, 18)); g.add(carrier);
    const spid = [1, -1].map(s => { const h = new T.Group(); h.rotation.x = s * PI / 2; const k = K.bevelGear(NS[1], ms, PI / 2 - dS, 5, m.red, { hole: 1.9 }); h.add(k); carrier.add(h); return k; });
    const sides = [-1, 1].map(s => { const S = new T.Group(), h = new T.Group(), k = K.bevelGear(NS[0], ms, dS, 5, m.steel); h.rotation.y = s < 0 ? PI / 2 : -PI / 2; h.add(k); S.add(h, at(rod(4, WX - 16, m.steel, 'x', 0.5, 24), s * (WX + 14) / 2, 0, 0));
      const tyre = at(turned([[0, -11], [wr - 5, -11], [wr - 1, -9.4], [wr, -6], [wr, 6], [wr - 1, 9.4], [wr - 5, 11], [0, 11]], paint('#26292c', { roughness: 0.75 }), 'x', 64), s * (WX + 11), 0, 0), hub = at(rod(wr * 0.78, 1.4, paint('#fbfaf6'), 'x', 0.4, 48), s * WX - s * 0.6, 0, 0); S.add(tyre, hub);
      for (let i = 0; i < 9; i++) { const a = i * TAU / 9, b = at(box(12, 3.4, 1.4, i ? paint('#7a838a') : paint('#ffffff'), 1, 0.3), s * (WX + 11), (wr + 0.1) * Math.sin(a), (wr + 0.1) * Math.cos(a)); b.rotation.x = -a; S.add(b); }
      g.add(S); return { S, k }; });
    // axle casing, cut away: two tubes and a back plate
    for (const s of [-1, 1]) g.add(at(slab(rect(-22, -8.4, 22, 8.4, 2), -10, -6, m.redD, 0.6), s * 56, 0, 0)); const cs = slab(poly([[-36, -9, 6], [-34, -37, 20], [34, -37, 20], [36, -9, 6], [36, 9, 6], [30, 34, 14], [11, 44, 4], [11, 62, 2], [-11, 62, 2], [-11, 44, 4], [-30, 34, 14], [-36, 9, 6]]), -40, -36, m.redD, 0.8); g.add(cs);
    // two lengths of road under the wheels, so a slow wheel and a quick wheel can be told apart
    let dd = 0, bend = 0; const dash = [-1, 1].map(s => { const d = at(new T.Group(), s * (WX + 11), 0, -wr - 1); d.add(slab(rect(-15, -48, 15, 62, 3), -3, -2, paint('#8794a0'), 0.3)); const st = []; for (let i = 0; i < 5; i++) { const b = at(box(3, 11, 0.8, paint('#ffffff'), 1, 0.2), s * 0, 0, -1.4); d.add(b); st.push(b); } g.add(d); return st; }); const MIX = 0.5;
    return { g, w: 236, h: 120, cx: 0, cy: 12, anchors: { a: [44, 54], b: [-54, 26], c: [44, -27], d: [WX + 8, 47] }, teeth: { FD, NS }, delta: 0, parts: { pin, rg, carrier, spid, sides },
      update(s) {
        const dph = this.last == null ? 0 : s.ph - this.last; this.last = s.ph; bend = mix(bend, s.bend || 0, 1 - Math.exp(-4 * (s.dt || 0))); dd += dph * MIX * bend; this.delta = dd; this.bend = bend;
        pin.rotation.z = s.ph * FD[1] / FD[0]; carrier.rotation.x = -s.ph; sides[0].S.rotation.x = -(s.ph + dd); sides[1].S.rotation.x = -(s.ph - dd); spid.forEach(k => { k.rotation.z = dd * NS[0] / NS[1]; }); sides.forEach((q, i) => { q.k.rotation.z = PI / NS[0]; });
        dash.forEach((st, i) => { const u = (s.ph + (i ? -dd : dd)) * wr; st.forEach((b, k) => { const y = 58 - ((u + k * 22) % 110 + 110) % 110; b.position.y = y; b.visible = y > -41 && y < 55; }); });
        this.step = Math.abs(s.bend || 0) > 0 ? 1 : 0;
      } };
  }

  /* ---------- steam cylinder with its slide valve, driving a big wheel. ph = wheel angle ---------- */
  function steamer() {
    const m = M(), g = new T.Group(), R = 18, L = 76, wr = 34, H = 15, pr = 75, c = L + pr, hb = 30, A = 8.5, y1 = H, y2 = H + 12, X = v => c + v;
    const wh = at(new T.Group(), 0, 0, -8), blk = paint('#2b3034', { roughness: 0.45 }), hoop = (a, b, z0, z1, mt) => { const q = ring(a); q.holes.push(ring(b, T.Path)); return slab(q, z0, z1, mt, 0.4, 48); }; {
      // a real driving wheel: steel tyre, spokes, a boss for the crank pin and a weight opposite to balance the rods
      const cw = new T.Shape(); cw.absarc(0, 0, wr - 7, PI - 0.72, PI + 0.72, false); cw.closePath(); const web = poly([[0, -8.6, 2], [R, -6, 5.9], [R, 6, 5.9], [0, 8.6, 2]]);
      wh.add(hoop(wr, wr - 4.2, -4.5, 4, m.steel), hoop(wr + 2.2, wr - 4, -6.4, -4.4, m.steel), hoop(wr - 4, wr - 7.6, -3.6, 3.2, blk), slab(cw, -3, 3.4, blk, 0.4), at(rod(9.4, 11, blk, 'z', 0.8, 32), 0, 0, 0), slab(web, -3, 5.4, blk, 0.7), at(rod(5.2, 13, m.steel, 'z', 0.6, 26), 0, 0, 0.4), at(rod(3.6, 26, m.steel, 'z', 0.5, 20), R, 0, 11), at(rod(2.1, 1.2, m.cream, 'z', 0.3, 18), -(wr - 11.5), 0, 3.7));
      for (let i = 0; i < 14; i++) { const a = (i + 0.5) / 14 * TAU; wh.add(at(slab(poly([[7, -2.1], [wr - 6, -1.4], [wr - 6, 1.4], [7, 2.1]]), -2.2, 2, blk, 0.6), 0, 0, 0)); wh.children[wh.children.length - 1].rotation.z = a; }
    } g.add(wh);
    const P = (pts, mat = [m.red, m.iron], z1 = 0) => g.add(slab(poly(pts), -13, z1, mat, 0.4)), nut = (x, y, z) => g.add(at(rod(1.7, 3, m.steel, 'x', 0.4, 6), x, y, z)), gland = (x, y, z, r) => g.add(at(rod(r, 5, m.brass, 'x', 0.5, 26), x - 4, y, z), at(rod(r * 1.5, 1.8, m.brass, 'x', 0.4, 26), x - 6.6, y, z), at(rod(0.8, 9, m.steel, 'x', 0.2, 10), x - 5, y + r * 1.22, z + 0.6), at(rod(0.8, 9, m.steel, 'x', 0.2, 10), x - 5, y - r * 1.22, z + 0.6));
    for (const q of [-1, 1]) { g.add(at(box(3.4, 2 * H + 17, 15, m.iron, 0.8, 0.4), X(q * (hb + 10.6)), 0, -6.6)); for (const y of [-19, -10, 10, 19]) nut(X(q * (hb + 13)), y, -2.4); }        // the end covers, bolted on so they can come off
    gland(X(-hb - 11), 0, -4, 4.2); gland(X(-37), y2 + 6.8, -5, 2.8); P([[X(-hb - 9), -H - 11.6, 1.4], [X(-hb - 9), -H - 9, 0.2], [X(hb + 9), -H - 9, 0.2], [X(hb + 9), -H - 11.6, 1.4]], m.dark);
    P([[X(-hb - 9), -H - 9, 3], [X(-hb - 9), -H, 0.2], [X(hb + 9), -H, 0.2], [X(hb + 9), -H - 9, 3]]);                       // floor of the cylinder
    for (const q of [-1, 1]) {                                                                                             // the gap between these two pieces is the steam passage
      P([[X(q * hb), -H - 0.5, 0.2], [X(q * (hb + 9)), -H - 0.5, 0.2], [X(q * (hb + 9)), y2, 1], [X(q * 19), y2, 0.3], [X(q * 19), y2 - 2.5, 1], [X(q * hb), y1 + 3.5, 1.5]]);
      P([[X(q * 25), y1, 0.3], [X(q * 25), y1 + 2.5, 1], [X(q * 12.5), y2 - 4, 1], [X(q * 12.5), y2, 0.3], [X(q * 5.5), y2, 0.3], [X(q * 5.5), y1, 0.2]]);
    }
    P([[X(-6), y1, 0.2], [X(-6), y1 + 4, 0.2], [X(6), y1 + 4, 0.2], [X(6), y1, 0.2]]);
    g.add(slab(rect(X(-hb - 9), -H - 9, X(hb + 9), y2 + 26, 3), -16, -12.6, paint('#cfd5d8'), 0.5)); for (const q of [-1, 1]) for (const z of [-9, -3]) g.add(at(rod(1.7, 3, m.steel, 'y', 0.4, 6), X(q * 34.5), y2 + 27, z)); g.add(at(box(80, 2, 16, m.iron, 1, 0.4), c, y2 + 26, -6));
    P([[X(-37), y2 - 0.3, 0.3], [X(-37), y2 + 26, 4], [X(37), y2 + 26, 4], [X(37), y2 - 0.3, 0.3], [X(32), y2 - 0.3, 0.3], [X(32), y2 + 21, 3], [X(-32), y2 + 21, 3], [X(-32), y2 - 0.3, 0.3]]);
    const hot = new T.Color('#ffa07a'), used = new T.Color('#c3dfee'), fill = (sh, z) => { const q = new T.Mesh(sh, gas('#ffa07a')); q.position.z = z; g.add(q); return q; };
    const chest = fill(new T.PlaneGeometry(64, 21), -11.5); chest.position.set(c, y2 + 10.5, -11.5);
    const vol = [0, 1].map(() => fill(new T.PlaneGeometry(1, 2 * H), -11));
    const duct = [-1, 1].map(q => fill(new T.ShapeGeometry(poly([[X(q * hb), y1], [X(q * hb), y1 + 3.5], [X(q * 19), y2 - 2.5], [X(q * 19), y2], [X(q * 12.5), y2], [X(q * 12.5), y2 - 4], [X(q * 25), y1 + 2.5], [X(q * 25), y1]])), -11));
    const exh = fill(new T.PlaneGeometry(11, 8), -11); exh.position.set(c, y2 - 4, -11); exh.material.color.copy(used);
    const cav = fill(new T.PlaneGeometry(23, 4.4), -1); cav.material.color.copy(used);
    const val = at(new T.Group(), c, y2 + 0.3, 0); val.add(slab(poly([[-20.5, 0, 0.4], [-20.5, 11, 4], [20.5, 11, 4], [20.5, 0, 0.4], [11.5, 0, 0.3], [11.5, 4.6, 2], [-11.5, 4.6, 2], [-11.5, 0, 0.3]]), -12, 1, m.yel, 0.5), at(rod(1.5, 40, m.yel, 'x', 0.3, 14), -38, 6.5, -5), at(rod(2.2, 26, m.steel, 'z', 0.4, 18), -58, 6.5, 6)); g.add(val);
    // a small crank fixed to the end of the big one, and a long rod: this is what tells the valve when to move
    const ey0 = y2 + 6.8, ex0 = X(-58), eL = Math.hypot(ex0, ey0), gam = Math.atan2(ey0, ex0), eA = A * Math.cos(gam), eAng = -PI / 2 - 0.5 + gam, armL = Math.hypot(eA * Math.cos(eAng) - R, eA * Math.sin(eAng)), arm = K.conrod(armL, 5, 3.6, 3, m.yel), ecc = K.conrod(eL, 4, 3.4, 3, m.yel); arm.position.z = 14; ecc.position.z = 18; ecc.add(at(rod(2.2, 7, m.steel, 'z', 0.4, 18), 0, 0, -2)); g.add(arm, ecc); const valveX = a => { const e = a + eAng, x = eA * Math.cos(e), y = eA * Math.sin(e); return [x, y, x + Math.sqrt(eL * eL - (ey0 - y) ** 2) - ex0]; }; cav.position.y = y2 + 2.4;
    const half = K.half([[0, -5], [H - 0.4, -5], [H - 0.4, -3.4], [H - 1.8, -3.4], [H - 1.8, -1.6], [H - 0.4, -1.6], [H - 0.4, 1.6], [H - 1.8, 1.6], [H - 1.8, 3.4], [H - 0.4, 3.4], [H - 0.4, 5], [0, 5]].map(q => q), [[0, -5], [0, 5]], m.steel, paint('#f3ead8'), 30); half.rotation.z = -PI / 2;
    const pist = group(half, ...[-2.5, 2.5].flatMap(x => [1, -1].map(q => at(box(1.7, 1.7, 3, m.dark, 0.2, 0.1), x, q * (H - 0.95), -1.1))), at(rod(4, 3.4, m.brass, 'x', 0.5, 6), 6.4, 0, -3), at(rod(2.4, pr, m.yel, 'x', 0.3, 16), -pr / 2, 0, -4), at(box(14, 13, 12, m.yel, 2.4), -pr, 0, -2)); g.add(pist);
    const bars = [9, -9].map(y => at(box(56, 3, 8, m.steel, 0.6, 0.3), L, y, -6)); g.add(...bars, at(box(4, 27, 9, m.iron, 1, 0.4), L - 27, 0, -13), ...[9, -9].map(y => at(rod(1.2, 9, m.steel, 'y', 0.3, 6), L - 27, y, -6)));
    const main = Works.fluted(L, 7.5, 5.5, 5, { pass: m.yel, brass: m.brass, steel: m.steel }); main.position.z = 7; g.add(main);
    const cv = p => new T.CatmullRomCurve3(p.map(q => new T.Vector3(...q)));
    const inn = [-1, 1].map(q => new Beads(cv([[X(q * 27), y2 + 40, -5], [X(q * 27), y2 + 14, -5], [X(q * 17), y2 + 1, -5], [X(q * 17), y2 - 3, -5], [X(q * 27), y1 + 2, -5], [X(q * 26), -2, -5]]), 11, 1.9, m.white));
    const ex = [-1, 1].map(q => new Beads(cv([[X(q * 26), -2, -5], [X(q * 27), y1 + 2, -5], [X(q * 17), y2 - 3, -5], [X(q * 12), y2 + 2.4, 1.6], [X(q * 2), y2 + 2.4, 1.6], [X(0), y2 - 6, -5]]), 9, 1.9, m.air)); [...inn, ...ex].forEach(b => g.add(b.mesh));
    // steam pipe in at the top, blast pipe up behind to the chimney
    for (const q of [-27, 27]) g.add(at(rod(5, 14, m.iron, 'y', 0.6, 28), X(q), y2 + 33, -5), at(rod(7.6, 2.4, m.iron, 'y', 0.5, 28), X(q), y2 + 28.2, -5));
    return { g, w: 240, h: 118, cx: 80, cy: 15, geo: { R, L, pr, block: 7, gland: hb + 18.5 }, anchors: { a: [X(0), y2 + 34], b: [X(4), -H - 19], c: [56, -21], d: [0, -wr - 10] },
      update(s) {
        const a = -s.ph, px = R * Math.cos(a), py = R * Math.sin(a), xh = px + Math.sqrt(L * L - py * py), x = xh + pr;
        wh.rotation.z = a; pist.position.x = x; K.aim(main, px, py, xh, 0);
        const [evx, evy, v] = valveX(a); K.aim(arm, px, py, evx, evy); K.aim(ecc, evx, evy, ex0 + v, ey0); this.v = v; val.position.x = c + v; cav.position.x = c + v;                    // the valve runs a quarter turn, and a bit more, ahead of the crank
        const xl = X(-hb), xr = X(hb), w0 = x - 5 - xl, w1 = xr - x - 5; vol[0].scale.x = Math.max(0.1, w0); vol[0].position.x = xl + w0 / 2; vol[1].scale.x = Math.max(0.1, w1); vol[1].position.x = xr - w1 / 2;
        const rear = v > 0 ? hot : used, front = v > 0 ? used : hot; vol[0].material.color.lerp(rear, 0.3); duct[0].material.color.lerp(rear, 0.3); vol[1].material.color.lerp(front, 0.3); duct[1].material.color.lerp(front, 0.3);
        const q = Math.min(1, Math.abs(v) / 3.5), f = s.ph / Math.PI * 1.4; inn[0].set(f, v > 0 ? q : 0); ex[1].set(f, v > 0 ? q : 0); inn[1].set(f, v <= 0 ? q : 0); ex[0].set(f, v <= 0 ? q : 0); this.step = v > 0 ? 0 : 1;
      } };
  }

  /* ---------- generator on the left, motor on the right: nearly the same machine, run both ways ----------
     The older kind is DC, as in the train it stands beside. The magnets stand still, the copper turns, and brushes rub on a copper ring to carry the electricity on and off. Two wires: out along one and back along the other.
     The newer kind is AC. In the generator the magnets turn and the copper stands still. Three wires lead to a box where one-way gates make it DC and fast switches make it AC again, at just the speed the train needs. In the motor the still copper takes turns, and a plain metal wheel chases it. */
  function electric(ac) {
    const m = M(), g = new T.Group(), sep = ac ? 134 : 118, half = sep / 2, coils = [[], []], N = 18, R = 25, o = R + 12.4, lam = K.metal('#aeb6bb', 0.55, 0.35), field = paint('#b5622c'), alu = K.metal('#dfe5e8', 0.35, 0.5), bar = () => paint('#c8743a', { emissive: '#ffd21f', emissiveIntensity: 0 });
    const hoop = (a, b, z0, z1, mt) => { const c = ring(a); c.holes.push(ring(b, T.Path)); return slab(c, z0, z1, mt, 0.5, 48); }, pol = (r, a) => [r * Math.cos(a), r * Math.sin(a)], frame = q => { q.add(hoop(o + 1.6, o - 2.2, -11, 7.4, m.iron), slab(ring(o + 1), -12.4, -9.6, m.dark, 0.3, 40)); for (let i = 0; i < 12; i++) q.add(at(rod(0.95, 1.6, m.steel, 'z', 0.3, 6), ...pol(o - 0.4, (i + 0.5) / 12 * TAU), 7.9)); };
    // copper that stands still, in the slots of a steel core. What turns inside it is a pair of wound magnets, or for the motor a metal wheel with no wires to it at all
    function stillCopper(x, idx, cage) {
      const q = at(new T.Group(), x, 0, 0), rot = new T.Group(), core = ring(o - 2), hole = new T.Path(), w = TAU / N; let first = true; const to = (r, a) => { const v = pol(r, a); first ? hole.moveTo(...v) : hole.lineTo(...v); first = false; };
      for (let i = 0; i < N; i++) for (const [r, k] of [[R + 1.2, -0.13], [R + 2.4, -0.13], [R + 3, -0.3], [R + 8.4, -0.27], [R + 8.4, 0.27], [R + 3, 0.3], [R + 2.4, 0.13], [R + 1.2, 0.13]]) to(r, (i + k) * w);
      hole.closePath(); core.holes.push(hole); q.add(slab(core, -9, 5, [lam, m.dark], 0.25, 40)); frame(q);
      for (let i = 0; i < N; i++) { const a = i * w, mt = bar(), c = at(new T.Group(), ...pol(R + 5.5, a), 0); c.rotation.z = a; for (const k of [-1.25, 1.25]) c.add(at(box(2.2, 4.7, 17, mt, 0.8, 0.4), k, 0, 0)); q.add(c); coils[idx].push({ mt, a }); }
      if (cage) { rot.add(slab(ring(R), -7, 4.4, [lam, m.dark], 0.3, 48), hoop(R - 0.8, R - 6.4, 4.4, 7.4, alu)); for (let i = 0; i < 22; i++) rot.add(at(rod(1.7, 17, alu, 'z', 0.3, 12), ...pol(R - 3.4, i * TAU / 22), 0)); rot.add(at(slab(ring(2.4), 7.4, 8.6, m.cream, 0.2, 20), ...pol(R - 3.6, 0.5), 0)); }
      else for (const [mt, turn] of [[m.red, 0], [m.blue, PI]]) { const h = 0.36 * R, p = new T.Shape(), g2 = new T.Group(), k = 0.96; p.moveTo(0, -h); p.lineTo(0.6 * R, -h); p.lineTo(R * Math.cos(k), -R * Math.sin(k)); p.absarc(0, 0, R, -k, k, false); p.lineTo(0.6 * R, h); p.lineTo(0, h); p.closePath(); g2.add(slab(p, -7, 5, mt, 0.6, 24)); for (const y of [-1, 1]) for (let n = 0; n < 4; n++) g2.add(at(box(2.3, 0.3 * R, 13, field, 0.9, 0.5), 0.13 * R + n * 2.75, y * 0.52 * R, -0.6)); g2.rotation.z = turn; rot.add(g2); }
      rot.add(at(rod(7.4, 15, m.iron, 'z', 0.7, 28), 0, 0, 0), at(rod(5, 20, m.steel, 'z', 0.7, 26), 0, 0, 2)); q.add(rot); g.add(q); return rot;
    }
    // four magnets that stand still, and copper that turns between them. The copper ends at a ring cut into pieces, with a brush on each side
    function turningCopper(x, idx) {
      const q = at(new T.Group(), x, 0, 0), rot = new T.Group(), n = 24; frame(q); q.add(hoop(o - 2, o - 5.4, -9, 5, lam));
      for (let i = 0; i < 4; i++) { const p = at(new T.Group(), 0, 0, 0), s = new T.Shape(), k = 0.6, mt = i % 2 ? m.blue : m.red; p.rotation.z = PI / 4 + i * PI / 2; s.absarc(0, 0, R + 1.2, -k, k, false); s.lineTo(...pol(R + 3.4, k)); s.lineTo(R + 2, 5.4); s.lineTo(o - 4.6, 5.4); s.lineTo(o - 4.6, -5.4); s.lineTo(R + 2, -5.4); s.lineTo(...pol(R + 3.4, -k)); s.closePath(); p.add(slab(s, -8, 5.6, mt, 0.4, 24), ...[-1, 1].map(y => at(box(4.6, 3.6, 15, field, 1, 0.5), R + 5.4, y * 7.6, -0.6))); q.add(p); }
      rot.add(slab(ring(R - 0.2), -7, 4, [lam, m.dark], 0.3, 48)); for (let i = 0; i < n; i++) { const a = i * TAU / n, mt = bar(), c = at(box(5.6, 2.6, 15, mt, 0.7, 0.4), ...pol(R - 3.4, a), 0); c.rotation.z = a; rot.add(c); coils[idx].push({ mt, a }); const seg = at(box(5.2, 3.2, 9, m.copper, 0.3, 0.2), ...pol(13.6, a), 5.4); seg.rotation.z = a; rot.add(seg); }
      for (let i = 0; i < 4; i++) { const a = i * PI / 2, b = at(group(at(box(4.6, 5.2, 5, m.dark, 0.5, 0.3), 0, 0, 0), at(box(2.4, 6.4, 6, m.brass, 0.5, 0.3), 2.8, 0, 0)), ...pol(18.7, a), 8.4); b.rotation.z = a; q.add(b); }
      rot.add(at(rod(10.6, 13, m.dark, 'z', 0.5, 30), 0, 0, 2), at(rod(5, 22, m.steel, 'z', 0.7, 26), 0, 0, 3)); q.add(rot); g.add(q); return rot;
    }
    const gen = ac ? stillCopper(-half, 0) : turningCopper(-half, 0), mot = ac ? stillCopper(half, 1, true) : turningCopper(half, 1), wm = paint(YEL), lay = (pts, n) => { const t = tube(pts, 2.2, wm, 48), b = new Beads(t.userData.curve, n, 3.6, m.spark); g.add(t, b.mesh); b.len = t.userData.curve.getLength(); return b; }, gates = [], flicks = []; let wires, out, mid;
    if (!ac) wires = [1, -1].map(k => lay([[-half + 36, k * 9, 10], [-14, k * 12, 12], [14, k * 12, 12], [half - 36, k * 9, 10]], 6));
    else {
      // the box between them. Left: gates that open one way only. Middle: steady, one way. Right: fast switches
      wires = [0, 1, 2].map(i => lay([[-half + 36, 10.5 - i * 14, 10], [-half + 44, 10.5 - i * 14, 11], [-6 - i * 7, -4 - i * 12, 12], [-6 - i * 7, -52, 10]], 5)); out = [0, 1, 2].map(i => lay([[6 + i * 7, -52, 10], [6 + i * 7, -4 - i * 12, 12], [half - 44, 10.5 - i * 14, 11], [half - 36, 10.5 - i * 14, 10]], 5));
      g.add(slab(poly([[-30, -84, 3], [27, -84, 3], [27, -50, 3], [-30, -50, 3]]), -11, 6, m.dark, 0.8), slab(poly([[-27, -81, 2], [24, -81, 2], [24, -53, 2], [-27, -53, 2]]), 6, 7, m.plate, 0.3));
      for (let i = 0; i < 3; i++) { const q = at(new T.Group(), -6 - i * 7, -59, 8), f = at(new T.Group(), 0, 2.4, 1.4); q.add(at(rod(3.2, 1, m.iron, 'z', 0.2, 28), 0, 0, 0)); f.add(at(box(1.5, 5, 1.6, m.yel, 0.5, 0.3), 0, -2.2, 0)); q.add(f); g.add(q); gates.push(f); const s2 = at(new T.Group(), 4 + i * 7, -59, 8), l = at(new T.Group(), 0, -2.6, 1.2); s2.add(at(rod(3.2, 1, m.iron, 'z', 0.2, 28), 0, 0, 0)); l.add(at(box(1.5, 5.4, 1.6, m.red, 0.5, 0.3), 0, 2.4, 0)); s2.add(l); g.add(s2); flicks.push(l); }
      const t = tube([[-22, -72, 9], [20, -72, 9]], 1.8, m.copper, 20); mid = new Beads(t.userData.curve, 5, 2.9, m.spark); mid.len = 42; g.add(t, mid.mesh);
    }
    const nP = 20, nB = 57, gm = 1.16, D = gm * (nP + nB) / 2, bx = half, pin = at(gear(nP, gm, 6, m.yel, {}), bx, 0, 14), bull = at(group(gear(nB, gm, 6, m.yel, { holes: 6 }), at(rod(6, 14, m.steel, 'z', 0.6, 24), 0, 0, 0)), bx, -D, 14), wh = at(K.wheel(37, 8, { tyre: paint('#33383c', { roughness: 0.4 }), hub: m.steel, dot: m.cream }), bx, -D, -22), yr = -D - 37; { const flange = at(rod(39.6, 2, m.steel, 'z', 0.6, 56), 0, 0, -5); wh.add(flange); }
    g.add(pin, bull, wh, at(box(94, 3.6, 11, m.steel, 1.2, 0.8), bx, yr - 2, -22), at(box(94, 5, 3, m.iron, 0.4, 0.2), bx, yr - 5.6, -22), at(box(94, 2, 16, m.iron, 0.6, 0.4), bx, yr - 8.6, -22));                          // the wheel sits on a real rail: head, web and foot
    for (const [x, q] of [[-half, 1], [half, -1]]) { const X = x + q * 40; g.add(at(box(6, ac ? 40 : 30, 15, m.dark, 1.4, 0.8), X, ac ? -3.5 : 0, 3)); for (const y of ac ? [10.5, -3.5, -17.5] : [9, -9]) g.add(at(rod(2.9, 2, m.brass, 'x', 0.4, 6), X + q * 4, y, 10)); }                                    // where the wires bolt on
    for (const x of [-1, 1]) g.add(at(slab(poly([[-7, 0, 1], [7, 0, 1], [5, 9, 1], [-3.6, 9, 1]]), -9, 6, m.iron, 0.6), -half + x * 24, -40.5, 0));                                                                                 // the generator is bolted down
    return { g, w: sep + 96, h: 142, cx: 0, cy: -23, handle: [-half, 0], ratio: nB / nP, anchors: { a: [-half, 47], b: ac ? [-2, -94] : [0, 27], c: [half, 47], d: [bx - (ac ? 30 : 52), -D - (ac ? 48 : 12)] },
      update(s) {
        gen.rotation.z = -s.th; const bb = -s.ph; bull.rotation.z = wh.rotation.z = bb; const pa = Machines.meshed(bb, nB, nP, PI / 2); pin.rotation.z = mot.rotation.z = pa; const lit = clamp(s.current * 1.4), glow = (c, v) => { c.mt.emissiveIntensity = lit * 0.9 * v; }; this.step = 0;
        if (!ac) { // the copper passing a magnet is the copper that does the work, so the bright places stay where the magnets are while the copper turns through them
          [gen, mot].forEach((r, k) => coils[k].forEach(c => glow(c, Math.max(0, -Math.cos(2 * (c.a + r.rotation.z) * 2)) ** 0.7))); const f = (s.flow || 0) * 0.8; wires[0].set(f, lit); wires[1].set(-f, lit); this.dots = [f, -f]; return; }
        // the generator's electricity keeps time with the generator. The motor's keeps time with the motor, and runs a little ahead of it: that is what pulls the wheel round
        const lead = pa + 0.06 * s.ph * nB / nP, ph1 = i => s.th - i * TAU / 3, ph2 = i => lead + i * TAU / 3; coils[0].forEach(c => glow(c, Math.max(0, Math.cos(c.a + s.th - PI / 2)))); coils[1].forEach(c => glow(c, Math.abs(Math.cos(c.a - lead)) ** 2));
        const off = [0, 1, 2].map(i => 8 * Math.sin(ph1(i))), of2 = [0, 1, 2].map(i => 8 * Math.sin(ph2(i))); wires.forEach((b, i) => b.set(0.03 + off[i] / b.len, lit)); out.forEach((b, i) => b.set(0.03 + of2[i] / b.len, lit)); mid.set((s.flow || 0) * 0.9, lit); gates.forEach((f, i) => { f.rotation.z = lit * 1.1 * clamp(4 * Math.cos(ph1(i)), 0, 1); }); flicks.forEach((f, i) => { f.rotation.z = lit * 0.5 * clamp(6 * Math.cos(ph2(i)), -1, 1); }); this.dots = [off, of2]; this.lead = lead; this.rot = pa;
      } };
  }
  return { cylinder, vee, boxer, axle, steamer, electric, camShape, valveLift, IN, EX };
})();
