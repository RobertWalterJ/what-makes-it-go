/* What makes it go: shared kit of wooden and painted parts.
   Units are millimetres in "design space". x is forward, y is up, z is toward the viewer. */
const Kit = (() => {
  const T = THREE, TAU = Math.PI * 2;

  /* ---------- textures and materials ---------- */
  function grain(base, line, seed = 1) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 256;
    const g = c.getContext('2d'); let s = seed * 9973;
    const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    g.fillStyle = base; g.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 70; i++) {
      const y = rnd() * 256, a = 0.05 + rnd() * 0.16, w = 0.6 + rnd() * 2.2, amp = rnd() * 5, ph = rnd() * 6;
      g.strokeStyle = line; g.globalAlpha = a; g.lineWidth = w; g.beginPath();
      // whole number of waves across the tile, so it repeats without a seam
      for (let x = 0; x <= 512; x += 16) g.lineTo(x, y + amp * Math.sin(ph + x / 512 * TAU));
      g.stroke();
    }
    g.globalAlpha = 0.16; g.fillStyle = line;
    for (let i = 0; i < 260; i++) g.fillRect(rnd() * 512, rnd() * 256, 5 + rnd() * 16, 0.8);
    g.globalAlpha = 1;
    const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping;
    t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
  }
  let woodMM, woodUV;
  function initTextures() {
    woodMM = grain('#ecc48e', '#a9713a', 3); woodMM.repeat.set(1 / 120, 1 / 60);   // for extrusions, whose UVs are in mm
    woodUV = grain('#ecc48e', '#a9713a', 5);                                      // for turned parts, whose UVs run 0 to 1
  }
  const wood = (o = {}) => new T.MeshStandardMaterial({ map: o.uv ? woodUV : woodMM, color: o.tint || '#ffffff', roughness: 0.62, ...(o.m || {}) });
  const paint = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: 0.38, metalness: 0, ...o });
  const steel = (color = '#b4bcc2') => new T.MeshStandardMaterial({ color, roughness: 0.3, metalness: 0.72 });
  const metal = (color, roughness = 0.4, metalness = 0.7) => new T.MeshStandardMaterial({ color, roughness, metalness });
  // paint that can turn to glass. u.value 0 = solid, 1 = clear with bright edges, like an X-ray drawing
  function xray(mat, u, lo = 0.09, hi = 0.8) {
    mat.onBeforeCompile = s => { s.uniforms.uX = u; s.fragmentShader = s.fragmentShader.replace('void main() {', 'uniform float uX;\nvoid main() {').replace('#include <opaque_fragment>', `{ float e = pow(1. - abs(normalize(normal).z), 2.); diffuseColor.a = mix(1., mix(${lo.toFixed(3)}, ${hi.toFixed(3)}, e), uX); }\n#include <opaque_fragment>`); };
    mat.customProgramCacheKey = () => 'xray' + lo + hi; mat.userData.x = u; return mat;
  }
  function clear(mats) { for (const q of mats) { const v = q.userData.x.value, t = v > 0.004; if (q.transparent !== t) { q.transparent = t; q.needsUpdate = true; } q.depthWrite = v < 0.35; } }
  const glow = (color) => new T.MeshBasicMaterial({ color });

  function stripes(a, b, n = 6) {          // candy stripe: makes a turning shaft visibly turn
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
    g.fillStyle = a; g.fillRect(0, 0, 128, 128); g.fillStyle = b;
    for (let k = -1; k < 2; k++) { g.beginPath(); g.moveTo(k * 128, 0); g.lineTo(k * 128 + 44, 0); g.lineTo(k * 128 + 172, 128); g.lineTo(k * 128 + 128, 128); g.fill(); }
    const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(2, n); t.colorSpace = T.SRGBColorSpace; return t;
  }

  /* ---------- shapes ---------- */
  // polygon with rounded corners: pts = [x, y, radius]
  function poly(pts, Cls = T.Shape) {
    const s = new Cls(), n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], a = pts[(i + n - 1) % n], b = pts[(i + 1) % n], r = p[2] || 0.01;
      const da = Math.hypot(a[0] - p[0], a[1] - p[1]), db = Math.hypot(b[0] - p[0], b[1] - p[1]);
      const ra = Math.min(r, da / 2), rb = Math.min(r, db / 2);
      const x1 = p[0] + (a[0] - p[0]) / da * ra, y1 = p[1] + (a[1] - p[1]) / da * ra;
      const x2 = p[0] + (b[0] - p[0]) / db * rb, y2 = p[1] + (b[1] - p[1]) / db * rb;
      i ? s.lineTo(x1, y1) : s.moveTo(x1, y1); s.quadraticCurveTo(p[0], p[1], x2, y2);
    }
    s.closePath(); return s;
  }
  const rect = (x0, y0, x1, y1, r = 0.01, Cls) => poly([[x0, y0, r], [x1, y0, r], [x1, y1, r], [x0, y1, r]], Cls);
  function ring(r, Cls = T.Shape, cx = 0, cy = 0) { const s = new Cls(); s.absarc(cx, cy, r, 0, TAU, false); return s; }

  // extrude between z0 and z1, with a softened edge like sanded wood
  function slab(shape, z0, z1, mat, bevel = 1.2, seg = 14) {
    const d = z1 - z0, b = Math.min(bevel, d / 2 - 0.05);
    const g = new T.ExtrudeGeometry(shape, { depth: d - 2 * b, bevelEnabled: b > 0, bevelSize: b, bevelThickness: b, bevelOffset: -b, bevelSegments: b <= 0.45 ? 1 : b < 1 ? 2 : 3, curveSegments: seg });
    g.translate(0, 0, z0 + b); return mesh(g, mat);
  }
  function mesh(g, m) { const o = new T.Mesh(g, m); o.castShadow = o.receiveShadow = true; return o; }
  const box = (w, h, d, mat, r = 1.5, b = 0.8) => slab(rect(-w / 2, -h / 2, w / 2, h / 2, r), -d / 2, d / 2, mat, b, 4);

  const orient = (g, axis) => { if (axis === 'x') g.rotateZ(-Math.PI / 2); else if (axis === 'z') g.rotateX(Math.PI / 2); return g; };
  // turned part. profile = [[radius, along], ...]
  function turned(profile, mat, axis = 'y', seg = 40) {
    return mesh(orient(new T.LatheGeometry(profile.map(p => new T.Vector2(p[0], p[1])), seg), axis), mat);
  }
  function rod(r, len, mat, axis = 'x', b = 0.6, seg = 28) {
    b = Math.min(b, r * 0.6, len * 0.4); const h = len / 2, p = [[0, -h], [r - b, -h], [r - b * 0.3, -h + b * 0.3], [r, -h + b], [r, h - b], [r - b * 0.3, h - b * 0.3], [r - b, h], [0, h]];
    return turned(p, mat, axis, seg);
  }
  function tube(pts, r, mat, seg = 48) {
    const curve = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p)), false, 'catmullrom', 0.2);
    const m = mesh(new T.TubeGeometry(curve, seg, r, 10), mat); m.userData.curve = curve; return m;
  }
  // spur gear on the z axis. module m, so pitch radius = m * teeth / 2 and two gears with one module really mesh
  function gear(teeth, m, width, mat, o = {}) {
    const rp = m * teeth / 2, ro = rp + m * 0.9, ri = rp - m * 1.05, s = new T.Shape(), p = TAU / teeth;
    for (let i = 0; i < teeth; i++) {
      const a = i * p, pts = [[ri, -0.33], [ro, -0.16], [ro, 0.16], [ri, 0.33]];
      pts.forEach(([r, k], j) => { const x = r * Math.cos(a + k * p), y = r * Math.sin(a + k * p); (i || j) ? s.lineTo(x, y) : s.moveTo(x, y); });
    }
    s.closePath();
    if (o.holes) for (let i = 0; i < o.holes; i++) { const a = i / o.holes * TAU + 0.3; s.holes.push(ring(rp * 0.2, T.Path, rp * 0.56 * Math.cos(a), rp * 0.56 * Math.sin(a))); }
    if (o.bore) s.holes.push(ring(o.bore, T.Path));
    const g = slab(s, -width / 2, width / 2, mat, Math.min(0.35, m * 0.3), 10); g.userData.rp = rp;
    // slanted teeth, as in a real gearbox: each slice is turned a little further than the last. Nothing moves at the middle, so meshing is unchanged
    if (o.helix) { const P = g.geometry.attributes.position, k = Math.tan(o.helix) / rp; for (let i = 0; i < P.count; i++) { const a = P.getZ(i) * k, c = Math.cos(a), q = Math.sin(a), x = P.getX(i), y = P.getY(i); P.setXY(i, x * c - y * q, x * q + y * c); } g.geometry.computeVertexNormals(); }
    return g;
  }

  // move every edge of a rounded polygon inward by d: the inside of a hollow shell
  function inset(pts, d) {
    const n = pts.length; let a = 0; for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; a += p[0] * q[1] - q[0] * p[1]; } const s = a > 0 ? 1 : -1;
    const line = (p, q) => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, nx = -(q[1] - p[1]) / L * s, ny = (q[0] - p[0]) / L * s; return [p[0] + nx * d, p[1] + ny * d, q[0] - p[0], q[1] - p[1]]; };
    return pts.map((p, i) => { const u = line(pts[(i + n - 1) % n], p), v = line(p, pts[(i + 1) % n]), k = u[2] * v[3] - u[3] * v[2]; if (Math.abs(k) < 1e-6) return [v[0], v[1], p[2] || 0]; const t = ((v[0] - u[0]) * v[3] - (v[1] - u[1]) * v[2]) / k; return [u[0] + u[2] * t, u[1] + u[3] * t, Math.max(0.3, (p[2] || 0) - d * 0.6)]; });
  }

  // bevel gear on the z axis. Its cone comes to a point at the origin and the gear lies toward -z, so two gears
  // built at one origin on axes at right angles mesh when their cone angles add up to 90 degrees.
  function bevelGear(teeth, m, delta, face, mat, o = {}) {
    const rp = m * teeth / 2, Re = rp / Math.sin(delta), k = 1 - face / Re, t0 = rp / Math.tan(delta), p = TAU / teeth, P = [], cd = Math.cos(delta), sd = Math.sin(delta);
    for (let i = 0; i < teeth; i++) for (const [h, q] of [[-1.05, -0.33], [0.9, -0.16], [0.9, 0.16], [-1.05, 0.33]]) { const r = rp + h * m * cd, t = t0 - h * m * sd, a = (i + q) * p; P.push([r * Math.cos(a), r * Math.sin(a), -t]); }
    const v = [], tri = (a, b, c) => v.push(...a, ...b, ...c), n = P.length, inn = P.map(q => q.map(x => x * k)), tb = -(t0 + (o.back || m * 1.4)), rb = rp - 1.4 * m * cd, back = P.map(q => { const l = Math.hypot(q[0], q[1]); return [q[0] / l * rb, q[1] / l * rb, tb]; }), rh = o.hole || 0, ih = inn.map(q => { const l = Math.hypot(q[0], q[1]); return [q[0] / l * rh, q[1] / l * rh, o.front == null ? q[2] : o.front]; }), bh = back.map(q => { const l = Math.hypot(q[0], q[1]); return [q[0] / l * rh, q[1] / l * rh, tb]; });
    for (let i = 0; i < n; i++) { const j = (i + 1) % n;
      tri(P[i], P[j], inn[j]); tri(P[i], inn[j], inn[i]); tri(back[i], back[j], P[j]); tri(back[i], P[j], P[i]); tri(inn[i], inn[j], ih[j]); tri(inn[i], ih[j], ih[i]); tri(back[j], back[i], bh[i]); tri(back[j], bh[i], bh[j]); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(v.length / 3 * 2), 2)); g.computeVertexNormals(); const M = mesh(g, mat); M.userData = { rp, t0, k }; return M;
  }

  // coil spring standing on the origin along +y, length 1, stretched with scale.y
  function spring(r, wire, turns, mat) { const c = new T.Curve(); c.getPoint = u => new T.Vector3(r * Math.cos(u * turns * TAU), u, r * Math.sin(u * turns * TAU)); const g = new T.TubeGeometry(c, turns * 14, wire, 6), N = g.attributes.normal, P = g.attributes.position, h = g.parameters.radialSegments + 1;
    // the tube is flattened by the unit length, so put its true thickness back when the length is known
    return { make(len) { const q = g.clone(), a = q.attributes.position; for (let i = 0; i < a.count; i++) { const u = Math.floor(i / h) / (turns * 14); a.setXYZ(i, r * Math.cos(u * turns * TAU) + N.getX(i) * wire, u * len + N.getY(i) * wire, r * Math.sin(u * turns * TAU) + N.getZ(i) * wire); } q.computeVertexNormals(); return mesh(q, mat); } }; }

  // belt or chain round two wheels in one plane: centres (0, y1) and (0, y2)
  function loop(y1, r1, y2, r2, t) { const mk = (e, C) => { const a1 = r1 + e, a2 = r2 + e, q = Math.asin((a2 - a1) / (y2 - y1)), s = new C(); s.absarc(0, y1, a1, Math.PI - q, TAU + q, false); s.absarc(0, y2, a2, q, Math.PI - q, false); s.closePath(); return s; }; const s = mk(t, T.Shape); s.holes.push(mk(0, T.Path)); return s; }

  const group = (...k) => { const g = new T.Group(); k.forEach(o => g.add(o)); return g; };
  const at = (o, x = 0, y = 0, z = 0) => { o.position.set(x, y, z); return o; };

  /* ---------- wheels. Both kinds carry a painted dot, because a plain round wheel gives no sign that it is turning ---------- */
  // the wooden cars: a fat black tyre, a white dish, a black middle
  function carWheel(r, w, m) {
    const h = w / 2, tyre = turned([[0, -h + 1], [r * 0.8, -h + 1], [r * 0.84, -h], [r * 0.93, -h + 0.4], [r * 0.985, -h + 2.2], [r, -h + 4.5], [r, h - 4.5], [r * 0.985, h - 2.2], [r * 0.93, h - 0.4], [r * 0.84, h], [r * 0.83, h - 0.8], [0, h - 0.8]], m.tyre, 'z', 56), g = group(tyre);
    for (const s of [1, -1]) { const f = group(turned([[0, -0.4], [r * 0.83, -0.4], [r * 0.83, 0], [r * 0.78, 0.3], [r * 0.44, -0.2], [0, -0.2]].map(q => [q[0], q[1] + 0.2]), m.hub, 'z', 56), at(turned([[0, 0], [r * 0.4, 0], [r * 0.4, 0.8], [r * 0.36, 1.4], [r * 0.2, 2], [0, 2.2]], m.tyre, 'z', 40), 0, 0, 0.1), at(rod(r * 0.115, 0.9, m.dot, 'z', 0.25, 24), r * 0.61, 0, 0.4)); f.position.z = s * (h - 0.6); if (s < 0) f.rotation.y = Math.PI; g.add(f); }
    return g;
  }
  // the trains: a shiny black button with a steel pin through it
  function trainWheel(r, w, m) {
    const h = w / 2, g = group(turned([[0, -h * 0.8], [r * 0.7, -h * 0.75], [r * 0.95, -h * 0.35], [r, 0], [r * 0.96, h * 0.4], [r * 0.7, h * 0.86], [r * 0.4, h], [0, h]], m.tyre, 'z', 56), at(turned([[0, -0.5], [r * 0.24, -0.5], [r * 0.23, 0.5], [r * 0.14, 1.5], [0, 1.9]], m.steel, 'z', 28), 0, 0, h));
    const d = at(turned([[0, 0], [r * 0.13, 0], [r * 0.12, 0.6], [0, 0.8]], m.dot, 'z', 20), r * 0.62, 0, h * 0.86); d.rotation.y = 0.12; g.add(d); return g;
  }
  // the older turned wheel, still used in the big cutaways
  function wheel(r, w, m, dot = true) {
    const h = w / 2, g = group(turned([[0, -h], [r - 1.6, -h], [r - 0.4, -h + 0.5], [r, -h + 1.8], [r, h - 1.8], [r - 0.4, h - 0.5], [r - 1.6, h], [r * 0.74, h], [r * 0.7, h - 0.9], [0, h - 0.9]], m.tyre, 'z', 48));
    g.add(at(turned([[0, -1.6], [r * 0.24, -1.6], [r * 0.24, 0.9], [r * 0.17, 1.7], [0, 2]], m.hub, 'z', 24), 0, 0, h));
    if (dot) { const d = at(rod(r * 0.135, 1, m.dot, 'z', 0.3, 20), r * 0.47, 0, h - 0.7); g.add(d); const e = d.clone(); e.position.z = -h + 0.3; g.add(e); }
    return g;
  }
  /* ---------- helpers for cut-away machinery ---------- */
  // join everything that stays still inside a group, one mesh for each material, so fine detail costs little to draw
  function bake(g) {
    g.updateMatrixWorld(true); const inv = g.matrixWorld.clone().invert(), M = new T.Matrix4(), by = new Map(), out = new T.Group();
    g.traverse(o => { if (!o.isMesh) return; M.multiplyMatrices(inv, o.matrixWorld); const q = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(M), flip = M.determinant() < 0, n = q.attributes.position.count, many = Array.isArray(o.material);
      for (const r of many && q.groups.length ? q.groups : [{ start: 0, count: n, materialIndex: 0 }]) { const mat = many ? o.material[r.materialIndex] : o.material, key = mat.uuid + o.castShadow + o.renderOrder; if (!by.has(key)) by.set(key, { mat, cs: o.castShadow, ro: o.renderOrder, k: [] }); by.get(key).k.push([q, r.start, Math.min(r.count, n - r.start), flip]); } });
    for (const { mat, cs, ro, k } of by.values()) { let n = 0; k.forEach(q => { n += q[2]; }); const P = new Float32Array(n * 3), N = new Float32Array(n * 3), U = new Float32Array(n * 2); let i = 0;
      for (const [q, s, c, flip] of k) { const p = q.attributes.position.array, nn = q.attributes.normal.array, u = q.attributes.uv && q.attributes.uv.array; for (let v = 0; v < c; v++) { const j = s + (flip ? v - v % 3 + 2 - v % 3 : v); for (let a = 0; a < 3; a++) { P[i * 3 + a] = p[j * 3 + a]; N[i * 3 + a] = nn[j * 3 + a]; } if (u) { U[i * 2] = u[j * 2]; U[i * 2 + 1] = u[j * 2 + 1]; } i++; } }
      const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(P, 3)); geo.setAttribute('normal', new T.BufferAttribute(N, 3)); geo.setAttribute('uv', new T.BufferAttribute(U, 2)); const o = new T.Mesh(geo, mat); o.castShadow = cs; o.receiveShadow = true; o.renderOrder = ro; out.add(o); }
    out.position.copy(g.position); out.quaternion.copy(g.quaternion); out.scale.copy(g.scale); g.traverse(o => o.isMesh && o.geometry.dispose()); return out;
  }
  const v2 = q => new T.Vector2(q[0], q[1]);
  // half of a turned part standing on y, sawn through so the cut faces the viewer. outer and inner are [radius, y] lists, bottom to top
  function half(outer, inner, mat, cut = mat, seg = 22) {
    const P = [...outer, ...inner.slice().reverse()], g = new T.Group(); g.add(mesh(new T.LatheGeometry([...P, P[0]].map(v2), seg, Math.PI / 2, Math.PI), mat));
    for (const s of [1, -1]) { const h = new T.Shape(P.map(q => new T.Vector2(q[0] * s, q[1]))), c = mesh(new T.ShapeGeometry(h), cut); c.position.z = 0.01; g.add(c); } return g;
  }
  // a cast housing with its front sawn off: a back wall, a rim, and bolts round the rim
  function casing(pts, z0, z1, t, mat, bolt, step = 7) {
    const g = new T.Group(), rim = poly(pts), inn = inset(pts, t); rim.holes.push(poly(inn, T.Path)); g.add(slab(poly(pts), z0, z0 + t, mat, 0.5), slab(rim, z0 + t * 0.6, z1, mat, 0.35));
    if (bolt) { const mid = inset(pts, t / 2); mid.forEach((p, i) => { const q = mid[(i + 1) % mid.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.round(L / step)); for (let k = 0; k < n; k++) { const u = (k + 0.5) / n; g.add(at(rod(Math.min(0.75, t * 0.42), 0.9, bolt, 'z', 0.15, 6), p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u, z1 + 0.2)); } }); } return g;
  }
  // a gear with a toothed rim, a thinner web and a hub, joined into one piece
  function cog(teeth, m, w, mat, o = {}) {
    const rp = m * teeth / 2, ri = rp - m * 1.05, big = ri > 4.2, g = new T.Group();
    if (!big) g.add(gear(teeth, m, w, mat, { helix: o.helix })); else { const t = ri - Math.max(1, m * 1.6), hub = o.hub || Math.max(1.8, rp * 0.3); g.add(gear(teeth, m, w, mat, { helix: o.helix, bore: t })); const web = ring(t + 0.2); web.holes.push(ring(1, T.Path)); const n = o.holes || 0, rm = (t + hub) / 2, rh = (t - hub) * 0.32; for (let i = 0; i < n; i++) web.holes.push(ring(rh, T.Path, rm * Math.cos(i * TAU / n), rm * Math.sin(i * TAU / n))); g.add(slab(web, -w * 0.2, w * 0.2, mat, 0.1, 10), rod(hub, w * 1.02, mat, 'z', 0.2, 20)); }
    const b = bake(g); b.userData.rp = rp; return b;
  }
  // flames, drawn by a small shader and banded like cut paper. set(time, strength)
  function flames(w, h) {
    const u = { t: { value: 0 }, p: { value: 0.4 }, s: { value: Math.random() * 9 } }, mat = new T.ShaderMaterial({ uniforms: u, transparent: true, side: 2, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'uniform float t,p,s;varying vec2 v;float h(vec2 q){return fract(sin(dot(q,vec2(12.9898,78.233)))*4375.85);}float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}void main(){float y=v.y/(.4+.6*p),e=smoothstep(0.,.05,v.x)*smoothstep(1.,.95,v.x);float a=n(vec2(v.x*6.+s,v.y*2.6-t*1.9))*.66+n(vec2(v.x*13.+s,v.y*5.-t*3.1))*.34;float f=(a*1.35+.16-y)*e;if(f<.07)discard;vec3 c=f<.2?vec3(.87,.24,.07):f<.38?vec3(.97,.48,.1):f<.6?vec3(1.,.74,.2):vec3(1.,.92,.6);gl_FragColor=vec4(c,1.);}' });
    const o = new T.Mesh(new T.PlaneGeometry(w, h).translate(0, h / 2, 0), mat); o.userData.set = (t, p) => { u.t.value = t % 600; u.p.value = p; }; return o;
  }

  /* ---------- beads that travel along a path: steam, air, electricity ---------- */
  class Beads {
    constructor(curve, n, r, mat) {
      this.curve = curve; this.n = n; this.mesh = new T.InstancedMesh(new T.SphereGeometry(r, 12, 10), mat, n);
      this.mesh.frustumCulled = false; this.o = new T.Object3D(); this.set(0, 0);
    }
    set(phase, size = 1, jitter = 0) {
      for (let i = 0; i < this.n; i++) {
        const u = (((i / this.n + phase) % 1) + 1) % 1, p = this.curve.getPointAt(u);
        if (jitter) { p.x += Math.sin(i * 12.9 + u * 7) * jitter; p.z += Math.cos(i * 7.3 + u * 5) * jitter; }
        this.o.position.copy(p); this.o.scale.setScalar(Math.max(0.0001, size * Math.min(1, u * 9, (1 - u) * 9)));
        this.o.updateMatrix(); this.mesh.setMatrixAt(i, this.o.matrix);
      }
      this.mesh.instanceMatrix.needsUpdate = true; this.mesh.visible = size > 0.01;
    }
  }

  // pale marks that run round a closed outline, so a belt or a chain can be seen moving
  class Runner {
    constructor(shape, n, w, mat, len = 1, t = 0.34) { const q = shape.getPoints(24).filter((a, i, l) => !i || a.distanceTo(l[i - 1]) > 1e-4); if (q[0].distanceTo(q[q.length - 1]) < 1e-3) q.pop(); this.q = q; this.at = [0]; for (let i = 0; i < q.length; i++) this.at.push(this.at[i] + q[i].distanceTo(q[(i + 1) % q.length])); this.L = this.at[q.length]; this.n = n; this.mesh = new T.InstancedMesh(new T.BoxGeometry(len, t, w), mat, n); this.mesh.frustumCulled = false; this.o = new T.Object3D(); this.set(0); }
    set(d) { for (let k = 0; k < this.n; k++) { const u = ((d + k * this.L / this.n) % this.L + this.L) % this.L; let i = 0; while (this.at[i + 1] < u) i++; const a = this.q[i], b = this.q[(i + 1) % this.q.length], f = (u - this.at[i]) / (this.at[i + 1] - this.at[i]); this.o.position.set(a.x + (b.x - a.x) * f, a.y + (b.y - a.y) * f, 0); this.o.rotation.z = Math.atan2(b.y - a.y, b.x - a.x); this.o.updateMatrix(); this.mesh.setMatrixAt(k, this.o.matrix); } this.mesh.instanceMatrix.needsUpdate = true; }
  }

  /* ---------- cotton-ball puffs that grow, drift and shrink away ---------- */
  class Puffs {
    constructor(n, mat) { this.p = []; this.group = new T.Group(); const g = new T.IcosahedronGeometry(1, 3);
      for (let i = 0; i < n; i++) { const m = new T.Mesh(g, mat); m.visible = false; this.group.add(m); this.p.push({ m, a: 9 }); } this.i = 0; }
    emit(x, y, z, o = {}) { const n = o.n || 3;
      for (let k = 0; k < n; k++) { const q = this.p[this.i = (this.i + 1) % this.p.length];
        q.a = -k * 0.05; q.life = (o.life || 1.5) * (0.8 + 0.4 * Math.random()); q.r = (o.r || 6) * (0.7 + 0.5 * Math.random());
        q.m.position.set(x, y, z); q.vx = (o.vx || 0) + (Math.random() - 0.5) * 9; q.vy = (o.vy || 30) * (0.8 + 0.4 * Math.random()); q.vz = (Math.random() - 0.5) * 6; } }
    step(dt) { for (const q of this.p) { if (q.a >= (q.life || 0)) { q.m.visible = false; continue; }
      q.a += dt; const u = Math.max(0, q.a / q.life); q.m.visible = q.a > 0;
      q.m.position.x += q.vx * dt; q.m.position.y += q.vy * dt * (1 - 0.6 * u); q.m.position.z += q.vz * dt;
      q.m.scale.setScalar(Math.max(0.001, q.r * Math.sin(Math.PI * Math.min(1, 0.12 + u * 0.88)))); } }
  }

  /* ---------- crank and slider, the one piece of maths all three machines share ---------- */
  // height of the piston pin above the crank centre, for crank angle a measured from top dead centre
  const slider = (a, r, l) => r * Math.cos(a) + Math.sqrt(l * l - (r * Math.sin(a)) ** 2);

  // place a part (built along +x from its own origin) from point a to point b in the xy plane
  function aim(o, ax, ay, bx, by) { o.position.x = ax; o.position.y = ay; o.rotation.z = Math.atan2(by - ay, bx - ax); }
  // connecting rod in the xy plane, length l, from (0,0) to (l,0)
  function conrod(l, r1, r2, t, mat) {
    const w = Math.min(r1, r2) * 0.62, s = new T.Shape();
    s.absarc(0, 0, r1, Math.asin(w / r1), TAU - Math.asin(w / r1), false); s.absarc(l, 0, r2, Math.PI + Math.asin(w / r2), Math.PI * 3 - Math.asin(w / r2), false); s.closePath();
    return slab(s, -t / 2, t / 2, mat, Math.min(0.5, t / 4), 12);
  }

  const mix = (a, b, t) => a + (b - a) * t, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const ease = t => t * t * (3 - 2 * t);
  const near = (cur, to, rate, dt) => to + (cur - to) * Math.exp(-rate * dt);
  return { T, TAU, initTextures, xray, clear, wood, paint, steel, glow, stripes, poly, rect, ring, slab, mesh, box, turned, rod, tube, gear, group, at, wheel, carWheel, trainWheel, inset, bevelGear, metal, bake, half, casing, cog, flames, spring, loop, Beads, Runner, Puffs, slider, aim, conrod, mix, clamp, ease, near };
})();
if (typeof module !== 'undefined') module.exports = Kit;
