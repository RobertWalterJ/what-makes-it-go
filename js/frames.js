/* What holds everything together: frames, floors, mounts, suspension and cabins.
   Each vehicle is built in layers, in the order a real one goes together, so it can be taken apart and put back.
   Parts on the side nearest the viewer use see-through paint (m.N), parts on the far side use solid paint (m.F).
   The app swaps the two when the vehicle is turned round. */
const Frames = (() => {
  const K = Kit, { T, poly, slab, box, rod, tube, turned, group, at, bake } = K, PI = Math.PI;

  // a beam that follows a bent line, seen from the side
  const strip = (P, h, r = 0.8) => { const up = [], dn = []; P.forEach((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / l * h / 2, (b[0] - a[0]) / l * h / 2]; up.push([p[0] + n[0], p[1] + n[1], r]); dn.push([p[0] - n[0], p[1] - n[1], r]); }); return poly([...up, ...dn.reverse()]); };
  const rail = (P, h, z, w, mat, b = 0.5) => slab(strip(P, h), z - w / 2, z + w / 2, mat, b);
  const bar = (x, y, w, h, z0, z1, mat, r = 0.8) => at(box(w, h, Math.abs(z1 - z0), mat, r, 0.4), x, y, (z0 + z1) / 2);
  const lyingX = (shape, x0, x1, mat) => Works.alongX(shape, x0, x1, mat);                    // drawn looking along the vehicle, z to the left
  const flat = (pts, y, t, mat) => { const g = slab(poly(pts), 0, t, mat, 0.3); g.geometry.rotateX(-PI / 2); g.position.y = y; return g; };   // drawn from above: [x, -z]
  const sided = (P, s) => s > 0 ? P : P.map(q => [q[0], -q[1]]).reverse();                       // the same turned part, pointing the other way
  const both = (m, f) => { f(1, m.N); f(-1, m.F); };
  const link = (a, b, r, mat, seg = 12) => { const A = new T.Vector3(...a), B = new T.Vector3(...b), L = A.distanceTo(B), q = rod(r, L, mat, 'y', 0.3, seg); q.position.copy(A).add(B).multiplyScalar(0.5); q.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), B.sub(A).normalize()); return q; };
  const wishbone = (x, y, s, z0, z1, w, mat) => group(link([x - w, y, s * z0], [x, y - 0.4, s * z1], 1.05, mat), link([x + w, y, s * z0], [x, y - 0.4, s * z1], 1.05, mat), at(K.mesh(new T.SphereGeometry(1.6, 14, 10), mat), x, y - 0.4, s * z1));

  // a bar that is pointed from one place to another each time something moves
  const pole = (r, mat, seg = 12) => { const q = rod(r, 1, mat, 'y', 0, seg); q.geometry.translate(0, 0.5, 0); return q; }, up = new T.Vector3(0, 1, 0), v = new T.Vector3();
  const point = (q, a, b, fixed) => { q.position.set(...a); v.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); if (!fixed) q.scale.y = v.length(); q.quaternion.setFromUnitVectors(up, v.normalize()); return q; };

  /* Everything at the wheels that moves: hubs that steer and ride up over bumps, arms, springs, brakes and the rods that steer.
     set(z, steer, ph, grip): z = how far the back and front wheels stand above their usual place in the body, steer = -1 left to 1 right,
     ph = how far the wheels have turned, grip = how hard the brakes squeeze */
  function ends(D, ax, R) {
    const HZ = 31, hub = ax.map(x => [-1, 1].map(s => { const g = at(new T.Group(), x, R, s * HZ); g.userData = { s, x }; D.run.add(g); return g; })), M = { hub, HZ, lift: [[], []], brakes: [], steer: [], yaw: [0, 0], arm: 1,
      hold(i, s, o) { o.position.x -= ax[i]; o.position.y -= R; o.position.z -= s * HZ; hub[i][s > 0 ? 1 : 0].add(o); return o; },
      set(z, steer, ph, grip) {
        const L = ax[1] - ax[0], d = steer * 0.25, c = Math.abs(d) < 1e-4 ? 0 : L / Math.tan(d); M.yaw = [-1, 1].map(s => c ? -Math.atan(L / (c - s * HZ)) : 0);   // the wheel on the inside of the bend turns more
        hub.forEach((q, i) => { M.lift[i].forEach(f => f(z[i])); q.forEach((h, k) => { h.position.y = R + z[i]; h.rotation.y = i ? M.yaw[k] : 0; }); }); M.brakes.forEach(b => b.userData.set(-ph, grip)); M.steer.forEach(f => f(steer, z[1]));
      } };
    return M;
  }
  // an arm that swings up and down from its inner end
  const swing = (M, D, i, x, y, s, z0, z1, w, mat) => { const g = at(new T.Group(), x, y, s * z0), L = z1 - z0; g.add(bake(wishbone(0, 0, s, 0, L, w, mat))); D.run.add(g); M.lift[i].push(d => { g.rotation.x = -s * Math.asin(d / L); }); };
  // a flat spring that bends as the axle under it moves
  const flex = (M, D, i, q, x, L) => { const p = q.geometry.attributes.position, y0 = Float32Array.from(p.array.filter((_, k) => k % 3 === 1)), k = Float32Array.from(p.array.filter((_, j) => j % 3 === 0), X => Math.max(0, 1 - ((X - x) / L) ** 2)); D.run.add(q); let was = 0; q.geometry.computeBoundingSphere(); q.geometry.boundingSphere.radius += 8; M.lift[i].push(d => { if (Math.abs(d - was) < 0.01) return; was = d; for (let j = 0; j < y0.length; j++) p.setY(j, y0[j] + d * k[j]); p.needsUpdate = true; }); };

  /* a low car: floor pan with a tunnel down the middle, sills, box rails front and back, and a wall at each end of the cabin */
  function low(S, { m, ax, R, r6, D, M }) {
    const wallF = r6 ? 37 : 23, wallR = r6 ? -13.5 : -31, fx0 = wallR, fx1 = wallF, tz = r6 ? 5 : 15.4;
    both(m, (s, q) => { const P = S.frame, b = q.body;
      P.add(rail([[fx0 - 1, 24.6], [fx1 + 1, 24.6]], 7.4, s * 25.2, 5, b), flat([[fx0, -s * tz], [fx1, -s * tz], [fx1, -s * 25], [fx0, -s * 25]], 21.6, 1.2, b));
      P.add(rail([[fx1 - 2, 24], [fx1 + 6, 22.6], [74, 22.6]], 5, s * 18, 4.4, b), bar(fx1, 24, 5, 5.4, s * 16, s * 27, b));                                                                      // front rail
      P.add(rail([[wallR + 2, 25], [wallR - 5, r6 ? 27 : 34], [ax[0] + 9, 42], [ax[0] - 9, 42], [-68, 37], [-78, 35]], 5, s * 22, 4.2, b), bar(wallR, 24.4, 5, 5.4, s * 20, s * 27, b));       // back rail, bent up over the axle
      for (const y of [30, 38, 46, 54]) P.add(bar(wallF, y, 0.9, 8.2, s * (y < 47 ? tz : 0.2), s * 29, b, 0.2), bar(wallR, y, 0.9, 8.2, s * (y < 47 ? Math.max(tz, 9.5) : 0.2), s * 29, b, 0.2));   // walls in front of the pedals and behind the seats, with room for the tunnel
      if (s < 0 && !r6) P.add(slab(poly([[wallR, 22.4, 0.3], [wallR, 47, 1], [8, 50, 6], [wallF, 50, 1], [wallF, 22.4, 0.3]]), -tz - 0.9, -tz, b, 0.2));                                          // far wall of the tunnel
      // towers that hold the tops of the springs, and arms that let each wheel move up and down
      for (const x of ax) { const f = x > 0, zr = f ? 18 : 22, y0 = f ? 25 : 44; P.add(bar(x, 57.6, 12, 2, s * (zr - 1), s * 29, b)); for (const d of [-5, 5]) P.add(link([x + d, y0, s * zr], [x + d, 57, s * (zr + 1)], 1.5, b)); const i = f ? 1 : 0; swing(M, D, i, x, 18.6, s, 14, 29, 7, q.iron); swing(M, D, i, x, 35, s, 20, 29, 5, q.iron); M.hold(i, s, at(box(4.4, 21, 2.4, q.iron, 1.6, 0.5), x, 26.6, s * 29.4)); }
      P.add(bar(ax[1], 17.4, 9, 3, s * 0.1, s * 16, b), rail([[ax[1], 18.6], [ax[1], 21]], 5, s * 17, 3, b)); if (!r6) P.add(bar(ax[0] + 12, 19.4, 3.4, 3.4, s * 0.1, s * 20, b), bar(ax[0] - 14, 19.4, 3.4, 3.4, s * 0.1, s * 20, b), link([ax[0] + 12, 20, s * 19], [ax[0] + 11, 39, s * 21], 1.2, b), link([ax[0] - 14, 20, s * 19], [ax[0] - 13, 38, s * 21], 1.2, b));
      P.add(bar(76, 28, 3.6, 7, s * 0.1, s * 29, b), r6 ? bar(-78.6, 35, 3, 5, s * 10, s * 28, b) : bar(-78, 33, 3.4, 8, s * 0.1, s * 29, b), bar(68.4, 53, 2.6, 2.6, s * 0.1, s * 26, b), bar(68.4, 38, 2.4, 30, s * 25, s * 27.4, b));                                       // bumpers and the frame round the nose
      [Works.coilover(ax[0] + (r6 ? 0 : -7), 20, 56.6, s * 25, { ...m, ...q }), Works.coilover(ax[1], 20, 56.6, s * 24, { ...m, ...q })].forEach((c, i) => { D.run.add(c); M.lift[i].push(d => c.userData.set(d * (i ? 10 : 11) / 15)); });
    });
  }

  /* a truck: two long rails like a ladder, with everything else bolted on or under them */
  function ladder(S, { m, ax, R, D, M }) {
    const yr = 38, zr = 17, axle = [new T.Group(), new T.Group()], leafs = (x, s, q) => { const w = x > 0 ? 1 : 0; [[20, 0], [14.5, -1.15], [9.6, -2.3], [5, -3.45]].forEach(([l, d], i) => flex(M, D, w, rail([[x - l, 31.9 + d + (l / 20) ** 2 * 3.6], [x - l / 2, 31.9 + d + (l / 20) ** 2 * 0.9], [x, 31.9 + d], [x + l / 2, 31.9 + d + (l / 20) ** 2 * 0.9], [x + l, 31.9 + d + (l / 20) ** 2 * 3.6]], 1.05, s * 22, 3.6, q.leaf, 0.15), x, 20)); for (const d of [-20, 20]) S.frame.add(bar(x + d, 36.6, 3, 4, s * zr, s * 23.6, q.rail)); for (const d of [-3.4, 3.4]) axle[w].add(at(rod(0.5, 9, q.iron, 'y', 0.1, 8), x + d, 28.4, s * 24.2), at(rod(0.5, 9, q.iron, 'y', 0.1, 8), x + d, 28.4, s * 19.8)); };
    both(m, (s, q) => {
      S.frame.add(slab(poly([[-78, yr - 3, 0.5], [-78, yr + 3, 0.5], [73, yr + 3, 0.5], [73, yr - 3, 0.5]]), s * zr - 0.6, s * zr + 0.6, q.rail, 0.2), bar(-2.5, yr + 2.6, 151, 0.8, s * (zr - 3), s * zr, q.rail, 0.2), bar(-2.5, yr - 2.6, 151, 0.8, s * (zr - 3), s * zr, q.rail, 0.2));   // a channel: a web and two flanges
      for (const x of [-76, -66, -27, 62, 71]) S.frame.add(bar(x, yr, 3, 4.6, s * 0.1, s * (zr - 0.6), q.rail)); for (let x = -72; x < 72; x += 9) for (const d of [-1.5, 1.5]) S.frame.add(at(rod(0.45, 0.9, m.steel, 'z', 0.1, 6), x, yr + d, s * (zr + 0.8)));
      for (const x of ax) leafs(x, s, q); S.frame.add(bar(77, 28.5, 3.6, 9, s * 0.1, s * 30, q.rail), rail([[72, 38], [76, 31]], 3, s * zr, 2.4, q.rail));
      // the front axle is one solid beam that dips under the engine
      M.hold(1, s, at(box(5, 13, 3, q.iron, 1.4, 0.5), ax[1], R, s * 29.4)); { const c = strip([[-s * 0.1, 17.4], [-s * 13, 17.4], [-s * 20, 25.6], [-s * 30, 26]], 4, 0.4); axle[1].add(lyingX(c, ax[1] - 2.2, ax[1] + 2.2, q.iron)); }
      // the back axle is a tube, with a shaft turning inside it
      axle[0].add(at(turned(sided([[4.4, 0], [3, 7], [2.7, 17], [4.6, 17.4], [4.6, 18.6], [2, 18.6], [2, 0], [4.4, 0]], s), q.iron, 'z', 28), ax[0], R, s * 11.6));
    }); axle.forEach((g, i) => { const b = bake(g); D.run.add(b); M.lift[i].push(d => { b.position.y = d; }); });
  }

  // brakes on every wheel, and the steering: wheel, column, a bar that slides across the car, and a rod from each end of it to a front wheel
  function wheelEnds(S, { m, ax, R, sw, rackX, rackY, D, M }) {
    const f = Math.sign(rackX - ax[1]), LA = 10, slide = at(new T.Group(), rackX, rackY, 0), rods = [], dots = new T.Group(); M.sw = sw; D.run.add(slide); slide.add(bake(group(rod(1.1, 25, m.steel, 'z', 0.3, 16), ...[-2, 0, 2].map(i => at(box(0.9, 0.5, 0.7, m.dot2, 0.1, 0.1), 0, 1, i * 5.6)))));
    both(m, (s, q) => { ax.forEach((x, i) => { const b = Works.brake(0, 15, { ...m, ...q }); hubAt(M, i, s).add(at(b, 0, 0, -s * 0.2)); M.brakes.push(b); });
      S.run.add(at(rod(2, 5, q.iron, 'z', 0.4, 16), rackX, rackY, s * 6)); M.hold(1, s, link([ax[1] + f * 2, R - 3, s * 28], [ax[1] + f * LA, R - 3, s * 26.6], 1, q.iron));
      const k = pole(0.9, q.iron), e = at(K.mesh(new T.SphereGeometry(1.7, 14, 10), q.iron), 0, 0, 0); D.run.add(k, e); rods.push({ s, k, e }); });
    M.steer.push((d, z) => { const E = rods.map(({ s }) => { const a = M.yaw[s > 0 ? 1 : 0], x = f * LA, y = -s * 4.4; return [ax[1] + x * Math.cos(a) + y * Math.sin(a), R - 3 + z, s * M.HZ - x * Math.sin(a) + y * Math.cos(a)]; }), dz = (E[0][2] + E[1][2]) / 2; slide.position.z = dz; rods.forEach(({ s, k, e }, i) => { point(k, [rackX, rackY, s * 12.4 + dz], E[i]); e.position.set(...E[i]); }); });
    S.run.add(at(rod(2.4, 4.4, m.iron, 'y', 0.4, 16), rackX, rackY + 1, sw.z * 0.32));
    S.cabin.add(link([sw.x, sw.y, sw.z], [sw.x + sw.d, sw.y - sw.d * 0.62, sw.z], 0.9, m.steel)); S.cabin.add(link([sw.x + sw.d, sw.y - sw.d * 0.62, sw.z], [rackX, rackY + 3, sw.z * 0.32], 0.7, m.steel));
  }
  const hubAt = (M, i, s) => M.hub[i][s > 0 ? 1 : 0];

  // two seats either side of the middle, a dash, pedals and a gear lever
  function cabin(S, { m, x, y, k, z = 22, wheelX, wheelY, dash, floor, pedals, lever, tilt = -0.42, single, D }) {
    const C = { feet: [], set(steer, feet, stick) { C.wheel.rotation.z = -steer * 2.4; C.feet.forEach((g, i) => { g.rotation.z = feet[i] * 0.34; }); if (C.stick) C.stick.rotation.z = stick * 0.24; } };
    const mk = (s, q) => { const c = Works.seat(0, 0, 0, { seat: q.seat, seat2: q.seat2 }); c.scale.set(k, k, single ? 1.2 : 1.24); c.position.set(x, y, single ? 0 : s * z); S.cabin.add(c, single ? at(rod(2.4, y - floor, m.iron, 'y', 0.4, 18), x, (y + floor) / 2, 0) : bar(x, (y + floor) / 2, 14 * k * 0.7, Math.max(1.4, y - floor), s * (z - 4), s * (z + 4), q.iron)); };
    if (single) mk(0, m.F); else both(m, mk);
    const wz = single ? 0 : -z, w = Works.steer(wheelX, wheelY, wz, m); w.scale.setScalar(k * 0.98); w.children[0].rotation.x = tilt; D.cabin.add(w); C.wheel = w.userData.spin;
    if (dash) both(m, (s, q) => { const [a, b, c, d] = dash; S.cabin.add(slab(poly([[a + 1.6, c, 2], [a, d - 3, 2], [a + 3.4, d, 2], [b, d - 1.4, 1.4], [b, c + 3, 1]]), Math.min(s * 0.1, s * 28.6), Math.max(s * 0.1, s * 28.6), q.dark, 0.6)); if (s < 0) for (const dz of [-3.4, 3.4]) S.cabin.add(at(rod(2.7, 0.8, m.dot2, 'x', 0.2, 24), a + 0.4, d - 4, wz + dz)); });
    if (pedals) for (const [i, dz] of [[0, -5], [1, 0], [2, 5]]) { const g = at(new T.Group(), pedals[0] + 1.6, pedals[1] + 13, wz + dz); g.add(bake(group(link([0, 0, 0], [-1.6, -12, 0], 0.5, m.steel, 8), at(box(1, i === 2 ? 6 : 3.4, 2.8, m.rubber, 0.4, 0.2).rotateZ(-0.35), -2, -13, 0)))); D.cabin.add(g); C.feet.push(g); }   // clutch, brake, go: each hangs from its top end
    if (lever) { const a = lever[0], b = lever[1], g = at(new T.Group(), ...a); g.add(bake(group(link([0, 0, 0], [b[0] - a[0], b[1] - a[1], b[2] - a[2]], 0.65, m.steel), at(K.mesh(new T.SphereGeometry(1.9, 16, 12), m.rubber), b[0] - a[0], b[1] - a[1], b[2] - a[2])))); D.cabin.add(g); C.stick = g; S.cabin.add(at(turned([[3.6, 0], [2.6, 1.8], [1.2, 4], [0, 4]], m.rubber, 'y', 20), ...a)); }
    return C;
  }

  const horns = (x, top, w = 5.2) => [[x + 13, top, 1], [x + w + 3.2, top - 6, 1], [x + w + 3.2, 11, 0.6], [x + w, 11, 0.6], [x + w, top, 0.8], [x - w, top, 0.8], [x - w, 11, 0.6], [x - w - 3.2, 11, 0.6], [x - w - 3.2, top - 6, 1], [x - 13, top, 1]];

  /* a steam locomotive: two thick plates on edge, running the whole length, with slots for the axles to ride up and down in */
  function loco(S, { m, ax, R }) {
    both(m, (s, q) => {
      const pl = poly([[-75, 24, 1], [-75, 37, 0.5], [75, 37, 0.5], [75, 24, 1], ...horns(ax[1], 25), ...horns(ax[0], 25)]); for (const x of [-20, 0, 20]) pl.holes.push(K.rect(x - 6.5, 28, x + 6.5, 34, 2.8, T.Path)); S.frame.add(slab(pl, s * 15 - 1, s * 15 + 1, q.rail, 0.25));
      for (const x of [-70, -4, 24, 70]) S.frame.add(bar(x, 31, 2.6, 9, s * 0.1, s * 14, q.rail)); for (const x of [-76, 76]) S.frame.add(bar(x, 29, 3, 14, s * 0.1, s * 25, q.red)); for (const x of [-72, -32, -12, 10, 30, 66]) for (const y of [26.6, 35]) S.frame.add(at(rod(0.55, 0.9, m.steel, 'z', 0.1, 6), x, y, s * 16.2));
      S.frame.add(bar(60, 39.6, 13, 5.6, s * 0.1, s * 12, q.rail), bar(-40.6, 38.6, 3, 3.6, s * 0.1, s * 14, q.rail), bar(-3, 39.4, 3, 5, s * 0.1, s * 14, q.rail));              // the smokebox is bolted to a saddle; the firebox end only rests, because a hot boiler grows longer
      for (const x of ax) { S.run.add(at(box(9.8, 10, 5, m.brass, 0.6, 0.4), x, R, s * 15), at(rod(1, 11, q.iron, 'y', 0.2, 10), x, 26.6, s * 18.6), bar(x, 21.4, 3, 1.6, s * 14, s * 19.6, q.iron)); [[13, 0], [9.4, 1.1], [5.6, 2.2]].forEach(([l, d]) => S.run.add(rail([[x - l, 32.4 + d - (l / 13) ** 2 * 2.6], [x, 32.4 + d], [x + l, 32.4 + d - (l / 13) ** 2 * 2.6]], 1, s * 18.6, 3, q.leaf, 0.15))); for (const d of [-12.4, 12.4]) S.run.add(at(rod(0.6, 6, q.iron, 'y', 0.1, 8), x + d, 27.4, s * 18.6), bar(x + d, 24.6, 2, 1.6, s * 15, s * 20, q.iron)); }
      S.cab.add(flat([[-69, -s * 0.1], [-43, -s * 0.1], [-43, -s * 22], [-69, -s * 22]], 41.4, 1.2, q.rail));
    });
  }

  /* a diesel locomotive: a strong flat underframe that everything stands on, and a sprung truck frame round each axle */
  function under(S, { m, ax, R }) {
    both(m, (s, q) => {
      S.frame.add(slab(poly([[-79, 36, 1], [-79, 42, 0.4], [79, 42, 0.4], [79, 36, 1], [62, 32.6, 3], [-62, 32.6, 3]]), s * 15 - 0.6, s * 15 + 0.6, q.rail, 0.2), bar(0, 41.6, 158, 0.9, s * 12, s * 18, q.rail, 0.2), bar(0, 33, 122, 0.9, s * 12.4, s * 17.6, q.rail, 0.2));
      for (const x of [-76, -56, -34, -14, 8, 38, 56, 76]) S.frame.add(bar(x, 39, 2.4, 4.6, s * 0.1, s * (x % 76 ? 23 : 24.6), q.rail)); S.frame.add(flat([[-78, -s * 0.1], [78, -s * 0.1], [78, -s * 24.6], [-78, -s * 24.6]], 42, 0.9, q.body));
      for (const x of ax) {
        S.run.add(slab(poly([[x - 15, 25, 1], [x - 15, 28.6, 1], [x + 15, 28.6, 1], [x + 15, 25, 1], ...horns(x, 24.4).slice(1, -1)]), s * 21 - 1.1, s * 21 + 1.1, q.rail, 0.3), at(box(9.8, 9, 5, m.brass, 0.8, 0.4), x, R, s * 21), ...[-1, 1].map(d => bar(x + d * 14, 26.6, 2.4, 3.4, s * 0.1, s * 20, q.rail)));
        for (const d of [-10, 10]) { const sp = K.spring(2.3, 0.62, 4, q.spring).make(9); sp.position.set(x + d, 28.8, s * 21); S.run.add(sp, bar(x + d, 38.4, 5, 1.6, s * 14, s * 23.4, q.rail)); }
      }
      // the walls stand on the underframe: posts, a belt rail, a roof rail, and a wall between the machinery and the cab
      for (const [x, y] of [[-75, 90], [-57, 90.4], [-39, 90.4], [-21, 90.4], [-3, 90.4], [15, 90.4], [33, 90], [50, 78]]) S.cab.add(bar(x, (43 + y) / 2, 1.8, y - 43, s * 23.4, s * 25.2, q.body, 0.3)); S.cab.add(rail([[-75, 73.4], [48, 73.4]], 1.6, s * 24.3, 1.6, q.body, 0.2), rail([[-75, 90], [30, 90], [40, 86.6], [64, 66], [76, 50], [77, 43]], 1.8, s * 24.3, 1.6, q.body, 0.2), rail([[-75, 52.4], [70, 52.4]], 1.6, s * 24.3, 1.6, q.body, 0.2));
      S.cab.add(bar(36.6, 65, 1, 44, s * 4.6, s * 23.4, q.body, 0.2));
    });
  }

  return { pole, point, ends, strip, rail, bar, lyingX, flat, both, link, wishbone, low, ladder, loco, under, wheelEnds, cabin };
})();
if (typeof module !== 'undefined') module.exports = Frames;
