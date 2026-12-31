/* What makes it go: the stage, the touch, and the grown-up's panel. */
{
const T = THREE, K = Kit, { mix, clamp, near, ease } = K, $ = id => document.getElementById(id), TAU = Math.PI * 2;
const KEY = 'whatgoes:', store = { get(k, d) { try { const v = localStorage.getItem(KEY + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(KEY + k, JSON.stringify(v)); } catch (e) {} } };
const COLOURS = [['Red', '#d8392b'], ['Yellow', '#f4b81f'], ['Blue', '#2467b8'], ['Green', '#2f8a50'], ['White', '#f6f3ea'], ['Black', '#2b3036'], ['Orange', '#ec7a22'], ['Bare wood', '#e3b87c']];
const FIELD = { car: '#8accea', steam: '#f4b9bd', diesel: '#a5d9bb', parts: '#c9c7ec' };
const SPEED = {  // wheel and engine speeds, radians a second, at each stage
  car: { ph: [2.9, 1.5, 0.92, 0.34], th: [16.9, 8.76, 5.37, 1.99] },
  steam: { ph: [3.3, 1.9, 1.4, 1.2], th: [0, 0, 0, 0] },
  diesel: { ph: [3.6, 1.9, 1.25, 0.7], th: [12, 9, 6.5, 2.3] }
};
const st = Object.assign({ toy: 'car', stage: 0, cut: 0, slow: false, sound: true, names: true, mins: 3, ppm: 0, real: false, len: { car: 11, steam: 9, diesel: 9 }, shape: 'car', part: 'gears', colour: { car: '', steam: '', diesel: '' } }, store.get('state2', {}));
if (!st.ppm) st.ppm = 96 / 25.4 * (devicePixelRatio >= 2 && Math.min(screen.width, screen.height) < 600 ? 1.65 : 1);
const save = () => store.set('state2', st);
Sound.on = st.sound;

/* ---------- stage ---------- */
const stage = $('stage'), canvas = $('gl'); let R;
try { R = new T.WebGLRenderer({ canvas, antialias: true, alpha: true }); } catch (e) { const m = document.createElement('p'); m.textContent = 'This browser cannot draw 3D, so the toys cannot appear. Try a current version of Chrome or Safari.'; m.style.cssText = 'position:absolute;inset:90px 24px auto;font-weight:700;font-size:20px'; stage.append(m); throw e; }
R.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.toneMapping = T.NoToneMapping;
K.initTextures();
const scene = new T.Scene(), cam = new T.OrthographicCamera(-1, 1, 1, -1, 1, 3000), cs = { x: 0, y: 40, z: 0, s: 2, az: 0.4, el: 0.35 };
{ // a soft room for the paint to reflect
  const e = new T.Scene(), b = (c, i, w, h, x, y, z) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m); };
  e.background = new T.Color('#b9b6b0'); b('#fff', 5, 9, 5, -4, 9, 5); b('#fff', 2.2, 4, 9, 11, 3, 2); b('#8d8a84', 1, 30, 30, 0, -8, 0);
  const p = new T.PMREMGenerator(R); scene.environment = p.fromScene(e, 0.035).texture;
}
const sun = new T.DirectionalLight('#fff6e8', 1.75); sun.position.set(-120, 260, 210); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -230, right: 230, top: 230, bottom: -190, near: 10, far: 800 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.5; sun.shadow.radius = 5;
scene.add(sun, sun.target, new T.HemisphereLight('#ffffff', '#cfc4b4', 0.55));
const floor = new T.Mesh(new T.PlaneGeometry(6000, 6000), new T.ShadowMaterial({ opacity: 0.2 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
const wall = new T.Mesh(new T.PlaneGeometry(4000, 4000), new T.ShadowMaterial({ opacity: 0.13 })); wall.position.z = -30; wall.receiveShadow = true; wall.visible = false; scene.add(wall);

/* ---------- ground: a painted road, or wooden track ---------- */
const SEG = 144, road = new T.Group(), track = new T.Group();
{ const strip = new T.Mesh(new T.PlaneGeometry(4000, 116), new T.MeshBasicMaterial({ color: '#5fa9cb' })); strip.rotation.x = -Math.PI / 2; strip.position.y = 0.05; const sh = new T.Mesh(strip.geometry, floor.material); sh.rotation.x = -Math.PI / 2; sh.position.y = 0.2; sh.receiveShadow = true; road.add(strip, sh);
  const dash = new T.Group(); for (let i = -9; i <= 9; i++) for (const k of [0, 72]) { const d = K.slab(K.rect(-14, -2.4, 14, 2.4, 2.4), 0, 0.5, new T.MeshBasicMaterial({ color: '#d9eff9' }), 0); d.rotation.x = -Math.PI / 2; d.position.set(i * SEG + k, 0.1, 0); d.castShadow = false; dash.add(d); } road.add(dash); road.userData = dash;
  const wm = K.wood(); wm.map = wm.map.clone(); wm.map.rotation = Math.PI / 2; wm.map.repeat.set(1 / 60, 1 / 130); wm.map.needsUpdate = true;
  const g = (z, y) => [z, y, 0.6], prof = K.poly([[-46, -13, 2], [46, -13, 2], [46, 2.5, 2], g(37.5, 2.5), g(37, -1.5), g(25, -1.5), g(24.5, 2.5), g(-24.5, 2.5), g(-25, -1.5), g(-37, -1.5), g(-37.5, 2.5), [-46, 2.5, 2]].reverse());
  const geo = new T.ExtrudeGeometry(prof, { depth: SEG - 1.4, bevelEnabled: false }).rotateY(Math.PI / 2), pegG = new T.RingGeometry(8.4, 9.4, 40).rotateX(-Math.PI / 2), pm = new T.MeshBasicMaterial({ color: '#b98548' });
  const tr = new T.Group(); for (let i = -9; i <= 9; i++) { const p = new T.Mesh(geo, wm); p.position.x = i * SEG; p.receiveShadow = p.castShadow = true; const q = new T.Mesh(pegG, pm); q.position.set(i * SEG + 11, 2.62, 0); tr.add(p, q); } track.add(tr); track.userData = tr; }
scene.add(road, track);
const shelf = K.slab(K.rect(-100, -9, 100, 0, 3), -46, 46, K.wood(), 1.4); shelf.visible = false; scene.add(shelf);

/* ---------- toys ---------- */
const toys = {}, big = {}, holder = new T.Group(), bigHolder = new T.Group(); partHolder = new T.Group(); scene.add(holder, bigHolder, partHolder);
function build(k) { if (toys[k]) { holder.remove(toys[k].root); toys[k].root.traverse(o => o.geometry && o.geometry.dispose()); }
  const c = st.colour[k]; toys[k] = k === 'car' ? Machines.car({ shape: st.shape, color: c }) : k === 'steam' ? Machines.steam({ color: c }) : Machines.diesel({ color: c }); toys[k].root.visible = false; holder.add(toys[k].root); }
['car', 'steam', 'diesel'].forEach(build);
big.car = Big.cylinder(); big.boxer = Big.boxer(); big.axle = Big.axle(); big.steam = Big.steamer(); big.diesel = Big.electric(); Object.values(big).forEach(b => { b.g.visible = false; bigHolder.add(b.g); });

const sim = { th: 0, ph: 0, wE: 0, wW: 0, x: 0, open: 0, detail: 0, out: 0, big: 0, power: 0, current: 0, flow: 0, t: 0, dt: 0, held: false, coast: 0, flip: 0, given: false, playT: 0, quiet: 0, popN: 0, travel: true, bend: 0, az: 0, el: 0, lift: 0, build: null };
// ways to look at it: [round, up], in radians. A drag sets its own
const VIEWS = { Side: [0, 0.1], Top: [0, 1.36], Front: [1.22, 0.3], Back: [-1.22, 0.3] };
let out = false, flipped = false, view = null, bare = false, buildTo = 0, W = 1, H = 1, dirty = 3;
let find = null; const small = () => st.toy === 'parts', part = () => { const q = Simple.get(st.part); if (!q.g.parent) { partHolder.add(q.g); q.low = new T.Box3().setFromObject(q.g).min.y; } return q; };
const cur = () => toys[st.toy], rear6 = () => st.toy === 'car' && !!(Machines.CARS[st.shape] || Machines.CARS.car).rear6, bigKey = () => st.toy !== 'car' ? st.toy : st.cut ? 'axle' : rear6() ? 'boxer' : 'car', bigNow = () => big[bigKey()], words = () => small() ? WORDS.parts : st.stage === 3 ? WORDS[bigKey()] : rear6() && WORDS.rear.s[st.stage] ? WORDS.rear : WORDS[st.toy];

/* ---------- pictures for the toy buttons, taken from the models themselves ---------- */
const shots = {};
function snap(k, view) {
  const keep = [road.visible, track.visible, floor.visible, wall.visible, shelf.visible], vis = Object.keys(toys).map(q => toys[q].root.visible), bv = bigHolder.visible;
  road.visible = track.visible = floor.visible = wall.visible = shelf.visible = bigHolder.visible = false; Object.keys(toys).forEach(q => { toys[q].root.visible = q === k; });
  const t = toys[k], p0 = t.root.position.clone(), s0 = t.root.scale.x; t.root.position.set(0, 0, 0); t.root.scale.setScalar(1); t.update({ ...sim, th: 0.6, ph: 0.4, open: 0, detail: 0, out: 0, power: 0, current: 0, dt: 0, lift: 0, build: null, az: 0.5, el: 0.36, solid: 0, tyres: 0 });
  const pr = R.getPixelRatio(); R.setPixelRatio(1); R.setSize(view ? 840 : 420, view ? 600 : 300, false); const w = Math.max(t.len * 1.32, (t.ext[1] - t.ext[0]) * 1.1); Object.assign(cam, { left: -w / 2, right: w / 2, top: w * 0.357, bottom: -w * 0.357 }); aimCam((t.ext[0] + t.ext[1]) / 2, t.h * 0.47, ...(view || [0.5, 0.36])); R.render(scene, cam); shots[k] = canvas.toDataURL('image/png');
  R.setPixelRatio(pr); R.setSize(W, H, false); t.root.position.copy(p0); t.root.scale.setScalar(s0); [road.visible, track.visible, floor.visible, wall.visible, shelf.visible] = keep; bigHolder.visible = bv; Object.keys(toys).forEach((q, i) => { toys[q].root.visible = vis[i]; }); dirty = 3;
}
function snapSmall(k) {
  const q = Simple.get(k), keep = [holder.visible, bigHolder.visible, road.visible, track.visible, floor.visible, wall.visible, shelf.visible], w0 = W, h0 = H, p0 = st.part, t0 = st.toy, v0 = view, pr = R.getPixelRatio(); holder.visible = bigHolder.visible = road.visible = track.visible = floor.visible = wall.visible = shelf.visible = false; partHolder.visible = true;
  st.toy = 'parts'; st.part = k; view = null; W = 180; H = 210; part(); partHolder.children.forEach(c => { c.visible = c === q.g; }); const f = frame(), sc = f.s * 1.06, y = f.y - (66 - 58) / 2 / f.s; R.setPixelRatio(1); R.setSize(180, 140, false); Object.assign(cam, { left: -90 / sc, right: 90 / sc, top: 70 / sc, bottom: -70 / sc }); aimCam(f.x, y, f.az, f.el, f.z); R.render(scene, cam); shots['p_' + k] = canvas.toDataURL('image/png');
  W = w0; H = h0; st.part = p0; st.toy = t0; view = v0; R.setPixelRatio(pr); R.setSize(W, H, false); [holder.visible, bigHolder.visible, road.visible, track.visible, floor.visible, wall.visible, shelf.visible] = keep; partHolder.visible = small(); dirty = 5;
}
function aimCam(x, y, az, el, z = 0) { const d = 900; cam.position.set(x + d * Math.sin(az) * Math.cos(el), y + d * Math.sin(el), z + d * Math.cos(az) * Math.cos(el)); cam.up.set(0, 1, 0); cam.lookAt(x, y, z); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); }

/* ---------- framing: what must be in view at each stage ---------- */
const plan = { px: 0, py: 0, ps: 1, bx: 0, by: 0 };
function frame() {
  const sm = small(), t = sm ? part() : cur(), s = sm ? 1 : st.stage, top = sim.given ? 14 : W < 700 && s < 3 ? 66 : 76, pad = 12, low = sim.given ? pad : s === 3 ? 54 : s ? 58 : pad, w = W - pad * 2, h = H - top - low;
  let f; Object.assign(plan, { px: 0, py: 0, ps: 1 });
  if (sm) f = { az: t.view[0], el: t.view[1] };
  else if (s < 3) { const e = t.ext, wide = e[1] - e[0], L = Math.max([1.4, 1.1, 1.08][s] * t.len, wide * 1.06), hh = t.h * [1.36, 1.24, 1.24][s]; f = { w: L, h: hh, x: s ? (e[0] + e[1]) / 2 : 0, y: hh / 2 - [17, 10, 14][s], az: (t.view ? t.view.az : [0.34, 0.16, 0.1])[s], el: (t.view ? t.view.el : [0.33, 0.24, 0.2])[s] }; }
  else { // the big cutaway with the little toy beside or beneath it, whichever fits larger
    const b = bigNow(), k = 0.52, tw = t.len * k, th = t.h * k, A = { w: b.w, h: b.h + th + 22 }, B = { w: b.w + tw + 20, h: Math.max(b.h, th) }, sa = Math.min(w / A.w, h / A.h), sb = Math.min(w / B.w, h / B.h); plan.ps = k;
    if (sa >= sb) { plan.bx = -b.cx; plan.by = 9 + th + 13 + b.h / 2 - b.cy; plan.px = 0; f = { w: A.w, h: A.h, x: 0, y: A.h / 2, az: 0, el: 0.1 }; }
    else { plan.bx = (tw + 20) / 2 - b.cx; plan.by = 9 + B.h / 2 - b.cy; plan.px = -(b.w + 20) / 2; f = { w: B.w, h: B.h, x: 0, y: B.h / 2 + 6, az: 0, el: 0.1 }; }
  }
  if (s > 0 && s < 3) { // whatever the angle, fit the corners of the box the toy sits in, as they fall on the screen
    if (view) { f.az = view.az; f.el = view.el; }
    const ca = Math.cos(f.az), sa = Math.sin(f.az), ce = Math.cos(f.el), se = Math.sin(f.el), X = [], Y = [], sx = (t.ext[0] + t.ext[1]) / 2, sy = (t.top || t.h * 0.94) / 2;
    for (const x of t.ext) for (const y of [0, Math.max(t.top || t.h * 0.94, out ? t.parts.pass.at[1] + t.parts.pass.rise + 24 : 0)]) for (const z of t.z || [-t.zw, t.zw]) { X.push((x - sx) * ca - z * sa); Y.push((y - sy) * ce - ((x - sx) * sa + z * ca) * se); }
    const x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y), u = (x0 + x1) / 2, v = (y0 + y1) / 2;
    f.w = (x1 - x0) * (sm ? 1.02 : 0.95); f.h = (y1 - y0) * (sm ? 1.06 : 0.96); f.x = sx + u * ca - v * sa * se; f.y = sy + v * ce; f.z = -u * sa - v * ca * se;
  }
  const eye = find && s < 3 ? WORDS.small[find].at(t) : null; if (eye) { f.w *= 0.62; f.h *= 0.62; f.x = mix(f.x, eye[0], 0.72); f.y = mix(f.y, eye[1], 0.72); f.z = mix(f.z || 0, eye[2], 0.72); }
  if (flipped && s < 3 && !sm) { f.el = -1.02; f.y = 14; f.az = 0.3; f.h = 110; f.w = t.len * 1.35; }
  let sc = Math.min(w / f.w, h / f.h); if (st.real && s < 3 && !sm) sc = st.ppm * st.len[st.toy] * 10 / t.len;
  const lift = (top - low) / 2 / sc; return { x: f.x - lift * Math.sin(f.az) * Math.sin(f.el), y: f.y + lift * Math.cos(f.el), z: (f.z || 0) - lift * Math.cos(f.az) * Math.sin(f.el), s: sc, az: f.az, el: f.el };
}
function resize() { W = Math.max(1, stage.clientWidth); H = Math.max(1, stage.clientHeight); R.setSize(W, H, false); dirty = 3; }

/* ---------- time ---------- */
let last = 0, snapView = true;
function stepSmall(dt) {
  const q = part(), s = q.s; sim.dt = dt; sim.coast = Math.max(0, sim.coast - dt); const go = sim.held || sim.coast > 0; sim.power = near(sim.power, go ? 1 : 0, go ? 7 : 5, dt); if (sim.power < 0.004) sim.power = 0;
  s.dt = dt * (st.slow ? 0.45 : 1); s.go = sim.power; const pop = s.pop; q.step(s); if (s.pop && !pop) Sound.knock(); Sound.roll(Math.min(1, Math.abs(s.roll || 0))); if (Math.abs(s.roll || 0) > 0.008) dirty = Math.max(dirty, 60);
  if (sim.given && !sim.resting && st.mins) { sim.playT += dt; if (sim.playT > st.mins * 60 && !sim.held) rest(true); }
}
function step(dt) {
  if (small()) return stepSmall(dt);
  const t = cur(), s = st.stage, sp = SPEED[st.toy], slow = st.slow ? 0.45 : 1;
  sim.dt = dt; sim.t += dt; sim.coast = Math.max(0, sim.coast - dt); const go = (sim.held || sim.coast > 0) && !sim.scrub;
  sim.open = near(sim.open, s === 0 ? 0 : 1, 5, dt); if (s === 0 && sim.open < 0.004) sim.open = 0; if (s > 0 && sim.open > 0.996) sim.open = 1;
  sim.lift = near(sim.lift, bare && s && s < 3 ? 1 : 0, 5, dt); if (sim.lift < 0.003) sim.lift = 0; if (sim.build != null) sim.build += clamp(buildTo - sim.build, -dt * 2.4, dt * 1.5);
  sim.detail = near(sim.detail, s >= 2 || sim.build != null ? 1 : 0, 5, dt); sim.out = near(sim.out, out && s === 2 ? 1 : 0, 6, dt); if (sim.out < 0.002) sim.out = 0; const cut = sim.out > 0.25;
  sim.power = near(sim.power, go ? 1 : 0, go ? 7 : 3.2, dt); if (sim.power < 0.004) sim.power = 0;
  const wantE = sp.th[s] * slow * (s === 3 && bigKey() === 'axle' ? 2.6 : 1), wantW = sp.ph[s] * slow * (s === 3 && bigKey() === 'axle' ? 2.6 : 1);
  if (st.toy === 'diesel') { sim.wE = near(sim.wE, go ? wantE : 0, go ? 3.4 : 1.7, dt); sim.wW = near(sim.wW, go && !cut ? wantW * clamp((sim.wE / wantE - 0.45) / 0.5) : 0, go ? 1.6 : 1.5, dt); }
  else if (st.toy === 'car') { sim.wE = near(sim.wE, go ? wantE : 0, go ? 5 : 2, dt); sim.wW = cut ? near(sim.wW, 0, 2.2, dt) : sim.wE / t.ratio; }
  else sim.wW = near(sim.wW, go && !cut ? wantW : 0, go ? 3.6 : 1.7, dt);
  if (s === 0 && !flipped && !go && Math.abs(sim.x) > Math.max(12, sim.half - t.len * 0.3)) sim.wW = Math.max(sim.wW, wantW * 0.9);   // never strand the toy off the screen
  if (sim.wE < 0.02 && !go) sim.wE = 0; if (sim.wW < 0.008 && !go) sim.wW = 0;
  sim.th += sim.wE * dt; sim.ph += sim.wW * dt; sim.current = st.toy === 'diesel' ? clamp(sim.wE / wantE) * (cut ? 0 : 1) : 0; sim.flow += sim.wE * dt * 0.28;
  const ds = sim.wW * dt * t.r; t.root.scale.setScalar(near(t.root.scale.x, plan.ps, 9, snapView ? 9 : dt));
  if (s === 0 && !flipped) { sim.x += ds; const e = sim.edge; if (sim.x > e) sim.x = -e; } else { sim.x = near(sim.x, 0, 6, dt); sim.scroll = (sim.scroll || 0) + ds; }
  const popN = Math.floor(sim.th / Math.PI + 0.02); if (popN !== sim.popN) { sim.popN = popN; if (sim.power > 0.15 && s > 0 && st.toy !== 'steam' && !(s === 3 && st.toy === 'car' && (st.cut || popN % 4))) Sound.putt(s === 3 ? 1.4 : 0.7, st.toy === 'diesel' ? 66 : 96); }
  Sound.roll(sim.wW * t.r / 75);
  if (sim.given && !sim.resting && st.mins) { sim.playT += dt; if (sim.playT > st.mins * 60 && !sim.held) rest(true); }
}
function draw(dt) {
  const sm = small(), t = cur(), s = st.stage, f = frame(), k = snapView ? 1e6 : turning ? 16 : 4.5;
  for (const q of ['x', 'y', 'z', 'az', 'el']) cs[q] = near(cs[q], f[q], k, dt); cs.s = Math.exp(near(Math.log(cs.s), Math.log(f.s), k, dt)); snapView = false;
  Object.assign(cam, { left: -W / 2 / cs.s, right: W / 2 / cs.s, top: H / 2 / cs.s, bottom: -H / 2 / cs.s }); aimCam(cs.x, cs.y, cs.az, cs.el, cs.z); sim.az = cs.az; sim.el = cs.el;
  partHolder.visible = sm; if (sm) { const q = part(); partHolder.children.forEach(c => { c.visible = c === q.g; }); road.visible = track.visible = wall.visible = shelf.visible = false; for (const b in big) big[b].g.visible = false; floor.visible = cs.el > 0.02; floor.position.y = q.low; R.render(scene, cam); labels(); return; }
  sim.half = W / 2 / cs.s / Math.max(0.2, Math.abs(Math.cos(cs.az))); sim.edge = sim.half + t.len / 2 + 12; if (sim.edge > 900) sim.edge = 900;
  sim.travel = s === 0; sim.beat = () => Sound.chuff(s === 3 ? 0.9 : 0.6); sim.big = near(sim.big, s === 3 ? 1 : 0, 7, dt || 0.001); if (sim.big < 0.01 && s < 3) sim.big = 0;
  t.root.position.set(plan.px + sim.x, s === 3 ? 9 : 0, 0); t.root.rotation.y = near(t.root.rotation.y, s === 3 && bigKey() === 'axle' ? -0.42 * sim.bend : 0, 5, dt || 0.03); t.update(sim);
  const under = cs.el < 0.02, b = bigNow(); road.visible = st.toy === 'car' && s < 3 && !under; track.visible = st.toy !== 'car' && s < 3 && !under; floor.visible = s < 3 && !under; floor.position.y = track.visible ? -13 : 0; wall.visible = shelf.visible = s === 3; shelf.position.set(plan.px, 8.6, 0); shelf.scale.set(t.len * plan.ps / 200 * 1.12, 1, 0.62);
  const roll = -((sim.scroll || 0) % SEG); road.userData.position.x = track.userData.position.x = roll;
  for (const q in big) big[q].g.visible = q === bigKey() && sim.big > 0.02; if (sim.big > 0.02) { b.g.position.set(plan.bx, plan.by + (1 - ease(sim.big)) * 160, 0); b.update({ th: sim.th, ph: sim.ph, current: sim.current, flow: sim.flow, bend: sim.bend, dt }); }
  R.render(scene, cam); labels();
}
function tick(now) {
  requestAnimationFrame(tick); const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now; if (sim.resting) return;
  step(dt); const moving = sim.held || sim.power > 0 || sim.wE > 0 || sim.wW > 0; if (moving) dirty = Math.max(dirty, 90); if (dirty > 0) { dirty--; draw(dt); }   // draw nothing while nothing moves
}

/* ---------- labels and beat words, for the grown-up and older children ---------- */
const tags = $('labels'), v3 = new T.Vector3(); let tagEls = [];
function makeTags() {
  tags.replaceChildren(); tagEls = []; $('beats').replaceChildren(); const w = words(), add = (cls, text, pos) => { const e = document.createElement('span'); e.className = cls; e.textContent = text; tags.append(e); tagEls.push({ e, pos, w: 0 }); };
  $('ring').hidden = !find; if (find) { add('find', WORDS.small[find].name, () => { const a = WORDS.small[find].at(cur()); return v3.set(a[0], a[1], a[2]); }); return; }
  if (small()) { if (st.names) { const q = part(); for (const g of q.tags) { const last = tagEls.length; add(g.cls, g.text(q.s), () => v3.set(...g.at(q.s))); tagEls[last].live = () => g.text(q.s); tagEls[last].side = g.side || 0; } } return; }
  if (st.stage === 2 && st.names && sim.build == null) for (const p of ['push', 'pass', 'roll']) add(p, w.names[p], () => { const q = cur().parts[p], a = q.at; return v3.set(a[0] + sim.x, a[1] + (q.rise || 0) * sim.out, a[2]); });
  if (st.stage === 3) { if (st.names) for (const k in w.labels) { const b = bigNow(), a = b.anchors[k]; add('', w.labels[k], () => v3.set(a[0], a[1], 16).add(b.g.position)); }
    w.order.forEach(i => { const e = document.createElement('b'); e.textContent = w.beats[i]; e.dataset.i = i; $('beats').append(e); }); }
}
const OFF = { push: -34, pass: 30, roll: 34, find: -72 };
function labels() {
  const used = []; for (const g of tagEls) { if (g.live) { const q = g.live(); if (q !== g.e.textContent) { g.e.textContent = q; g.w = 0; } } const p = g.pos().project(cam); if (g.e.className === 'find') $('ring').style.transform = `translate(${(p.x + 1) / 2 * W}px,${(1 - p.y) / 2 * H}px)`; g.w = g.w || g.e.offsetWidth; const hh = 32; let x = (p.x + 1) / 2 * W, y = (1 - p.y) / 2 * H + (small() ? 0 : g.e.className === 'pass' && sim.out > 0.5 ? -40 : OFF[g.e.className] || 0); x += (g.side || 0) * (g.w / 2 + 4); x = clamp(x, g.w / 2 + 6, W - g.w / 2 - 6); y = clamp(y, sim.given ? 20 : 92, H - 76);
    for (const u of used) if (Math.abs(u.x - x) < (u.w + g.w) / 2 + 4 && Math.abs(u.y - y) < hh) y = y >= u.y && u.y + hh <= H - 22 ? u.y + hh : u.y - hh; used.push({ x, y, w: g.w }); g.e.style.transform = `translate(${x - g.w / 2}px,${y - hh / 2}px)`; }
  if (st.stage === 3 && !small()) { const b = bigNow(), n = b.step; for (const e of $('beats').children) e.classList.toggle('on', st.toy === 'diesel' ? sim.current > 0.05 : +e.dataset.i === n); }
}

/* ---------- touch: anywhere on the stage makes it go ---------- */
const pts = new Map(); let turning = false;
stage.addEventListener('pointerdown', e => { if (e.target.closest('button,#rest,#views')) return; e.preventDefault(); Sound.wake(); pts.set(e.pointerId, [e.clientX, e.clientX, e.clientY, e.clientY]); sim.held = true; sim.coast = st.stage ? 1.3 : 0.55; dirty = 90; });
stage.addEventListener('pointermove', e => { const p = pts.get(e.pointerId); if (!p) return; const d = e.clientX - p[1], dy = e.clientY - p[3]; p[1] = e.clientX; p[3] = e.clientY;
  if ((small() || st.stage === 1 || st.stage === 2) && pts.size === 1 && (turning || Math.hypot(e.clientX - p[0], e.clientY - p[2]) > 16)) { if (!turning) { view = { az: cs.az, el: cs.el }; turning = true; } view.az -= d * 0.0085; view.el = clamp(view.el + dy * 0.007, 0.04, 1.4); dirty = 90; if (view.name) { delete view.name; } chips(); }
  if (st.stage === 3 && !small() && (sim.scrub || Math.abs(e.clientX - p[0]) > 14)) { sim.scrub = true; sim.coast = 0; const a = d * 0.022, t = cur(); if (st.toy === 'car') { const q = st.cut ? a * t.ratio * 0.6 : a; sim.th = Math.max(0, sim.th + q); sim.ph = sim.th / t.ratio; } else if (st.toy === 'steam') sim.ph += a * 0.7; else { sim.th += a; sim.ph += a * 0.35; sim.current = 1; sim.flow += a * 0.28; } sim.power = Math.max(sim.power, 0.4); dirty = 90; } });
const lift = e => { pts.delete(e.pointerId); if (!pts.size) { sim.held = false; sim.scrub = turning = false; } }; addEventListener('pointerup', lift); addEventListener('pointercancel', lift); addEventListener('blur', () => { pts.clear(); sim.held = sim.scrub = turning = false; });
stage.addEventListener('contextmenu', e => e.preventDefault()); addEventListener('dblclick', e => e.preventDefault());
addEventListener('keydown', e => { if (e.code === 'Space' && !e.repeat && !e.target.closest('button,input,dialog')) { e.preventDefault(); Sound.wake(); sim.held = true; sim.coast = 1.3; dirty = 90; } }); addEventListener('keyup', e => { if (e.code === 'Space') sim.held = false; });

/* ---------- ways to look, and building it up piece by piece ---------- */
const same = (a, b) => Math.abs(Math.sin((a - b) / 2)) < 0.02;
function look(name) { const v = VIEWS[name], on = view && view.name === name; view = on || !v ? null : { az: cs.az + Math.atan2(Math.sin(v[0] - cs.az), Math.cos(v[0] - cs.az)), el: v[1], name }; if (!view) cs.az = Math.atan2(Math.sin(cs.az), Math.cos(cs.az)); dirty = 120; Sound.wake(); chips(); }
function chips() {
  const v = $('views'), s = small() ? 9 : st.stage, key = [s, st.part, find, small() && part().s.pick, st.toy, view && view.name, bare, buildTo, sim.build == null, sim.given].join(); if (v.dataset.k === key) return; v.dataset.k = key; const add = (text, on, fn, cls = '') => v.append(el('button', text, { on: fn, class: cls, ...(on === null ? {} : { 'aria-pressed': !!on }) })); v.replaceChildren(); if (!s || s === 3) return;
  if (s === 9) { const q = part(); q.chips.forEach((c, i) => add(W < 520 && c.length > 13 ? c.replace('Pivot near the load', 'Near the load').replace('Spring and damper', 'Both') : c, q.s.pick === i, () => { q.s.pick = i; q.s.tapped = true; Sound.wake(); Sound.knock(); dirty = 200; chips(); makeTags(); panel(); })); return; }
  if (find) { const k = find; add(`Back to the ${WORDS.small[k].name.toLowerCase()}`, null, () => pickPart(k), 'main'); }
  const n = cur().layers.length; if (sim.build != null) { add('Back', null, () => stepBuild(-1), buildTo > 1 ? '' : 'off'); v.append(el('span', `${buildTo} of ${n}`, { class: 'count' })); add(buildTo < n ? 'Next piece' : 'Start again', null, () => stepBuild(1), 'main'); add('Finish', null, () => stepBuild(0)); return; }
  if (!find) for (const k in VIEWS) add(k, view && view.name === k, () => look(k)); if (!find) add('Body', !bare, () => { bare = !bare; Sound.wake(); Sound.knock(); dirty = 120; chips(); });
}
function stepBuild(d) { const n = cur().layers.length; Sound.wake(); Sound.knock(); dirty = 200; if (!d) { sim.build = null; buildTo = 0; } else if (sim.build == null) { sim.build = 0; buildTo = 1; bare = false; out = false; } else if (d > 0 && buildTo === n) { sim.build = 0; buildTo = 1; } else buildTo = clamp(buildTo + d, 1, n); makeTags(); chips(); panel(); }

/* ---------- the grown-up's panel ---------- */
const el = (tag, text, o = {}) => { const e = document.createElement(tag); if (text) e.textContent = text; for (const k in o) k === 'on' ? e.addEventListener('click', o.on) : e.setAttribute(k, o[k]); return e; };
function panel() {
  document.body.dataset.toy = st.toy; const w = words(), c = w.s[st.stage];
  $('toys').replaceChildren(...Object.keys(toys).map(k => { const b = el('button', '', { 'aria-pressed': k === st.toy, 'aria-label': WORDS[k].name, on: () => pickToy(k) }), i = el('img', '', { src: shots[k], alt: '' }); b.append(i); return b; }), (() => { const b = el('button', '', { 'aria-pressed': small(), 'aria-label': 'Small machines', on: () => pickPart(st.part) }); b.append(el('img', '', { src: shots.parts, alt: '' })); return b; })());
  $('steps').classList.toggle('small', small()); if (small()) return panelSmall();
  $('steps').replaceChildren(...STAGES.map((s, i) => { const b = el('button', s.name, { 'aria-pressed': i === st.stage, on: () => pickStage(i) }); const a = el('small', $('panel').clientWidth < 460 ? s.short : s.age); b.append(a); return b; }));
  put('first', 'With the toy first.', c.first); $('say').className = c.say.join('').length < 26 ? 'line' : ''; $('say').replaceChildren(...c.say.map(x => el('span', x))); put('know', 'For you.', c.know); if (sim.build != null) { const q = WORDS.build(cur())[buildTo - 1]; put('first', `Piece ${buildTo}.`, q[1]); $('say').className = 'line'; $('say').replaceChildren(el('span', q[0])); put('know', 'For you.', q[2]); }
  const T2 = []; if (find) { const q = WORDS.small[find]; put('first', q.name + '.', q.where(cur())); $('say').className = 'line'; $('say').replaceChildren(el('span', 'Here it is in the car.')); put('know', 'For you.', 'Touch and hold to make the car go, and drag to look at it from another side.'); $('tools').replaceChildren(tg(`Back to the ${q.name.toLowerCase()}`, null, () => pickPart(find), 'main'), tg('Look round the whole car', null, () => settle())); return; }
  if (st.stage === 1 || st.stage === 2) T2.push(tg(sim.build == null ? 'Build it up' : 'Stop building', null, () => stepBuild(sim.build == null ? 1 : 0), st.stage === 1 ? 'main' : ''));
  if (st.stage === 2 && sim.build == null) T2.push(tg(out ? `Put the ${w.take} back` : `Take the ${w.take} out`, null, () => { out = !out; bare = out; chips(); Sound.wake(); Sound.knock(); dirty = 120; panel(); }, 'main'));
  if (st.stage === 3 && st.toy === 'car') T2.push(tg(st.cut ? (rear6() ? 'Show the cylinders' : 'Show one cylinder') : 'Show the back axle', null, () => { st.cut = st.cut ? 0 : 1; sim.bend = 0; sim.big = 0.3; Sound.wake(); Sound.knock(); settle(); }, 'main'));
  if (st.stage === 3 && bigKey() === 'axle') T2.push(tg(sim.bend ? 'Go straight' : 'Go round a bend', null, () => { sim.bend = sim.bend ? 0 : 1; Sound.wake(); dirty = 160; panel(); }, 'main'));
  if (st.stage === 0) T2.push(tg('Turn it over', flipped, () => { flipped = !flipped; dirty = 120; panel(); }));
  T2.push(tg('See the real one', null, () => { real(); $('dReal').showModal(); $('dReal').scrollTop = 0; }), tg('Match your toy', null, () => { match(); $('dMatch').showModal(); }));
  T2.push(tg('Slower', st.slow, () => { st.slow = !st.slow; save(); panel(); }));
  if (st.stage < 3) T2.push(tg('Real size', st.real, () => { size(); $('dSize').showModal(); }));
  if (st.stage > 1) T2.push(tg('Names', st.names, () => { st.names = !st.names; save(); makeTags(); dirty = 5; panel(); }));
  T2.push(tg('Sound', st.sound, () => { st.sound = Sound.on = !st.sound; if (st.sound) Sound.wake(); save(); panel(); }), tg('Using this together', null, () => { mins(); $('dAbout').showModal(); }));
  $('tools').replaceChildren(...T2); $('restimg').src = shots[st.toy];
}
const put = (id, lead, text) => { const p = $(id); p.replaceChildren(el('b', lead + ' '), document.createTextNode(text)); };
const tg = (text, on, fn, cls) => { const b = el('button', text, { on: fn }); if (on !== null) b.setAttribute('aria-pressed', !!on); if (cls) b.className = cls; return b; };
function panelSmall() {
  if (!shots['p_' + Simple.ORDER[0]]) Simple.ORDER.forEach(snapSmall);
  const w = WORDS.small[st.part], q = part(); $('steps').replaceChildren(...Simple.ORDER.map(k => { const b = el('button', '', { 'aria-pressed': k === st.part, on: () => pickPart(k) }); b.append(el('img', '', { src: shots['p_' + k], alt: '' }), el('span', WORDS.small[k].name)); return b; }));
  put('first', 'Try it for real first.', w.first); const say = w.say[q.s.pick]; $('say').className = say.join('').length < 26 ? 'line' : ''; $('say').replaceChildren(...say.map(x => el('span', x))); put('know', 'For you.', w.know);
  $('tools').replaceChildren(tg('Where is it in the car?', null, showIn, 'main'), tg('Slower', st.slow, () => { st.slow = !st.slow; save(); panel(); }), tg('Names', st.names, () => { st.names = !st.names; save(); makeTags(); dirty = 5; panel(); }), tg('Sound', st.sound, () => { st.sound = Sound.on = !st.sound; if (st.sound) Sound.wake(); save(); panel(); }), tg('Using this together', null, () => { mins(); $('dAbout').showModal(); })); $('restimg').src = shots['p_' + st.part];
}
function pickPart(k) { const was = small(); find = null; if (was && k === st.part) return; st.toy = 'parts'; st.part = k; sim.power = 0; sim.coast = 0; settle(); if (!was) snapView = true; Sound.wake(); Sound.knock(); }
// jump to the car and point at the same part there
function showIn() { const k = st.part; st.toy = 'car'; st.stage = 2; Object.assign(sim, { x: 0, wE: 0, wW: 0, power: 0, out: 0, big: 0, open: 1, detail: 1 }); settle(k); snapView = true; Sound.wake(); Sound.knock(); }
function settle(at = null) { find = at; bare = !!at; sim.solid = at && /spring|brake|steering|wheel|screw/.test(at) ? 1 : 0; sim.tyres = at && /wheel|screw/.test(at) ? 1 : 0; out = false; flipped = false; view = null; sim.build = null; buildTo = 0; cs.az = Math.atan2(Math.sin(cs.az), Math.cos(cs.az)); sim.held = false; sim.coast = 0; dirty = 150; Object.keys(toys).forEach(k => { toys[k].root.visible = k === st.toy; }); makeTags(); chips(); panel(); save(); resize(); }
function pickToy(k) { if (k === st.toy && !find) return; find = null; if (small()) snapView = true; st.toy = k; Object.assign(sim, { x: 0, wE: 0, wW: 0, power: 0, current: 0, out: 0, big: st.stage === 3 ? 0.3 : 0 }); settle(); Sound.wake(); Sound.knock(); }
function pickStage(i) { if (i === st.stage && !find) return; find = null; st.stage = i; settle(); Sound.wake(); Sound.knock(); }
function match() {
  const re = () => { build(st.toy); snap(st.toy); settle(); match(); };
  $('shapes').replaceChildren(...(st.toy === 'car' ? [el('h3', 'Shape'), (() => { const d = el('div', '', { class: 'pick' }); for (const k in Machines.CARS) d.append(el('button', Machines.CARS[k].name, { 'aria-pressed': st.shape === k, on: () => { st.shape = k; re(); } })); return d; })(), ...((Machines.CARS[st.shape] || {}).note ? [el('p', Machines.CARS[st.shape].note)] : [])] : []));
  const d = el('div', '', { class: 'pick sw' }); d.append(el('button', 'As sold', { class: 'txt', 'aria-pressed': !st.colour[st.toy], on: () => { st.colour[st.toy] = ''; re(); } })); for (const [n, c] of COLOURS) { const b = el('button', '', { 'aria-label': n, title: n, 'aria-pressed': st.colour[st.toy] === c, on: () => { st.colour[st.toy] = c; re(); } }); b.style.background = c; if (n === 'White') b.style.border = '2px solid #cfd6da'; d.append(b); } $('colours').replaceChildren(el('h3', 'Main colour'), d);
}
// photographs, numbers, recordings and links for the real machine. Everything shown here is stored with the page; links open other sites
let clip = null; const hush = () => { if (clip) { clip.pause(); clip = null; } };
function real() {
  hush(); const r = REAL[st.toy === 'car' ? (rear6() ? 'rear' : 'car') : st.toy], a = (t, u) => el('a', t, { href: u, target: '_blank', rel: 'noopener' }), box = $('realBody'); $('realName').textContent = r.name;
  box.replaceChildren(el('p', r.intro), ...r.photos.map(p => { const f = el('figure'), c = el('figcaption', p.say + ' '), k = el('small', (p.src ? 'Photo: ' : 'See the photo by ') + p.by + ', '); k.append(a(p.licence, p.url)); c.append(k); const im = p.src && el('img', '', { src: 'media/' + p.src, alt: p.alt }); f.append(...(p.src ? [im] : []), c); return f; }));
  if (r.sounds.length) box.append(el('h3', 'Hear it')); for (const q of r.sounds) { const d = el('div', '', { class: 'hear' }), b = el('button', 'Play', { class: 'btn', on: () => { const was = clip && b.textContent === 'Stop'; hush(); box.querySelectorAll('.hear .btn').forEach(x => { x.textContent = 'Play'; }); if (was) return; clip = new Audio('media/' + q.src); clip.volume = 0.6; clip.onended = () => { b.textContent = 'Play'; }; clip.play().catch(() => { b.textContent = 'Play'; }); b.textContent = 'Stop'; } }), t = el('span', q.say + ' '), k = el('small', (q.src ? 'Recording: ' : 'Listen on Wikimedia Commons, ') + q.by + ', '); k.append(a(q.licence, q.url)); t.append(k); d.append(...(q.src ? [b] : []), t); box.append(d); }
  box.append(el('h3', 'In numbers'), (() => { const d = el('dl'); for (const [k, v] of r.facts) d.append(el('dt', k), el('dd', v)); return d; })(), el('h3', 'Watch and read'), (() => { const u = el('ul'); for (const [t, h, n] of r.links) { const li = el('li'); li.append(a(t, h), document.createTextNode(' ' + n)); u.append(li); } return u; })(), el('p', r.model));
}
$('dReal').addEventListener('close', hush);
function size() { const b = $('cardbox'); $('ppm').value = st.ppm; $('len').value = st.len[st.toy]; const paintBox = () => { b.style.width = 85.6 * st.ppm + 'px'; b.style.height = 54 * st.ppm + 'px'; $('sizeOn').textContent = st.real ? 'Fit the screen again' : 'Show it at real size'; }; paintBox();
  $('ppm').oninput = e => { st.ppm = +e.target.value; paintBox(); save(); dirty = 90; }; $('len').oninput = e => { const v = +e.target.value; if (v >= 4 && v <= 30) { st.len[st.toy] = v; save(); dirty = 90; } }; $('sizeOn').onclick = () => { st.real = !st.real; save(); $('dSize').close(); panel(); dirty = 120; }; }
function mins() { $('mins').replaceChildren(...[2, 3, 5, 10].map(n => el('button', n + ' minutes', { 'aria-pressed': st.mins === n, on: () => { st.mins = n; save(); mins(); } }))); }
document.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', () => b.closest('dialog').close()));

/* ---------- handing over, and resting ---------- */
function give(v) { sim.given = v; sim.playT = 0; document.body.classList.toggle('given', v); if (v && document.documentElement.requestFullscreen) { try { document.documentElement.requestFullscreen().catch(() => {}); } catch (e) {} } else if (!v && document.fullscreenElement) document.exitFullscreen().catch(() => {}); resize(); dirty = 120; }
function rest(v) { sim.resting = v; document.body.classList.toggle('resting', v); Sound.roll(0); if (!v) { sim.playT = 0; give(false); } }
$('give').addEventListener('click', () => { Sound.wake(); give(true); }); $('wake').addEventListener('click', () => rest(false));
{ const b = $('back'); let t0 = 0, id = 0; const run = () => { const p = (performance.now() - t0) / 1000; b.style.setProperty('--p', Math.min(100, p * 100) + '%'); if (p >= 1) { stop(); give(false); } else id = requestAnimationFrame(run); }, stop = () => { cancelAnimationFrame(id); id = 0; b.style.setProperty('--p', '0%'); };
  b.addEventListener('pointerdown', e => { e.stopPropagation(); t0 = performance.now(); run(); }); for (const n of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(n, stop); b.addEventListener('keydown', e => { if (e.key === 'Enter') give(false); }); }

/* ---------- start ---------- */
new ResizeObserver(resize).observe(stage); resize(); Object.keys(toys).forEach(k => snap(k)); snapSmall('gears'); shots.parts = shots.p_gears; delete shots.p_gears; if (!WORDS[st.toy] || (!toys[st.toy] && !small())) st.toy = 'car'; settle(); sim.open = st.stage ? 1 : 0; sim.detail = st.stage >= 2 ? 1 : 0; sim.big = st.stage === 3 ? 1 : 0; sim.edge = 200; sim.half = 110; if (!small()) toys[st.toy].root.scale.setScalar(st.stage === 3 ? 0.52 : 1);
document.fonts && document.fonts.ready.then(() => { tagEls.forEach(g => { g.w = 0; }); dirty = Math.max(dirty, 5); });
window.__app = { pickPart, showIn, choose: i => { const q = part(); q.s.pick = i; q.s.tapped = true; chips(); makeTags(); panel(); }, build, snap, shots, R, scene, cam, aimCam, redraw: () => { dirty = 5; }, st, sim, toys, big, pickToy, pickStage, take: v => { out = v; bare = v; panel(); chips(); }, look, stepBuild, body: v => { bare = !v; }, turn: (az, el) => { view = { az, el }; }, flip: v => { flipped = v; panel(); }, step, draw, give, rest, snapNow: () => { snapView = true; }, wake: () => { dirty = 200; } };
requestAnimationFrame(tick);
}
