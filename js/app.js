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
const st = Object.assign({ toy: 'car', stage: 0, cut: 0, slow: false, sound: true, names: true, buzz: true, open: false, wear: {}, mins: 3, ppm: 0, real: false, len: { car: 11, steam: 9, diesel: 9 }, shape: 'car', part: 'gears', colour: { car: '', steam: '', diesel: '' } }, store.get('state2', {}));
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
big.car = Big.cylinder(); big.boxer = Big.boxer(); big.vee = Big.vee(); big.axle = Big.axle(); big.steam = Big.steamer(); big.diesel = Big.electric(); big.newer = Big.electric(true); Object.values(big).forEach(b => { b.g.visible = false; bigHolder.add(b.g); });

const sim = { th: 0, ph: 0, wE: 0, wW: 0, x: 0, open: 0, detail: 0, out: 0, big: 0, power: 0, current: 0, flow: 0, t: 0, dt: 0, held: false, coast: 0, flip: 0, given: false, playT: 0, quiet: 0, popN: 0, travel: true, bend: 0, az: 0, el: 0, lift: 0, build: null, act: null, actT: 0, bump: null, steer: 0, foot: 0, clutch: 0, gear: 0, work: 0, slip: 0, geared: 0, loose: false, push: 0, turned: 0, spun: 0, hop: [0, 0], poke: null };
// ways to look at it: [round, up], in radians. A drag sets its own
const VIEWS = { Side: [0, 0.1], Top: [0, 1.36], Front: [1.22, 0.3], Back: [-1.22, 0.3] };
let out = false, flipped = false, view = null, bare = false, buildTo = 0, W = 1, H = 1, dirty = 3;
let find = null; const small = () => st.toy === 'parts', part = () => { const q = Simple.get(st.part); if (!q.g.parent) { q.s.stay = () => { dirty = Math.max(dirty, 30); }; partHolder.add(q.g); q.low = new T.Box3().setFromObject(q.g).min.y; } return q; };
const cur = () => toys[st.toy], rear6 = () => st.toy === 'car' && !!(Machines.CARS[st.shape] || Machines.CARS.car).rear6, inV = () => st.toy === 'car' && st.shape === 'police', bigKey = () => st.toy === 'diesel' && st.newer ? 'newer' : st.toy !== 'car' ? st.toy : st.cut ? 'axle' : rear6() ? 'boxer' : inV() ? 'vee' : 'car', bigNow = () => big[bigKey()], words = () => small() ? WORDS.parts : st.stage === 3 ? WORDS[bigKey()] : rear6() && WORDS.rear.s[st.stage] ? WORDS.rear : inV() && WORDS.police.s[st.stage] ? WORDS.police : WORDS[st.toy];

/* ---------- pictures for the toy buttons, taken from the models themselves ---------- */
const shots = {};
function snap(k, view) {
  cues.visible = false; const keep = [road.visible, track.visible, floor.visible, wall.visible, shelf.visible], vis = Object.keys(toys).map(q => toys[q].root.visible), bv = bigHolder.visible;
  road.visible = track.visible = floor.visible = wall.visible = shelf.visible = bigHolder.visible = false; Object.keys(toys).forEach(q => { toys[q].root.visible = q === k; });
  const t = toys[k], p0 = t.root.position.clone(), s0 = t.root.scale.x; t.root.position.set(0, 0, 0); t.root.scale.setScalar(1); t.update({ ...sim, th: 0.6, ph: 0.4, open: 0, detail: 0, out: 0, power: 0, current: 0, dt: 0, lift: 0, build: null, az: 0.5, el: 0.36, solid: 0, tyres: 0, bump: null, steer: 0, foot: 0, clutch: 0, gear: 0, work: 0, hop: null, poke: null });
  const pr = R.getPixelRatio(); R.setPixelRatio(1); R.setSize(view ? 840 : 420, view ? 600 : 300, false); const w = Math.max(t.len * 1.32, (t.ext[1] - t.ext[0]) * 1.1); Object.assign(cam, { left: -w / 2, right: w / 2, top: w * 0.357, bottom: -w * 0.357 }); aimCam((t.ext[0] + t.ext[1]) / 2, t.h * 0.47, ...(view || [0.5, 0.36])); R.render(scene, cam); shots[k] = canvas.toDataURL('image/png');
  R.setPixelRatio(pr); R.setSize(W, H, false); t.root.position.copy(p0); t.root.scale.setScalar(s0); [road.visible, track.visible, floor.visible, wall.visible, shelf.visible] = keep; bigHolder.visible = bv; Object.keys(toys).forEach((q, i) => { toys[q].root.visible = vis[i]; }); dirty = 3;
}
function snapSmall(k) {
  const q = Simple.get(k), keep = [holder.visible, bigHolder.visible, road.visible, track.visible, floor.visible, wall.visible, shelf.visible], w0 = W, h0 = H, p0 = st.part, t0 = st.toy, v0 = view, pr = R.getPixelRatio(); holder.visible = bigHolder.visible = road.visible = track.visible = floor.visible = wall.visible = shelf.visible = false; partHolder.visible = true;
  cues.visible = false; const i0 = { ...ins }; Object.assign(ins, { top: 4, low: 4, side: 0, col: 0 }); st.toy = 'parts'; st.part = k; view = null; W = 180; H = 140; part(); partHolder.children.forEach(c => { c.visible = c === q.g; }); const f = frame(), sc = f.s, y = f.y; Object.assign(ins, i0); R.setPixelRatio(1); R.setSize(180, 140, false); Object.assign(cam, { left: -90 / sc, right: 90 / sc, top: 70 / sc, bottom: -70 / sc }); aimCam(f.x, y, f.az, f.el, f.z); R.render(scene, cam); shots['p_' + k] = canvas.toDataURL('image/png');
  W = w0; H = h0; st.part = p0; st.toy = t0; view = v0; R.setPixelRatio(pr); R.setSize(W, H, false); [holder.visible, bigHolder.visible, road.visible, track.visible, floor.visible, wall.visible, shelf.visible] = keep; partHolder.visible = small(); dirty = 5;
}
function aimCam(x, y, az, el, z = 0) { const d = 900; cam.position.set(x + d * Math.sin(az) * Math.cos(el), y + d * Math.sin(el), z + d * Math.cos(az) * Math.cos(el)); cam.up.set(0, 1, 0); cam.lookAt(x, y, z); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); }

/* ---------- framing: what must be in view at each stage ---------- */
const plan = { px: 0, py: 0, ps: 1, bx: 0, by: 0 };
// on a wide screen the toy can stand above the words or beside them: whichever makes it larger
function frame() {
  const over = { low: ins.low, left: 0 }, beside = { low: ins.row, left: ins.col }; if (sim.given || !ins.col || (small() && part().wide)) return Object.assign(ins.now, over) && framed(over); const a = framed(over), b = framed(beside), best = b.s > a.s * 1.04 ? beside : over; Object.assign(ins.now, best); if (ins.mid !== best.left) { ins.mid = best.left; $('touch').style.left = `calc(50% + ${(best.left - ins.side) / 2}px)`; } return best === beside ? b : framed(over);
}
function framed(room) {
  const sm = small(), t = sm ? part() : cur(), s = sm ? 1 : st.stage, top = sim.given ? 14 : ins.top, pad = W < 700 ? 10 : H < 480 ? 12 : 24, low = sim.given ? 14 : room.low, side = sim.given ? 0 : ins.side - room.left, w = W - Math.abs(ins.side) * (sim.given ? 0 : 1) - (sim.given ? 0 : room.left) - pad * 2, h = H - top - low;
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
  const lift = (top - low) / 2 / sc, aside = side / 2 / sc; return { x: f.x - lift * Math.sin(f.az) * Math.sin(f.el) + aside * Math.cos(f.az), y: f.y + lift * Math.cos(f.el), z: (f.z || 0) - lift * Math.cos(f.az) * Math.sin(f.el) - aside * Math.sin(f.az), s: sc, az: f.az, el: f.el };
}
/* The toy has the whole screen, and the buttons lie over it. ins: how much of each edge they cover, so the toy is drawn as large as the space between them allows */
const ins = { top: 64, low: 120, side: 0, row: 60, col: 0, now: { low: 120, left: 0 } };   // row: what the lowest row alone covers. col: the width of the words, when they can stand beside the toy
function fit() { const open = st.open && !sim.given, across = innerWidth > innerHeight && innerWidth >= 560, sh = $('sheet'), css = document.documentElement.style; document.body.classList.toggle('open', open); ins.side = open && across ? sh.offsetWidth : 0; const up = open && !across ? sh.offsetHeight : 0; css.setProperty('--side', ins.side + 'px'); css.setProperty('--sheet', (up ? up - 4 : 0) + 'px'); ins.top = $('top').offsetTop + $('top').offsetHeight + 8; ins.low = up + $('deck').offsetHeight + 4; ins.row = up + $('row').offsetHeight + (H < 480 ? 12 : 24); const wide = W - ins.side; ins.col = across && wide > 560 ? Math.round(wide * (H < 480 ? 0.3 : 0.36)) + 16 : 0; if (H < 480) ins.low = ins.col ? ins.row + 64 : ins.row; css.setProperty('--col', ins.col ? ins.col - 12 + 'px' : 'none'); css.setProperty('--low', ins.low + 'px'); dirty = Math.max(dirty, 60); }
function resize() { W = Math.max(1, stage.clientWidth); H = Math.max(1, stage.clientHeight); R.setSize(W, H, false); fit(); dirty = Math.max(dirty, 3); }

/* ---------- time ---------- */
let last = 0, snapView = true;
function stepSmall(dt) {
  const q = part(), s = q.s; if (!hand) s.shown = s.pick; sim.dt = dt; sim.coast = Math.max(0, sim.coast - dt); const go = playing(dt) || sim.held || sim.coast > 0; sim.power = near(sim.power, go ? 1 : 0, go ? 7 : 5, dt); if (sim.power < 0.004) sim.power = 0;
  s.dt = Math.max(1e-4, dt * (st.slow ? 0.45 : 1)); const g = hand && q.grabs(s)[hand.i], by = g && hand.moved; if (by && (g.turn || g.free)) sim.power = 0; s.held = !!(by && g.turn); s.go = sim.power;
  if (by) (g.turn || g.pull)(take(g, s.dt, WEIGHT[st.part] ? WEIGHT[st.part](s) : 0.15), s); if (!s.held) { s.v = clamp(s.v * Math.exp(-s.dt * (q.drag || 1.7)), -16, 16); if (Math.abs(s.v) < 0.03) s.v = 0; } if (by || s.v) dirty = Math.max(dirty, 60);
  if (by && s.pick !== s.shown) { s.shown = s.pick; chips(); makeTags(); panel(); } q.step(s); Hear.small(st.part, s, dt); if (Math.abs(s.roll || 0) > 0.008) dirty = Math.max(dirty, 60);
  if (sim.given && !sim.resting && st.mins) { sim.playT += dt; if (sim.playT > st.mins * 60 && !sim.held) rest(true); }
}
/* What the driver does. Each of these is one short show, started by a button: it runs once and stops by itself.
   Each gives [steering, brake, clutch pedal, gear, work] for the seconds gone by */
const smooth = (u, a, b) => { const k = clamp((u - a) / (b - a)); return k * k * (3 - 2 * k); }, press = (u, a, b, c, d) => smooth(u, a, b) - smooth(u, c, d);
const ACTS = {
  steer: { name: 'Steer', secs: 6, f: u => [Math.sin(clamp(u - 0.5, 0, 5) / 5 * Math.PI * 2), 0, 0, 0, 0] },
  brake: { name: 'Brake', secs: 5.4, f: u => { const k = press(u, 1.7, 2, 3.8, 4.1); return [0, k, k, 0, 0]; } },
  gear: { name: 'Change gear', secs: 7.6, f: u => [0, 0, press(u, 1.7, 2, 2.9, 3.4) + press(u, 5, 5.3, 6.2, 6.7), press(u, 2.2, 2.7, 5.5, 6), 0] },
  bump: { name: 'Go over a bump', secs: 30, f: () => [0, 0, 0, 0, 0] },
  clutch: { name: 'Press the clutch', secs: 5.6, f: u => [0, 0, press(u, 1.6, 2.1, 3.8, 4.4), 0, 0] },
  work: { name: '', secs: 6.4, f: u => { const k = press(u, 0.5, 2.6, 3.6, 5.8); return [0, 0, 1, 0, k]; } }
}, FIND = { steering: () => 'steer', brake: () => 'brake', lever: t => t.kind === 'rear' ? 'brake' : t.kind === 'tractor' ? 'work' : 'gear', spring: () => 'bump', clutch: () => 'clutch', gearbox: () => 'gear' };
function act(k) { sim.act = k; sim.actT = 0; dirty = 200; if (k === 'bump') sim.bump = cur().ext[1] + 14; Sound.wake(); }
const calm = () => Object.assign(sim, { act: null, bump: null, steer: 0, foot: 0, clutch: 0, gear: 0, work: 0, slip: 0, geared: 0, loose: false });
// the engine and the wheels of the car. They turn as one until the clutch opens; then each goes its own way until it closes again
function drive(dt, t, go, wantE, cut) {
  const A = sim.act && ACTS[sim.act]; if (A) { sim.actT += dt * (st.slow ? 0.45 : 1); const was = sim.gear; [sim.steer, sim.foot, sim.clutch, sim.gear, sim.work] = A.f(sim.actT); if ((was < 0.5) !== (sim.gear < 0.5)) Sound.hit('latch', 0.7); if (sim.actT > A.secs || (sim.act === 'bump' && sim.bump == null)) { const k = sim.act; sim.act = null; if (k !== 'bump') [sim.steer, sim.foot, sim.clutch, sim.gear, sim.work] = [0, 0, 0, 0, 0]; } }
  sim.pace = st.slow ? 0.45 : 1; if (sim.act === 'bump') wantE = Math.max(wantE, 1.95 * sim.pace * t.ratios[0]);   // quick enough for the springs to take the bump
  const r = mix(t.ratios[0], t.ratios[1], sim.gear), open = sim.clutch > 0.45; if (open) sim.loose = true;
  sim.wE = near(sim.wE, go ? wantE * (open ? 0.6 : 1) : 0, go ? 5 : 2, dt); let wG;
  if (cut) { sim.wW = near(sim.wW, 0, 2.2, dt); wG = sim.wE; sim.loose = false; }
  else if (sim.loose) { if (open) sim.wW = near(sim.wW, 0, sim.foot > 0.3 ? 7 : sim.act === 'work' ? 3 : 0.35, dt); else { sim.wW = near(sim.wW, sim.wE / r, 7, dt); if (Math.abs(sim.wW * r - sim.wE) < 0.05) sim.loose = false; } if (sim.wW < 0.01) sim.wW = 0; wG = sim.wW * r; }
  else { sim.wW = sim.wE / r; wG = sim.wE; }
  sim.slip += (sim.wE - wG) * dt; sim.geared += ((cut ? wG / r : sim.wW) - wG / t.ratio) * dt;
}
/* ---------- Play: the machine runs and goes through its story by itself, so both hands are free to point ----------
   play: 0 off, 1 playing, 2 held still. While it is on, a touch does not interrupt it, so pointing at the screen is safe */
let play = 0, lent = 0, tale = [], at = -1, beatT = 0, played = 0, stay = false, resume = false, lid = false, pressAt = 0, awake = null; const beat = () => play && sim.build == null ? tale[at] || null : null;
// small machines: [choice, seconds pushed, seconds let go]
const SHOW = {
  wheel: [[0, 3.6, 3], [1, 3.6, 1.6]], ramp: [[0, 6, 2.6], [1, 4, 2]], lever: [[0, 2.4, 1.6], [0, 2.4, 1.6], [1, 2.4, 1.6], [1, 2.4, 1.6], [2, 2.6, 1.6]], pulley: [[0, 3, 2], [0, 3, 2], [1, 4.4, 2.4]], screw: [[0, 8, 1], [1, 7, 1]],
  gears: [[0, 9, 0.6], [1, 9, 0.6], [2, 9, 0.6]], gearbox: [[0, 11, 0], [1, 6, 0], [2, 9, 0]], clutch: [[0, 7, 0], [1, 6, 0]], brake: [[0, 5.5, 0], [1, 4, 0]], steering: [[1, 0, 2], [0, 0, 3.6], [1, 0, 2], [2, 0, 3.6]], spring: [[0, 10, 2], [1, 9, 3], [2, 8, 2], [3, 8, 1]], cam: [[0, 11, 0], [1, 5, 0]],
  grip: [[0, 2.6, 2.4], [1, 6.6, 2.4]], blocks: [[0, 3.6, 2], [1, 4.8, 2], [2, 5, 2.4]], warm: [[0, 9, 5], [1, 6, 2], [2, 9, 5]], cooling: [[0, 13, 0], [1, 16, 0]], diesel: [[0, 13, 0], [1, 13, 0], [2, 13, 0]], light: [[0, 3, 1.6], [0, 3, 1.6], [1, 3, 1.6]], motor: [[0, 6, 2], [1, 6, 2]], generator: [[0, 8, 1.4], [1, 8, 1.6], [2, 8, 1.4]], station: [[0, 14, 3]], acmotor: [[0, 9, 3], [1, 12, 4]], acdc: [[0, 7, 1.6], [1, 11, 1.6], [2, 12, 1.6]],
  frame: [[0, 6.2, 0.4], [1, 7, 1.4]], bridge: [[0, 9, 1], [1, 9, 1], [2, 9, 1]]
};
function story() {
  if (small()) return SHOW[st.part].map(([pick, on, off]) => ({ pick, on, off })); if (find) return [{ on: 1e9 }];
  if (!st.stage) return [{ on: 1e9, point: WORDS.first[st.toy] }]; if (st.stage === 3) return WORDS.cut[bigKey()]; return WORDS.show(cur(), st.toy, st.stage, out);
}
function enter(i) {
  at = i % tale.length; beatT = 0; const b = tale[at]; dirty = Math.max(dirty, 120); if (b.pick != null) { const q = part(); if (q.s.pick !== b.pick) Sound.knock(); q.s.pick = b.pick; q.s.tapped = true; }
  if (!small() && !find && !out && (st.stage === 1 || st.stage === 2)) { const k = b.act; bare = lid || /steer|bump|brake|gear/.test(k || ''); sim.solid = /steer|bump|brake/.test(k || '') ? 1 : 0; sim.noBrakes = k === 'bump' && /over|tractor/.test(cur().kind); }   // the body comes off for the parts that hide behind it
  if (b.act) act(b.act); if (b.bend != null) sim.bend = b.bend; makeTags(); chips(); card();
}
function begin() { tale = story(); at = -1; beatT = played = 0; stay = false; if (sim.build == null) enter(0); else { makeTags(); card(); } }
// the words change with each step, but the picture must not jump, so room is kept for the longest of them
function steady() { const c = $('say'), q = small() && part(); c.style.minHeight = ''; if (sim.build != null) { let h = 0; const b0 = buildTo; for (buildTo = 1; buildTo <= cur().layers.length; buildTo++) { card(); h = Math.max(h, c.offsetHeight); } buildTo = b0; card(); c.style.minHeight = h + 'px'; fit(); return; } let h = 0; const a0 = at; if (q) { const p0 = q.s.pick; q.chips.forEach((_, i) => { q.s.pick = i; card(); h = Math.max(h, c.offsetHeight); }); q.s.pick = p0; } else if (!find) { card(); h = c.offsetHeight; story().forEach(b => { if (!b.say) return; lines(b.say); h = Math.max(h, c.offsetHeight); }); } card(); c.style.minHeight = h + 'px'; at = a0; fit(); }
// moves the story along, and says whether the machine should be running now
function playing(dt) {
  if (play !== 1) return false; const k = dt * (st.slow ? 0.45 : 1); played += dt; if (played > (st.stage || small() ? st.mins * 60 : 60)) { setPlay(0); return false; }   // it always stops by itself
  if (hand && hand.moved) lent = 1.8; if (lent > 0) { lent -= dt; return false; }   // somebody is turning it by hand: the show waits, and carries on a moment after they let go
  beatT += k; if (sim.build != null) { if (beatT > 6) { beatT = 0; if (buildTo < cur().layers.length) stepBuild(1); else stepBuild(0); } return false; }
  let b = tale[at]; if (!b) { begin(); b = tale[at]; }
  if (b.act ? !sim.act && beatT > 0.3 : beatT > b.on + (b.off || 0)) { let n = at + 1; if (stay && small()) for (let j = 1; j <= tale.length; j++) if (tale[(at + j) % tale.length].pick === b.pick) { n = at + j; break; } enter(n); b = tale[at]; }
  return b.act ? true : beatT < b.on;
}
// 1 plays, 2 holds everything where it is, 0 lets it roll to a stop
function setPlay(v) {
  const was = play; if (v === was) return; play = v; dirty = 200; document.body.classList.toggle('playing', v > 0); if (v === 1) { Sound.wake(); lent = 0; if (!was) { lid = bare && !out; begin(); } } else Sound.quiet();
  if (!v) { if (!small() && !find && !out && sim.build == null && tale.length) { bare = lid; sim.solid = 0; sim.noBrakes = false; } tale = []; at = -1; resume = false; if (small()) part().s.tapped = true; } if (v !== 2 || !was) sim.scrub = false;
  $('play').dataset.on = v; $('play').setAttribute('aria-label', v === 1 ? 'Pause' : 'Play'); $('play').lastChild.textContent = v === 1 ? 'Pause' : 'Play'; makeTags(); chips(); panel(); keepAwake();
}
// with nobody touching it, the phone would switch its screen off part way through
function keepAwake() { const w = navigator.wakeLock; if (play !== 1) { if (awake) { awake.then(l => l && l.release()).catch(() => {}); awake = null; } } else if (w && !awake) awake = w.request('screen').catch(() => null); }
$('play').addEventListener('click', () => { Sound.wake(); setPlay(play === 1 ? (st.stage || small() ? 2 : 0) : 1); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { Sound.quiet(); if (play === 1) setPlay(st.stage || small() ? 2 : 0); } });
// a window on top holds the show, and closing it carries on
const show = id => { if (play === 1) { setPlay(st.stage || small() ? 2 : 0); resume = play === 2; } $(id).showModal(); }; document.querySelectorAll('dialog').forEach(d => d.addEventListener('close', () => { if (resume && !document.querySelector('dialog[open]')) { resume = false; if (play === 2) setPlay(1); } }));
// a button for something the driver does: while playing, jump to that part of the story
function ask(k) { if (play) { const i = tale.findIndex(b => b.act === k); if (i >= 0) { setPlay(1); enter(i); return; } setPlay(0); } act(k); }
// the glass, the lifted body and the pieces settle into place, even while everything else is held still
function settling(dt) {
  const s = st.stage; sim.open = near(sim.open, s === 0 ? 0 : 1, 5, dt); if (s === 0 && sim.open < 0.004) sim.open = 0; if (s > 0 && sim.open > 0.996) sim.open = 1;
  sim.lift = near(sim.lift, bare && s && s < 3 ? 1 : 0, 5, dt); if (sim.lift < 0.003) sim.lift = 0; if (sim.build != null) sim.build += clamp(buildTo - sim.build, -dt * 2.4, dt * 1.5);
  sim.detail = near(sim.detail, s >= 2 || sim.build != null ? 1 : 0, 5, dt); sim.out = near(sim.out, out && s === 2 ? 1 : 0, 6, dt); if (sim.out < 0.002) sim.out = 0;
}
function step(dt) {
  if (play === 2) { sim.dt = 0; if (pts.size && !turning && !sim.scrub && performance.now() - pressAt > 450) { setPlay(0); sim.held = true; sim.coast = 1.3; } else { if (!small()) settling(dt); return; } }   // press and hold lets it go again
  if (small()) { waiting(dt); return stepSmall(dt); }
  waiting(dt); const auto = playing(dt), t = cur(), s = st.stage, sp = SPEED[st.toy], slow = st.slow ? 0.45 : 1;
  sim.dt = dt; sim.t += dt; sim.coast = Math.max(0, sim.coast - dt); if (sim.act) sim.coast = Math.max(sim.coast, 0.4); const go = (auto || sim.held || sim.coast > 0) && !sim.scrub; if (find && go && !sim.act && FIND[find]) act(FIND[find](t));
  settling(dt); const cut = sim.out > 0.25;
  sim.power = near(sim.power, go ? 1 : 0, go ? 7 : 3.2, dt); if (sim.power < 0.004) sim.power = 0;
  const wantE = sp.th[s] * slow * (s === 3 && bigKey() === 'axle' ? 2.6 : 1), wantW = sp.ph[s] * slow * (s === 3 && bigKey() === 'axle' ? 2.6 : 1);
  const mineNow = byFinger(dt, t, cut); hopping(dt); if (!sim.act && !(hand && hand.moved && hand.g.steer)) sim.steer = Math.abs(sim.steer) < 0.004 ? 0 : near(sim.steer, 0, 4, dt);
  if (mineNow) { /* a finger is turning it */ }
  else if (st.toy === 'diesel') { sim.wE = near(sim.wE, go ? wantE : 0, go ? 3.4 : 1.7, dt); sim.wW = near(sim.wW, go && !cut ? wantW * clamp((sim.wE / wantE - 0.45) / 0.5) : 0, go ? 1.6 : 1.5, dt); }
  else if (st.toy === 'car') drive(dt, t, go, wantE, cut);
  else sim.wW = near(sim.wW, go && !cut ? wantW : 0, go ? 3.6 : 1.7, dt);
  if (s === 0 && !flipped && !go && !sim.act && !hand && Math.abs(sim.x) > Math.max(12, sim.half - t.len * 0.3)) sim.wW = Math.max(sim.wW, wantW * 0.9);   // never strand the toy off the screen
  if (Math.abs(sim.wE) < 0.02 && !go) sim.wE = 0; if (Math.abs(sim.wW) < 0.008 && !go) sim.wW = 0;
  sim.th += sim.wE * dt; sim.ph += sim.wW * dt; sim.current = st.toy === 'diesel' ? clamp(Math.abs(sim.wE) / wantE) * (cut ? 0 : 1) : 0; sim.flow += Math.abs(sim.wE) * dt * 0.28;
  const ds = sim.wW * dt * t.r; if (sim.bump != null && (sim.bump -= ds) < t.ext[0] - 26) sim.bump = null; t.root.scale.setScalar(near(t.root.scale.x, plan.ps, 9, snapView ? 9 : dt));
  if (s === 0 && !flipped) { sim.x += ds; const e = sim.edge; if (sim.x > e) sim.x = -e; else if (sim.x < -e) sim.x = e; } else { sim.x = near(sim.x, 0, 6, dt); sim.scroll = (sim.scroll || 0) + ds; }
  Hear.toy(st, sim, t, bigKey(), dt);
  if (sim.given && !sim.resting && st.mins) { sim.playT += dt; if (sim.playT > st.mins * 60 && !sim.held) rest(true); }
}
function draw(dt) {
  const sm = small(), t = cur(), s = st.stage, f = frame(), k = snapView ? 1e6 : turning ? 16 : 4.5;
  for (const q of ['x', 'y', 'z', 'az', 'el']) cs[q] = near(cs[q], f[q], k, dt); cs.s = Math.exp(near(Math.log(cs.s), Math.log(f.s), k, dt)); snapView = false;
  Object.assign(cam, { left: -W / 2 / cs.s, right: W / 2 / cs.s, top: H / 2 / cs.s, bottom: -H / 2 / cs.s }); aimCam(cs.x, cs.y, cs.az, cs.el, cs.z); sim.az = cs.az; sim.el = cs.el;
  partHolder.visible = sm; if (sm) { const q = part(); partHolder.children.forEach(c => { c.visible = c === q.g; }); road.visible = track.visible = wall.visible = shelf.visible = false; for (const b in big) big[b].g.visible = false; floor.visible = cs.el > 0.02; floor.position.y = q.low; showCues(dt); R.render(scene, cam); labels(); return; }
  sim.half = (W - ins.side) / 2 / cs.s / Math.max(0.2, Math.abs(Math.cos(cs.az))); sim.edge = sim.half + t.len / 2 + 12; if (sim.edge > 900) sim.edge = 900;
  sim.travel = s === 0; sim.beat = () => Hear.chuff(s); sim.big = near(sim.big, s === 3 ? 1 : 0, 7, dt || 0.001); if (sim.big < 0.01 && s < 3) sim.big = 0;
  t.root.position.set(plan.px + sim.x, s === 3 ? 9 : 0, 0); t.root.rotation.y = near(t.root.rotation.y, s === 3 && bigKey() === 'axle' ? -0.42 * sim.bend : 0, 5, dt || 0.03); t.update(sim); sim.poke = null;
  const under = cs.el < 0.02, b = bigNow(); road.visible = st.toy === 'car' && s < 3 && !under; track.visible = st.toy !== 'car' && s < 3 && !under; floor.visible = s < 3 && !under; floor.position.y = track.visible ? -13 : 0; wall.visible = shelf.visible = s === 3; shelf.position.set(plan.px, 8.6, 0); shelf.scale.set(t.len * plan.ps / 200 * 1.12, 1, 0.62);
  const roll = -((sim.scroll || 0) % SEG); road.userData.position.x = track.userData.position.x = roll;
  for (const q in big) big[q].g.visible = q === bigKey() && sim.big > 0.02; if (sim.big > 0.02) { b.g.position.set(plan.bx, plan.by + (1 - ease(sim.big)) * 160, 0); b.update({ th: sim.th, ph: sim.ph, current: sim.current, flow: sim.flow, bend: sim.bend, dt: play === 2 ? 0 : dt }); }
  showCues(dt); R.render(scene, cam); labels();
}
function tick(now) {
  requestAnimationFrame(tick); const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now; if (sim.resting) return;
  step(dt); const moving = play !== 2 && (sim.held || play || sim.act || sim.power > 0 || sim.wE || sim.wW || hand || sim.steer || sim.hop[0] || sim.hop[1]); if (moving) dirty = Math.max(dirty, 90); if (dirty > 0) { dirty--; draw(dt); }   // draw nothing while nothing moves
}

/* ---------- labels and beat words, for the grown-up and older children ---------- */
const tags = $('labels'), v3 = new T.Vector3(); let tagEls = [], mark = null;
function makeTags() {
  tags.replaceChildren(); tagEls = []; $('beats').replaceChildren(); const w = words(), add = (cls, text, pos) => { const e = document.createElement('span'); e.className = cls; e.textContent = text; tags.append(e); tagEls.push({ e, pos, w: 0 }); };
  const b0 = beat(), at0 = b0 && (b0.at || (b0.part && cur().parts[b0.part].at)); mark = find ? () => WORDS.small[find].at(cur()) : at0 && !small() ? () => [at0[0], at0[1] + (b0.part === 'pass' ? (cur().parts.pass.rise || 0) * sim.out : 0), at0[2]] : null; $('ring').hidden = !mark; if (find) { add('find', WORDS.small[find].name, () => { const a = WORDS.small[find].at(cur()); return v3.set(a[0], a[1], a[2]); }); return; }
  if (small()) { if (st.names) { const q = part(); for (const g of q.tags) { if (g.when && !g.when(q.s)) continue; const last = tagEls.length; add(g.cls, g.text(q.s), () => v3.set(...g.at(q.s))); tagEls[last].live = () => g.text(q.s); tagEls[last].side = g.side || 0; } } return; }
  if (b0 && st.stage < 3) { if (mark && st.names && st.stage === 2) add(b0.part || 'find', b0.part ? w.names[b0.part] : b0.label, () => v3.set(...mark())); return; }   // one name at a time, beside the ring
  if (st.stage === 2 && st.names && sim.build == null) for (const p of ['push', 'pass', 'roll']) add(p, w.names[p], () => { const q = cur().parts[p], a = q.at; return v3.set(a[0] + sim.x, a[1] + (q.rise || 0) * sim.out, a[2]); });
  if (st.stage === 3) { if (st.names) for (const k in w.labels) { const b = bigNow(), a = b.anchors[k]; add('', w.labels[k], () => v3.set(a[0], a[1], 16).add(b.g.position)); }
    w.order.forEach(i => { const e = document.createElement('b'); e.textContent = w.beats[i]; e.dataset.i = i; $('beats').append(e); }); }
}
const OFF = { push: -34, pass: 30, roll: 34, find: -72 };
function labels() {
  if (mark) { const p = v3.set(...mark()).project(cam); $('ring').style.transform = `translate(${(p.x + 1) / 2 * W}px,${(1 - p.y) / 2 * H}px)`; }
  const used = []; for (const g of tagEls) { if (g.live) { const q = g.live(); if (q !== g.e.textContent) { g.e.textContent = q; g.w = 0; } } const p = g.pos().project(cam); g.w = g.w || g.e.offsetWidth; const hh = 32; let x = (p.x + 1) / 2 * W, y = (1 - p.y) / 2 * H + (small() ? 0 : mark ? OFF.find : g.e.className === 'pass' && sim.out > 0.5 ? -40 : OFF[g.e.className] || 0); x += (g.side || 0) * (g.w / 2 + 4); x = clamp(x, ins.now.left + g.w / 2 + 6, W - ins.side - g.w / 2 - 6); y = clamp(y, sim.given ? 20 : ins.top + 14, H - ins.now.low - 16);
    for (const u of used) if (Math.abs(u.x - x) < (u.w + g.w) / 2 + 4 && Math.abs(u.y - y) < hh) y = y >= u.y && u.y + hh <= H - ins.now.low - 10 ? u.y + hh : u.y - hh; used.push({ x, y, w: g.w }); g.e.style.transform = `translate(${x - g.w / 2}px,${y - hh / 2}px)`; }
  if (st.stage === 3 && !small()) { const b = bigNow(), n = b.step; for (const e of $('beats').children) e.classList.toggle('on', st.toy === 'diesel' ? sim.current > 0.05 : +e.dataset.i === n); }
}

/* ---------- touch ----------
   A finger on a wheel, a handle or the engine takes hold of it, and it moves as the real one would: it has weight, it keeps turning when let go, and the engine starts if it is cranked well.
   Anywhere else, dragging looks round and holding still makes it go. A tap on the body bounces it on its springs. */
const pts = new Map(); let turning = false, down = null; const HOLD = 0.24;
stage.addEventListener('pointerdown', e => { if (e.target.closest('button,#rest')) return; e.preventDefault(); Sound.wake(); pts.set(e.pointerId, [e.clientX, e.clientX, e.clientY, e.clientY]); dirty = Math.max(dirty, 90); pressAt = performance.now(); down = { t: 0, x: e.clientX, y: e.clientY };
  const h = !hand && play !== 2 && grabAt(e); if (h) hand = { ...h, id: e.pointerId, acc: 0, far: 0, tick: 0, xy: [e.clientX, e.clientY], moved: !!h.g.press && !play }; });
stage.addEventListener('pointermove', e => { const p = pts.get(e.pointerId); if (!p) { if (e.pointerType === 'mouse') stage.style.cursor = grabAt(e) ? 'grab' : ''; return; } if (hand && hand.id === e.pointerId) return follow(e, p); const d = e.clientX - p[1], dy = e.clientY - p[3]; p[1] = e.clientX; p[3] = e.clientY;
  if ((small() || st.stage === 1 || st.stage === 2) && pts.size === 1 && (turning || Math.hypot(e.clientX - p[0], e.clientY - p[2]) > (play ? 30 : 16))) { if (!turning) { view = { az: cs.az, el: cs.el }; turning = true; } view.az -= d * 0.0085; view.el = clamp(view.el + dy * 0.007, 0.04, 1.4); dirty = 90; if (view.name) { delete view.name; } chips(); }
  if (st.stage === 3 && !small() && (sim.scrub || Math.abs(e.clientX - p[0]) > (play ? 30 : 14))) { sim.scrub = true; sim.coast = 0; const a = d * 0.022, t = cur(), k = t.ratio || 1, q = a * k * 0.6; sim.th += q; if (t.ratio) sim.ph += q / k; sim.power = Math.max(sim.power, 0.4); dirty = 90; } });
const lift = e => { const was = pts.get(e.pointerId); pts.delete(e.pointerId); if (was && down && !play && !turning && down.t < HOLD && !(hand && hand.moved) && e.type === 'pointerup') tapped(down.x, down.y); if (hand && hand.id === e.pointerId) letGo(); if (!pts.size) { sim.held = false; sim.scrub = turning = false; down = null; busy(false); } }; addEventListener('pointerup', lift); addEventListener('pointercancel', lift); addEventListener('blur', () => { pts.clear(); letGo(); sim.held = sim.scrub = turning = false; down = null; busy(false); });
const busy = v => document.body.classList.toggle('busy', v);
// holding still on anything that is not a handle makes it go. A handle waits for the finger to move
function waiting(dt) { if (!down || !pts.size) return; down.t += Math.max(dt, 1 / 240); if (down.t > 0.35 && (turning || sim.scrub || hand && hand.moved || sim.held)) busy(true); if (play || turning || sim.scrub || (hand && !(hand.g.key === 'toy' && !hand.moved)) || down.t < HOLD) return; if (!sim.held) { sim.held = true; sim.coast = st.stage || small() ? 1.3 : 0.55; } }
// a tap. A loose piece of a small machine comes out or goes back. In "It goes" the toy rolls a little way. Further in, the body dips on its springs
function tapped(x, y) { dirty = Math.max(dirty, 90); if (small()) { const q = grabAt({ clientX: x, clientY: y }); if (q && q.g.tap) { q.g.tap(); buzz(12); dirty = 200; } return; } if (!st.stage) { sim.coast = 0.55; return; } const t = cur(); if (st.toy !== 'car' || st.stage > 2 || sim.build != null) return; const b = stage.getBoundingClientRect(), at = u => { const q = v3.set(t.root.position.x + u, t.h * 0.5, 0).project(cam); return [(q.x + 1) / 2 * W + b.left, (1 - q.y) / 2 * H + b.top]; }, [F, B] = [at(40), at(-50)], f = Math.hypot(F[0] - x, F[1] - y), r = Math.hypot(B[0] - x, B[1] - y); if (Math.min(f, r) > 75 * cs.s) return; const k = clamp(r / (f + r)); sim.poke = [-42 * (1 - k), -42 * k]; Sound.hit('block', 0.4, { pitch: 0.9 }); buzz(14); dirty = 200; }
stage.addEventListener('contextmenu', e => e.preventDefault()); addEventListener('dblclick', e => e.preventDefault());
addEventListener('keydown', e => { const k = { ArrowRight: 1, ArrowLeft: -1 }[e.code]; if (k && small() && !e.target.closest('input,dialog')) { e.preventDefault(); if (play) setPlay(0); part().s.v = k * 3.4; dirty = 120; } });
addEventListener('keydown', e => { if (e.code === 'Space' && !e.repeat && !e.target.closest('button,input,dialog')) { e.preventDefault(); Sound.wake(); if (play) return setPlay(play === 1 && (st.stage || small()) ? 2 : play === 1 ? 0 : 1); sim.held = true; sim.coast = 1.3; dirty = 90; } }); addEventListener('keyup', e => { if (e.code === 'Space') sim.held = false; });

/* ---------- taking hold: a finger turns it by the same angle, either way round ---------- */
let hand = null; const AX = { x: [[0, 1, 0], [0, 0, 1]], z: [[1, 0, 0], [0, 1, 0]] }, dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
function flat(at, e) { const b = stage.getBoundingClientRect(), c = v3.set(...at).project(cam), ca = Math.cos(cs.az), sa = Math.sin(cs.az), ce = Math.cos(cs.el), se = Math.sin(cs.el); return { x: (e.clientX - b.left - (c.x + 1) / 2 * W) / cs.s, y: ((1 - c.y) / 2 * H - (e.clientY - b.top)) / cs.s, on: v => [dot3(v, [ca, 0, -sa]), dot3(v, [-sa * se, ce, -ca * se])] }; }
// the finger's place in the plane the handle turns in: [angle, distance from the middle]. glass: the angle is measured on the screen itself, which feels right for an engine seen from any side
function round(g, e) { if (g.glass) { const f = flat(g.at, e); return [Math.atan2(f.y, f.x), Math.hypot(f.x, f.y)]; } const f = flat(g.at, e), [u, v] = g.u ? [g.u, g.v] : AX[g.axis], U = f.on(u), V = f.on(v), d = U[0] * V[1] - U[1] * V[0], k = (d < 0 ? -1 : 1) * Math.max(Math.abs(d), 0.3), a = (f.x * V[1] - f.y * V[0]) / k, b = (f.y * U[0] - f.x * U[1]) / k; return [Math.atan2(b, a), Math.hypot(a, b)]; }
function along(g, e) { const f = flat(g.at, e), D = f.on(g.dir), l = Math.max(0.35, Math.hypot(...D)); return [(f.x * D[0] + f.y * D[1]) / l / l, Math.hypot(f.x, f.y)]; }
/* what can be taken hold of in a toy. Measured in the toy's own sizes, then put where the toy stands */
const roll = d => { sim.turned += d; hand.kind = 'wheel'; }, crank = d => { sim.turned += d; hand.kind = 'engine'; };
function reach() {
  if (small()) return part().grabs(part().s); if (sim.build != null || flipped || find || sim.resting) return []; const t = cur(), s = st.stage, o = t.root.position, k = t.root.scale.x, side = Math.cos(cs.az) >= 0 ? 1 : -1, P = (x, y, z) => [o.x + x * k, o.y + y * k, o.z + z * k], L = [];
  if (!s) return [{ key: 'toy', dir: [1, 0, 0], at: P((t.ext[0] + t.ext[1]) / 2, t.h * 0.42, 0), r: t.len * 0.42, free: true, pull: d => { sim.push += d; } }];
  if (s === 3) { if (bigKey() === 'axle') return []; const b = bigNow(), c = b.handle || [0, 0]; return [{ key: 'big', glass: true, at: [b.g.position.x + c[0], b.g.position.y + c[1], 16], r: st.toy === 'diesel' ? 44 : Math.min(b.w, b.h) * 0.5, cue: st.toy === 'diesel' ? 38 : st.toy === 'steam' ? 52 : 34, tilt: -Math.PI * 0.75, turn: st.toy === 'steam' ? d => roll(-d) : d => crank(-d) }]; }
  if (Math.abs(Math.cos(cs.az)) > 0.3) t.axles.forEach((x, i) => L.push({ key: 'wheel', glass: true, at: P(x, t.r, side * t.wz), r: t.r, first: 0, cue: i === (t.axles.length - 1) && (s === 1 || st.toy === 'steam') ? t.r + 8 : 0, tilt: Math.PI * 0.05, turn: d => roll(-d * side) }));
  if (t.ends && t.ends.sw && !cutOut()) { const w = t.ends.sw; L.push({ key: 'steer', steer: true, glass: true, at: P(w.x, w.y, w.z), r: w.d + 2, first: 0.5, turn: d => { sim.act = null; sim.steer = clamp(sim.steer - d / 1.3, -1, 1); } }); }
  if (st.toy !== 'steam') L.push({ key: 'engine', glass: true, at: P(...t.parts.push.at), r: 15, first: 0.35, cue: s === 2 ? 24 : 0, tilt: Math.PI * 0.05, turn: d => crank(-d) }); return L;
}
const cutOut = () => sim.out > 0.25, hands = () => hand && reach()[hand.i];
// how heavy a thing is to turn. A heavy one trails behind the finger and catches up
const WEIGHT = { ramp: s => s.pick ? 0.7 : 0.35, lever: s => [0.15, 0.45, 0.8][s.pick], pulley: s => s.pick ? 0.25 : 0.5, screw: () => 0.3, clutch: () => 0.35, brake: () => 0.3, gearbox: s => [0.2, 0.05, 0.5][s.pick], spring: () => 0.2, cam: () => 0.3, grip: () => 0.2, diesel: s => 0.25 + 0.6 * clamp(s.squeeze || 0), generator: s => 0.2 + 0.6 * clamp(s.b || 0), station: () => 0.4, acdc: () => 0.3, acmotor: () => 0.25, cooling: () => 0.35, frame: s => s.pick ? 0.75 : 0.3, bridge: s => s.pick ? 0.7 : 0.35 };
const buzz = ms => { if (st.buzz && navigator.vibrate) try { navigator.vibrate(ms); } catch (e) {} };
function take(g, dt, heavy = 0.2) { const lim = g.turn ? 2.4 : 60, k = 1 - Math.exp(-dt * (5 + 50 * (1 - heavy) ** 2)); hand.acc = clamp(hand.acc, -lim, lim); const d = hand.acc * k; hand.acc -= d; if (g.turn) { hand.tick += Math.abs(d); if (hand.tick > 0.52) { hand.tick = 0; buzz(5 + 7 * heavy); } } return d; }
/* a finger turning a wheel or the engine of a toy. Returns true while it does, and the rest of the machine follows */
function byFinger(dt, t, cut) {
  sim.spun = near(sim.spun, 0, 0.45, dt); const g = hand && hand.moved && hands(); if (!g || dt <= 0) return false; sim.turned = sim.push = 0; const late = st.toy === 'car' && hand.kind === 'engine' ? 0.3 + 0.45 * Math.max(0, Math.cos(sim.th * (rear6() || inV() ? 3 : 2))) ** 6 : 0.15, d = take(g, dt, late); g.turn ? g.turn(d) : g.pull(d); if (g.steer) return false; const r = t.ratios ? mix(t.ratios[0], t.ratios[1], sim.gear) : 1; sim.act = null; sim.coast = 0;
  const go = v => { sim.hv = near(sim.hv || 0, v, 30, dt); return v; };
  if (g.key === 'toy') { sim.wW = go(sim.push / t.r / dt); sim.wE = st.toy === 'car' ? sim.wW * r : 0; }
  else if (hand.kind === 'engine') { sim.wE = go(sim.turned / dt); if (st.toy === 'car') sim.wW = cut ? near(sim.wW, 0, 2.2, dt) : sim.wE / r; else sim.wW = near(sim.wW, cut ? 0 : Math.abs(sim.wE) * 0.3, 2, dt); sim.spun += Math.abs(sim.turned); if (sim.spun > 13 && Math.abs(sim.hv) > 4) { starts(); return false; } }
  else { sim.wW = go(sim.turned / dt); if (st.toy === 'car') sim.wE = cut ? near(sim.wE, 0, 2, dt) : sim.wW * r; else if (st.toy === 'diesel') sim.wE = near(sim.wE, 0, 2, dt); } sim.slip = st.toy === 'car' ? sim.slip : 0; return true;
}
// cranked well enough, the engine catches and runs by itself for a while
function starts() { sim.spun = 0; if (hand) pts.delete(hand.id); letGo(); sim.coast = 5; sim.wE = Math.abs(sim.wE); sim.wW = Math.abs(sim.wW); Sound.hit('bang', 1); buzz([30, 40, 30]); note('It started!'); }
function grabAt(e) { let best = null; reach().forEach((g, i) => { const r = Math.max(g.r + 5, 30 / cs.s), d = (g.turn ? round(g, e) : along(g, e)); if (d[1] < r && (!best || d[1] / r - (g.first || 0) < best.d)) best = { i, g, d: d[1] / r - (g.first || 0), last: d[0] }; }); return best; }
function follow(e, p) {
  const g = hands(); if (!g) return; dirty = 90; hand.far = Math.max(hand.far, Math.hypot(e.clientX - p[0], e.clientY - p[2]));
  if (g.turn) { const d = round(g, e), ok = d[1] > g.r * 0.16; if (ok && hand.last != null) hand.acc += Math.atan2(Math.sin(d[0] - hand.last), Math.cos(d[0] - hand.last)); hand.last = ok ? d[0] : null; }   // too near the middle, the angle means nothing
  else { const f = flat(g.at, e).on(g.dir), l = Math.max(0.35, Math.hypot(...f)); hand.acc += ((e.clientX - hand.xy[0]) * f[0] - (e.clientY - hand.xy[1]) * f[1]) / cs.s / l / l; }
  hand.xy = [e.clientX, e.clientY]; if (!hand.moved && hand.far > (play ? 14 : 7)) { hand.moved = true; if (sim.held || g.turn || g.free) { sim.held = pts.size > 1 && !play; sim.coast = 0; } if (g.key) { sim.hv = 0; sim.spun = 0; } }
}
function letGo() { if (!hand) return; const g = hands(), h = hand; hand = null; dirty = 200; if (g && g.off) g.off(part().s); if (h.moved && h.kind === 'wheel' || h.moved && h.g.key === 'toy') { const v = clamp(sim.hv || 0, -14, 14), t = cur(); sim.wW = v; if (st.toy === 'car' && !cutOut()) sim.wE = v * mix(t.ratios[0], t.ratios[1], sim.gear); } }

/* arrows that show what can be turned or pushed. They go away while it moves */
const cueM = [new T.MeshBasicMaterial({ color: '#14242e', transparent: true, depthTest: false }), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, depthTest: false })], cues = new T.Group(); let cueKey = '', cueOn = 0; scene.add(cues);
function arrowShape(fat, g) { // a bent arrow with a head at both ends, or a straight one with one head
  const s = new T.Shape(), w = 1.5 + fat, h = 4.6 + fat * 1.7; if (g.turn) { const r = g.cue === true ? g.r + 7 : g.cue, a = 0.62, k = 1 / r, e = fat * k, P = (q, t) => [q * Math.cos(t), q * Math.sin(t)], tip = 7.4 * k + e * 1.6; s.moveTo(...P(r - w, a + PI2)); s.absarc(0, 0, r - w, PI2 + a, PI2 - a, true); s.lineTo(...P(r - h, PI2 - a + e)); s.lineTo(...P(r, PI2 - a - tip)); s.lineTo(...P(r + h, PI2 - a + e)); s.lineTo(...P(r + w, PI2 - a)); s.absarc(0, 0, r + w, PI2 - a, PI2 + a, false); s.lineTo(...P(r + h, PI2 + a - e)); s.lineTo(...P(r, PI2 + a + tip)); s.lineTo(...P(r - h, PI2 + a - e)); }
  else { const l = 12; s.moveTo(-fat, -w); s.lineTo(l, -w); s.lineTo(l - fat * 0.4, -h); s.lineTo(l + 7.4 + fat * 1.6, 0); s.lineTo(l - fat * 0.4, h); s.lineTo(l, w); s.lineTo(-fat, w); } s.closePath(); return s; }
const PI2 = Math.PI / 2, dlgOpen = () => !!document.querySelector('dialog[open]');
function showCues(dt) {
  const on = !play && !sim.given && !sim.build && !dlgOpen(), idle = on && !hand && !sim.held && !sim.act && sim.power < 0.02 && !turning && !(small() ? part().s.v : sim.wW || sim.wE || (st.stage === 0)); cueOn = near(cueOn, idle ? 1 : 0, idle ? 4 : 14, dt || 1); if (idle && cueOn < 0.98) dirty = Math.max(dirty, 3); cueM.forEach(m => { m.opacity = cueOn; }); cues.visible = on && cueOn > 0.02; if (!cues.visible) return;
  const L = reach().filter(g => g.cue), key = (small() ? st.part + part().s.pick : st.toy + st.stage + st.shape + bigKey()) + L.length; if (key !== cueKey) { cueKey = key; cues.children.forEach(c => c.children.forEach(m => m.geometry.dispose())); cues.clear(); L.forEach(g => { const c = new T.Group(); [1.2, 0].forEach((fat, i) => { const m = new T.Mesh(new T.ShapeGeometry(arrowShape(fat, g), 24), cueM[i]); m.renderOrder = 20 + i; cueM[i].side = 2; c.add(m); }); c.matrixAutoUpdate = false; cues.add(c); }); }
  L.forEach((g, i) => { const c = cues.children[i], [u, v] = g.glass ? [[Math.cos(cs.az), 0, -Math.sin(cs.az)], [-Math.sin(cs.az) * Math.sin(cs.el), Math.cos(cs.el), -Math.cos(cs.az) * Math.sin(cs.el)]] : g.turn ? g.u ? [g.u, g.v] : AX[g.axis] : [g.dir, g.side || [g.dir[1], -g.dir[0], 0]], U = new T.Vector3(...u), V = new T.Vector3(...v); c.matrix.makeBasis(U, V, U.clone().cross(V)); if (g.turn && g.tilt) c.matrix.multiply(new T.Matrix4().makeRotationZ(g.tilt)); c.matrix.setPosition(...(g.cueAt || g.at)); c.matrixWorldNeedsUpdate = true; });
}

/* ---------- ways to look, and building it up piece by piece ---------- */
const same = (a, b) => Math.abs(Math.sin((a - b) / 2)) < 0.02;
function look(name) { const v = VIEWS[name], on = view && view.name === name; view = on || !v ? null : { az: cs.az + Math.atan2(Math.sin(v[0] - cs.az), Math.cos(v[0] - cs.az)), el: v[1], name }; if (!view) cs.az = Math.atan2(Math.sin(cs.az), Math.cos(cs.az)); dirty = 120; Sound.wake(); chips(); }
const SHORT = { 'Pivot near the load': 'By the load', 'In the middle': 'Middle', 'Near your hand': 'By your hand', 'Oil tube only': 'Oil only', 'Small turns big': 'Small to big', 'Big turns small': 'Big to small', 'Three in a row': 'Three', 'DC: one way': 'DC', 'AC: out and back': 'AC', 'Lead it by hand': 'By hand', 'Coils take turns': 'Coils' };   // on a phone
/* the row beside Play: the choices of a small machine, or the things this toy can do. On a phone it slides sideways */
function chips() {
  const v = $('views'), sm = small(), s = st.stage, car = st.toy === 'car', wr = car && wears(), key = [sm, s, st.part, find, sm && part().s.pick, st.toy, view && view.name, bare, buildTo, sim.build == null, out, flipped, st.cut, st.newer, sim.bend, st.shape, wr && wr.join(), W < 520].join(); if (v.dataset.k === key) return;
  const same = sm && v.dataset.p === st.part && v.children.length === part().chips.length; v.dataset.k = key; v.dataset.p = sm ? st.part : ''; if (same) { [...v.children].forEach((b, i) => b.setAttribute('aria-pressed', i === part().s.pick)); seeChip(); return; }
  const x0 = v.dataset.w === st.toy + s ? v.scrollLeft : 0; v.dataset.w = st.toy + s; v.replaceChildren(); const add = (text, on, fn, cls = '') => v.append(el('button', text, { on: fn, class: cls, ...(on === null ? {} : { 'aria-pressed': !!on }) })), after = () => { v.scrollLeft = x0; more4(); };
  if (sm) { const q = part(); q.chips.forEach((c, i) => add(W < 520 && SHORT[c] || c, q.s.pick === i, () => { Sound.wake(); if (play) { stay = true; lent = 0; setPlay(1); enter(tale.findIndex(b => b.pick === i)); return; } q.s.pick = i; q.s.tapped = true; Sound.knock(); dirty = 200; chips(); makeTags(); panel(); })); after(); seeChip(); return; }
  if (find) { const q = WORDS.small[find], k = find; add(`Back to the ${q.back || q.name.toLowerCase()}`, null, () => pickPart(k), 'main'); add(`The whole ${q.toy ? 'train' : 'car'}`, null, () => settle()); after(); return; }
  const n = cur().layers.length; if (sim.build != null) { add('Back', null, () => stepBuild(-1), buildTo > 1 ? '' : 'off'); v.append(el('span', `${buildTo} of ${n}`, { class: 'count' })); add(buildTo < n ? 'Next piece' : 'Start again', null, () => stepBuild(1), 'main'); add('Finish', null, () => stepBuild(0)); after(); return; }
  if (!s) { if (car) { add('Swap the front', null, () => swap(0), 'main'); add('Swap the back', null, () => swap(1), 'main'); if (wr.some(q => q !== st.shape)) add('Its own tops', null, () => { delete st.wear[st.shape]; save(); chips(); dirty = 200; }); } add('Turn it over', flipped, () => { flipped = !flipped; dirty = 120; chips(); }); after(); return; }
  if (s === 3) { if (car) add(st.cut ? (rear6() || inV() ? 'Show the cylinders' : 'Show one cylinder') : 'Show the back axle', null, () => { st.cut = st.cut ? 0 : 1; sim.bend = 0; sim.big = 0.3; Sound.wake(); Sound.knock(); settle(); }); if (st.toy === 'diesel') ['Older: DC', 'Newer: AC'].forEach((n, i) => add(n, !!st.newer === !!i, () => { if (!!st.newer === !!i) return; st.newer = i; save(); sim.big = 0.3; Sound.wake(); Sound.knock(); if (play) begin(); settle(); })); if (bigKey() === 'axle') add(sim.bend ? 'Go straight' : 'Go round a bend', null, () => { sim.bend = sim.bend ? 0 : 1; if (play) { setPlay(1); enter(sim.bend); } Sound.wake(); dirty = 160; chips(); }, 'main'); after(); return; }
  add(bare ? 'Body on' : 'Body off', null, () => { bare = lid = !bare; Sound.wake(); Sound.knock(); dirty = 120; chips(); }, 'main');
  if (car) { for (const k of ['steer', 'bump', 'brake', 'gear']) add({ bump: 'Bump', gear: 'Gears' }[k] || ACTS[k].name, null, () => ask(k)); if (cur().work) add(cur().work, null, () => ask('work')); }
  if (s === 2) { const w = words().take.replace('drive ', ''); add(out ? `Put the ${w} back` : `Lift the ${w} out`, null, () => { out = !out; bare = out; if (play) begin(); Sound.wake(); Sound.knock(); dirty = 120; chips(); makeTags(); }); }
  add('Build it up', null, () => stepBuild(1)); { const turns = Object.keys(VIEWS); add('Turn it', null, () => { const i = view ? turns.indexOf(view.name) : -1; if (i === turns.length - 1) look(view.name); else look(turns[i + 1]); }); } after();
}
// a fade at the edge shows there is more to slide to, and the chosen one is kept in sight
const more4 = () => { const v = $('views'); v.classList.toggle('more', v.scrollWidth > v.clientWidth + 2 && v.scrollLeft + v.clientWidth < v.scrollWidth - 6); }, seeChip = () => { const v = $('views'), b = v.querySelector('[aria-pressed=true]'); if (b) { const a = b.offsetLeft - v.offsetLeft; if (a < v.scrollLeft || a + b.offsetWidth > v.scrollLeft + v.clientWidth - 30) v.scrollLeft = a - 30; } more4(); }; $('views').addEventListener('scroll', more4, { passive: true });
/* the tops of the wooden cars lift off and fit on any of the others. Only in "It goes": the parts inside belong to a car's own tops */
const TOPS = Object.keys(Machines.CARS); if (!st.wear || typeof st.wear !== 'object') st.wear = {};
function wears() { const w = st.wear[st.shape] || [], k = Machines.CARS[st.shape] ? st.shape : 'car'; return [Machines.CARS[w[0]] ? w[0] : k, Machines.CARS[w[1]] ? w[1] : k]; }
function swap(i) { const w = wears(); w[i] = TOPS[(TOPS.indexOf(w[i]) + 1) % TOPS.length]; st.wear[st.shape] = w; save(); Sound.wake(); dirty = 200; chips(); note(`${i ? 'Back' : 'Front'}: ${Machines.CARS[w[i]].name.toLowerCase()}`); }
function hopping(dt) {
  const t = toys.car; if (st.toy !== 'car' || !t.swap) return; const k = Machines.CARS[st.shape] ? st.shape : 'car', want = st.stage || find ? [k, k] : wears(), w = [t.wear.f, t.wear.b], h = sim.hop, off = [0, 1].map(i => w[i] !== want[i]); if (!off[0] && !off[1] && !h[0] && !h[1]) return; dirty = Math.max(dirty, 90);
  [0, 1].forEach(i => { if (off[i]) { if (!h[i]) Sound.hit('latch', 0.6); h[i] = Math.min(1, h[i] + dt * 5.5); } else if (h[i]) { h[i] = Math.max(0, h[i] - dt * (2.5 + 7 * (1 - h[i]))); if (!h[i]) { Sound.knock(); buzz(16); } } });
  if ((off[0] || off[1]) && off.every((q, i) => !q || h[i] === 1)) { t.swap(...want); if (!st.stage) snap('car'); shelfMark(); }
}
function stepBuild(d) { const n = cur().layers.length; Sound.wake(); Sound.knock(); dirty = 200; if (!d) { sim.build = null; buildTo = 0; } else if (sim.build == null) { sim.build = 0; buildTo = 1; bare = false; out = false; if (play) steady(); } else if (d > 0 && buildTo === n) { sim.build = 0; buildTo = 1; } else buildTo = clamp(buildTo + d, 1, n); beatT = 0; if (play && sim.build == null) begin(); makeTags(); chips(); panel(); steady(); }

/* ---------- the grown-up's panel ---------- */
const el = (tag, text, o = {}) => { const e = document.createElement(tag); if (text) e.textContent = text; for (const k in o) k === 'on' ? e.addEventListener('click', o.on) : e.setAttribute(k, o[k]); return e; };
function panel() {
  document.body.dataset.toy = st.toy; shelfMark(); $('steps').hidden = small(); if (!small()) { if (!$('steps').children.length) $('steps').append(...STAGES.map((q, i) => { const b = el('button', q.name, { on: () => pickStage(i) }); b.append(el('small', q.age)); return b; })); [...$('steps').children].forEach((b, i) => b.setAttribute('aria-pressed', i === st.stage && !find)); }
  card(); const w = small() && WORDS.small[st.part], T2 = []; if (w && w.at) T2.push(tg(`Find it in the ${w.toy ? 'train' : 'car'}`, null, showIn, 'main')); else if (!find) T2.push(tg('See the real one', null, () => { real(); show('dReal'); $('dReal').scrollTop = 0; }, 'main')); $('tools').replaceChildren(...T2); $('restimg').src = shots[small() ? 'p_' + st.part : st.toy] || '';
  const L = small() && REAL.small && REAL.small[st.part]; $('links').replaceChildren(); if (L) { const u = el('ul'); for (const [t, h, n] of L) { const li = el('li'); li.append(el('a', t, { href: h, target: '_blank', rel: 'noopener' }), el('small', n)); u.append(li); } $('links').append(el('b', 'Watch and read'), u); }
}
// the button at the top left, and the shelf it opens
const shelfMark = () => { const k = small() ? 'p_' + st.part : st.toy; if (!shots[k] && small()) snapSmall(st.part); $('pick').querySelector('img').src = shots[k] || ''; $('pick').querySelector('span').textContent = small() ? WORDS.small[st.part].name : WORDS[st.toy].name; };
function openShelf() {
  Simple.ORDER.forEach(k => { if (!shots['p_' + k]) snapSmall(k); }); const box = $('shelf'), tile = (k, name, on, fn, from) => { const b = el('button', '', { 'aria-pressed': on, on: () => { $('dShelf').close(); fn(); } }); b.append(el('img', '', { src: shots[k], alt: '' }), el('span', name)); if (from) b.append(el('small', `from ${from}`)); return b; }, row = (title, cls, L) => { const d = el('div', '', { class: 'shelf ' + cls }); d.append(...L); box.append(el('h3', title), d); };
  box.replaceChildren(); row('The toys', 'big', Object.keys(toys).map(k => tile(k, WORDS[k].name, k === st.toy, () => pickToy(k)))); for (const [title, L] of Simple.GROUPS) row(title, '', L.map(k => tile('p_' + k, WORDS.small[k].name, small() && k === st.part, () => pickPart(k), (WORDS.teach[k] || {}).from))); show('dShelf'); $('dShelf').scrollTop = 0; const on = box.querySelector('[aria-pressed=true]'); if (on) { on.focus({ preventScroll: true }); $('dShelf').scrollTop = Math.max(0, on.offsetTop - 260); }
}
$('pick').addEventListener('click', () => { Sound.wake(); openShelf(); }); $('more').addEventListener('click', () => { more(); show('dMore'); }); $('about').addEventListener('click', () => { st.open = !st.open; save(); $('about').setAttribute('aria-expanded', st.open); $('sheet').scrollTop = 0; fit(); dirty = 120; }); $('about').setAttribute('aria-expanded', !!st.open);
// the words: first what to do or point at, then what to say, then more for the grown-up
const sayOf = (k, i) => { const w = WORDS.small[k], t = WORDS.teach[k] || {}, L = t[AGES[st.age][1]]; return (L && L[i]) || w.say[i]; }, lesson = () => { if (small()) return WORDS.teach[st.part] || {}; const T1 = WORDS.teachToy; const k = bigKey(); return st.stage === 3 && T1[k] && !Array.isArray(T1[k]) ? T1[k] : (T1[st.toy] || [])[st.stage] || {}; };
const lines = say => { $('say').className = say.join('').length < (H < 480 ? 70 : 26) ? 'line' : say.join('').length > 56 ? 'long' : ''; $('say').replaceChildren(...say.map(x => el('span', x))); };
const HANDS = { car: ['Push the toy along with a finger and let go. Or hold still anywhere, and it goes.', 'Turn a wheel with a finger. Tap the body and it bounces on its springs. Drag beside it to look round.', 'Put a finger on the red engine and go round and round. Keep going and it starts. The wheels and the steering wheel turn too.', 'Put a finger on it and go round in a circle. Keep going and it starts.'], steam: ['Push the train along with a finger and let go. Or hold still anywhere, and it goes.', 'Turn a wheel with a finger, and watch the rods.', 'Turn a wheel with a finger, and follow the push back along the rods to the piston.', 'Put a finger on the wheel and go round in a circle.'], diesel: ['Push the train along with a finger and let go. Or hold still anywhere, and it goes.', 'Turn a wheel with a finger.', 'Put a finger on the red engine and go round and round. Keep going and it starts, and the lights run to the motors.', 'Put a finger on the engine and go round in a circle. Keep going and it starts.'] };
function card() {
  const b = beat(), w = words(), t = find || sim.build != null ? {} : lesson(); ['point', 'like', 'ask', 'again'].forEach(k => put(k, '', '')); $('ages').hidden = !small(); if (t.ask) { put('ask', 'Ask, then wait', t.ask); put('again', 'Back to the real thing', t.again); }
  if (small()) { const w = WORDS.small[st.part], i = part().s.pick; put('first', 'With the real thing first', w.first); put('point', 'Point to', w.point[i]); if (t.like) put('like', 'Act it out', t.like[i]); put('hands', 'Reach in', w.hand); lines(sayOf(st.part, i)); more2('How it works', w.know); return; }
  if (find) { const q = WORDS.small[find]; put('first', q.name, q.where(cur())); put('hands', 'Reach in', FIND[find] ? 'Hold still on the car to see it work again, and drag to look at it from another side.' : 'Hold still to make it go, and drag to look at it from another side.'); lines([`Here it is in the ${q.toy ? 'train' : 'car'}.`]); $('say').className = 'line'; more2('', ''); return; }
  if (sim.build != null) { const q = WORDS.build(cur())[buildTo - 1]; put('first', `Piece ${buildTo}`, q[1]); put('hands', '', ''); lines([q[0]]); $('say').className = 'line'; more2('For you', q[2]); return; }
  const c = w.s[st.stage]; if (b && b.point) put('point', 'Point to', b.point); put('first', 'With the toy first', c.first); put('hands', 'Reach in', st.stage === 3 && bigKey() === 'axle' ? 'Slide a finger across it, and the wheels turn.' : HANDS[st.toy][st.stage]); lines(b && b.say || c.say); more2(`For you (${STAGES[st.stage].age})`, c.know);
}
const put = (id, lead, text) => { const p = $(id); p.replaceChildren(...(text ? [el('b', lead), document.createTextNode(text)] : [])); };
// how it works: the first few sentences, and the rest behind a word to tap
function more2(lead, text) { const L = text.match(/(?:No\. |[^.!?])+[.!?]+[”]?\s*/g) || [], n = L.length > 5 ? 3 : L.length, was = $('know').querySelector('details'), open = was && was.open && was.dataset.t === text; put('know', lead, L.slice(0, n).join('').trim()); if (n < L.length) { const d = el('details'); d.dataset.t = text; d.open = open; d.append(el('summary', 'More'), L.slice(n).join('').trim()); $('know').append(d); } }
$('ages').append(el('b', 'Words for age'), ...AGES.map(([n], i) => el('button', n, { on: () => { st.age = i; save(); ages(); card(); steady(); dirty = 60; } }))); const ages = () => [...$('ages').querySelectorAll('button')].forEach((b, i) => b.setAttribute('aria-pressed', i === st.age));
if (!AGES[st.age]) st.age = 1; ages();
const tg = (text, on, fn, cls) => { const b = el('button', text, { on: fn }); if (on !== null) b.setAttribute('aria-pressed', !!on); if (cls) b.className = cls; return b; };
// everything that is not about the toy in front of you lives in one list
function more() {
  const flip = (name, note, on, fn) => { const b = el('button', name, { role: 'switch', 'aria-checked': !!on, on: () => { fn(); save(); b.setAttribute('aria-checked', b.getAttribute('aria-checked') !== 'true'); panel(); } }); b.append(el('small', note), el('i')); return b; };
  const open = (name, note, id, fn) => { const b = el('button', name, { on: () => { $('dMore').close(); fn(); show(id); $(id).scrollTop = 0; } }); b.append(el('small', note), el('span', '', { class: 'go' })); return b; };
  const L = [flip('Sound', 'It follows what moves. There is no music.', st.sound, () => { st.sound = Sound.on = !st.sound; if (st.sound) Sound.wake(); }), flip('Slow motion', 'About half speed, for pointing at things.', st.slow, () => { st.slow = !st.slow; })]; if (navigator.vibrate) L.push(flip('Buzz', 'Small taps you can feel while you turn something.', st.buzz, () => { st.buzz = !st.buzz; buzz(20); }));
  if (small() || st.stage > 1) L.push(flip('Names', 'Labels on the parts.', st.names, () => { st.names = !st.names; makeTags(); dirty = 5; }));
  if (!small()) { L.push(open('Match your toy', 'Choose the shape and colour of the one in your hand.', 'dMatch', match)); if (st.stage < 3) L.push(open('Real size', 'Show it as long as the real one, side by side.', 'dSize', size)); }
  L.push(open('Using this together', 'How to use it with a young child, and when it rests.', 'dAbout', mins));
  const a = el('a', 'Drive them in Toy room', { href: 'https://robertwalterj.github.io/toy-room/', target: '_blank', rel: 'noopener' }); a.append(el('small', 'The same toys in a playroom. Opens the other app.'), el('span', '', { class: 'go' })); L.push(a); $('moreList').replaceChildren(...L);
}
function pickPart(k) { const was = small(); letGo(); find = null; if (was && k === st.part) return; st.toy = 'parts'; st.part = k; sim.power = 0; sim.coast = 0; settle(); greet(); if (!was) snapView = true; Sound.wake(); Sound.knock(); }
// jump to the car and point at the same part there
function showIn() { const k = st.part; st.toy = WORDS.small[k].toy || 'car'; st.stage = 2; Object.assign(sim, { x: 0, wE: 0, wW: 0, power: 0, out: 0, big: 0, open: 1, detail: 1 }); settle(k); const from = WORDS.small[k].from && WORDS.small[k].from(cur()); if (from) view = { az: from[0], el: from[1] }; snapView = true; Sound.knock(); if (FIND[k]) act(FIND[k](cur())); else { Sound.wake(); sim.coast = 3; } }
function settle(at = null) { calm(); find = at; bare = !!at; sim.solid = at && /spring|brake|steering|wheel|screw|grip/.test(at) ? 1 : 0; sim.tyres = at && /wheel|screw|grip/.test(at) ? 1 : 0; sim.noBrakes = at === 'spring' && /over|tractor/.test(cur().kind); out = lid = false; flipped = false; view = null; sim.build = null; buildTo = 0; cs.az = Math.atan2(Math.sin(cs.az), Math.cos(cs.az)); sim.held = false; sim.coast = 0; dirty = 150; Object.keys(toys).forEach(k => { toys[k].root.visible = k === st.toy; }); makeTags(); chips(); panel(); save(); resize(); steady(); if (play === 1 || (play && resume)) begin(); else if (play) setPlay(0); }
function pickToy(k) { if (k === st.toy && !find) return; find = null; if (small()) snapView = true; st.toy = k; Object.assign(sim, { x: 0, wE: 0, wW: 0, power: 0, current: 0, out: 0, big: st.stage === 3 ? 0.3 : 0 }); settle(); Sound.wake(); Sound.knock(); }
function pickStage(i) { if (i === st.stage && !find) return; find = null; st.stage = i; settle(); greet(); Sound.wake(); Sound.knock(); }
function match() {
  const re = () => { build(st.toy); snap(st.toy); settle(); match(); };
  $('shapes').replaceChildren(...(st.toy === 'car' ? [el('h3', 'Shape'), (() => { const d = el('div', '', { class: 'pick' }); for (const k in Machines.CARS) d.append(el('button', Machines.CARS[k].name, { 'aria-pressed': st.shape === k, on: () => { st.shape = k; re(); } })); return d; })(), ...((Machines.CARS[st.shape] || {}).note ? [el('p', Machines.CARS[st.shape].note)] : [])] : []));
  const d = el('div', '', { class: 'pick sw' }); d.append(el('button', 'As sold', { class: 'txt', 'aria-pressed': !st.colour[st.toy], on: () => { st.colour[st.toy] = ''; re(); } })); for (const [n, c] of COLOURS) { const b = el('button', '', { 'aria-label': n, title: n, 'aria-pressed': st.colour[st.toy] === c, on: () => { st.colour[st.toy] = c; re(); } }); b.style.background = c; if (n === 'White') b.style.border = '2px solid #cfd6da'; d.append(b); } $('colours').replaceChildren(el('h3', 'Main colour'), d);
}
// photographs, numbers, recordings and links for the real machine. Everything shown here is stored with the page; links open other sites
let clip = null; const hush = () => { if (clip) { clip.pause(); clip = null; } };
function real() {
  hush(); const r = REAL[st.toy === 'car' ? (rear6() ? 'rear' : inV() ? 'police' : 'car') : st.toy], a = (t, u) => el('a', t, { href: u, target: '_blank', rel: 'noopener' }), box = $('realBody'); $('realName').textContent = r.name;
  box.replaceChildren(el('p', r.intro), ...r.photos.map(p => { const f = el('figure'), c = el('figcaption', p.say + ' '), k = el('small', (p.src ? 'Photo: ' : 'See the photo by ') + p.by + ', '); k.append(a(p.licence, p.url)); c.append(k); const im = p.src && el('img', '', { src: 'media/' + p.src, alt: p.alt }); f.append(...(p.src ? [im] : []), c); return f; }));
  if (r.sounds.length) box.append(el('h3', 'Hear it')); for (const q of r.sounds) { const d = el('div', '', { class: 'hear' }), b = el('button', 'Play', { class: 'btn', on: () => { const was = clip && b.textContent === 'Stop'; hush(); box.querySelectorAll('.hear .btn').forEach(x => { x.textContent = 'Play'; }); if (was) return; clip = new Audio('media/' + q.src); clip.volume = 0.6; clip.onended = () => { b.textContent = 'Play'; }; clip.play().catch(() => { b.textContent = 'Play'; }); b.textContent = 'Stop'; } }), t = el('span', q.say + ' '), k = el('small', (q.src ? 'Recording: ' : 'Listen on Wikimedia Commons, ') + q.by + ', '); k.append(a(q.licence, q.url)); t.append(k); d.append(...(q.src ? [b] : []), t); box.append(d); }
  box.append(el('h3', 'In numbers'), (() => { const d = el('dl'); for (const [k, v] of r.facts) d.append(el('dt', k), el('dd', v)); return d; })(), el('h3', 'Watch and read'), (() => { const u = el('ul'); for (const [t, h, n] of r.links) { const li = el('li'); li.append(a(t, h), document.createTextNode(' ' + n)); u.append(li); } return u; })(), el('p', r.model));
}
$('dReal').addEventListener('close', hush);
function size() { const b = $('cardbox'); $('ppm').value = st.ppm; $('len').value = st.len[st.toy]; const paintBox = () => { b.style.width = 85.6 * st.ppm + 'px'; b.style.height = 54 * st.ppm + 'px'; $('sizeOn').textContent = st.real ? 'Fit the screen again' : 'Show it at real size'; }; paintBox();
  $('ppm').oninput = e => { st.ppm = +e.target.value; paintBox(); save(); dirty = 90; }; $('len').oninput = e => { const v = +e.target.value; if (v >= 4 && v <= 30) { st.len[st.toy] = v; save(); dirty = 90; } }; $('sizeOn').onclick = () => { st.real = !st.real; save(); $('dSize').close(); panel(); dirty = 120; }; }
function mins() { $('mins').replaceChildren(...[2, 3, 5, 10].map(n => el('button', n + ' minutes', { 'aria-pressed': st.mins === n, on: () => { st.mins = n; save(); mins(); } }))); }
document.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', () => b.closest('dialog').close()));

/* ---------- the first visit, and short notes ---------- */
function greet() { const on = !st.seen && !small() && !play && !sim.given && st.stage === 0; $('hint').textContent = 'Touch and hold. It goes.'; $('hint').hidden = $('touch').hidden = !on; }
const seen = () => { if (!st.seen) { st.seen = true; save(); } greet(); }; stage.addEventListener('pointerdown', seen, true);
let noteT; const note = text => { $('note').textContent = text; $('note').classList.add('on'); clearTimeout(noteT); noteT = setTimeout(() => $('note').classList.remove('on'), 4500); };

/* ---------- handing over, and resting ---------- */
function give(v) { sim.given = v; sim.playT = 0; document.body.classList.toggle('given', v); if (v && document.documentElement.requestFullscreen) { try { document.documentElement.requestFullscreen().catch(() => {}); } catch (e) {} } else if (!v && document.fullscreenElement) document.exitFullscreen().catch(() => {}); greet(); resize(); dirty = 120; }
function rest(v) { setPlay(0); sim.resting = v; document.body.classList.toggle('resting', v); Sound.quiet(); if (!v) { sim.playT = 0; give(false); } }
$('give').addEventListener('click', () => { Sound.wake(); if (st.open) { st.open = false; $('about').setAttribute('aria-expanded', false); } give(true); note('To get your buttons back, hold the lock for one second.'); }); $('wake').addEventListener('click', () => rest(false));
{ const b = $('back'); let t0 = 0, id = 0; const run = () => { const p = (performance.now() - t0) / 1000; b.style.setProperty('--p', Math.min(100, p * 100) + '%'); if (p >= 1) { stop(); $('note').classList.remove('on'); give(false); } else id = requestAnimationFrame(run); }, stop = () => { cancelAnimationFrame(id); id = 0; b.style.setProperty('--p', '0%'); };
  b.addEventListener('pointerdown', e => { e.stopPropagation(); t0 = performance.now(); run(); note('Keep holding.'); }); for (const n of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(n, stop); b.addEventListener('keydown', e => { if (e.key === 'Enter') give(false); }); }

/* ---------- start ---------- */
new ResizeObserver(() => { resize(); steady(); }).observe(stage); resize(); Object.keys(toys).forEach(k => snap(k)); if (!WORDS[st.toy] || (!toys[st.toy] && !small())) st.toy = 'car'; settle(); sim.open = st.stage ? 1 : 0; sim.detail = st.stage >= 2 ? 1 : 0; sim.big = st.stage === 3 ? 1 : 0; sim.edge = 200; sim.half = 110; if (!small()) toys[st.toy].root.scale.setScalar(st.stage === 3 ? 0.52 : 1);
greet(); document.fonts && document.fonts.ready.then(() => { tagEls.forEach(g => { g.w = 0; }); dirty = Math.max(dirty, 5); steady(); });
window.__app = { act, ACTS, ask, setPlay, reach, ins, fit, swap, wears, shelf: openShelf, hand: () => hand, play: () => play, beat, tale: () => tale, SHOW, pickPart, showIn, choose: i => { const q = part(); q.s.pick = i; q.s.tapped = true; chips(); makeTags(); panel(); }, build, snap, shots, R, scene, cam, aimCam, redraw: () => { dirty = 5; }, st, sim, toys, big, pickToy, pickStage, take: v => { out = v; bare = v; panel(); chips(); }, look, stepBuild, body: v => { bare = lid = !v; }, turn: (az, el) => { view = { az, el }; }, flip: v => { flipped = v; panel(); }, step, draw, give, rest, snapNow: () => { snapView = true; }, wake: () => { dirty = 200; } };
requestAnimationFrame(tick);
}
