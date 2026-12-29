// Flat-foamy flight physics. Pure maths, no drawing: world.js feeds it sticks and reads the state back.
window.SIM = (make => Object.assign(make(), { create: make }))(() => { // SIM is the visitor's plane; SIM.create() gives another plane on the same physics
const V = (x, y, z) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion(), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1), G = 9.81, HALF_PI = Math.PI / 2, NEAR = 110;
const S = { p: V(0, 3, 30), v: V(0, 0, -8), q: Q(), w: V(0, 0, 0), thr: .45, c: [0, 0, 0], easy: true, down: 0, wind: V(0, 0, 0), t: 0, demo: null, fly: null, bank: 0, bounds: null, grounded: false, mouse: false, aim: { yaw: 0, pitch: 0 }, trim: .06, fix: V(0, 0, 0), servo: [0, 0, 0], now: .45, stall: 0 };
const events = []; const emit = (type, data) => events.push([type, data]);
const fwd = () => V(0, 0, -1).applyQuaternion(S.q), up = () => V(0, 1, 0).applyQuaternion(S.q), right = () => V(1, 0, 0).applyQuaternion(S.q);
const heading = () => { const f = fwd(), u = up(), a = Math.hypot(f.x, f.z) > .3 ? f : u.multiplyScalar(-Math.sign(f.y)); return Math.atan2(-a.x, -a.z); };
const attitude = (yaw, pitch = 0, roll = 0) => Q().setFromEuler(new THREE.Euler(pitch, yaw, -roll, 'YXZ'));
function rateTo(q, gain) { const e = S.q.clone().invert().multiply(q); if (e.w < 0) e.set(-e.x, -e.y, -e.z, -e.w); const s = Math.hypot(e.x, e.y, e.z); return s < 1e-6 ? V(0, 0, 0) : V(e.x, e.y, e.z).multiplyScalar(2 * Math.atan2(s, e.w) / s * gain); }

function reset(p, yaw = 0) { S.p.copy(p); S.v.set(-Math.sin(yaw) * 8.5, 0, -Math.cos(yaw) * 8.5); S.q.copy(attitude(yaw, .1)); S.w.set(0, 0, 0); S.thr = S.now = .45; S.stall = 0; S.down = 0; S.demo = null; S.yaw = yaw; S.bank = 0; S.aim.yaw = yaw; S.aim.pitch = 0; S.fix.set(0, 0, 0); S.servo = [0, 0, 0]; trick.clear(); }
const along = (yaw, pitch) => V(-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch));

/* ---- manoeuvres he can show you: an autopilot that only moves the sticks ---- */
const DEMO = { hover: ['Hover', 7], knife: ['Knife edge', 4.5], roller: ['Rolling circle', 9], loop: ['Loop', 4], tumble: ['Tumble', 2.2], harrier: ['Harrier', 6] };
function show(id) { S.demo = { id, t: 0, end: DEMO[id][1], yaw: heading(), y: Math.max(S.p.y, id === 'tumble' || id === 'loop' ? 7 : 3), turned: 0, x: S.p.x, z: S.p.z }; emit('say', DEMO[id][0]); }
function pilot(dt) { // returns wanted body rates and throttle
  const d = S.demo, hold = d.y - S.p.y, climb = clamp(hold * 1.1, -2.2, 2.2) - S.v.y; d.t += dt; let want, thr;
  if (d.id === 'hover') {
    const q = attitude(d.yaw, 0).multiply(Q().setFromAxisAngle(X, HALF_PI)); // nose straight up, then lean against drift
    const lean = V(-S.v.x * .14, 0, -S.v.z * .14).clampLength(0, .5), tilt = Q().setFromAxisAngle(V(lean.z, 0, -lean.x).normalize(), lean.length()); d.turned += dt * .7;
    want = rateTo(tilt.multiply(q).multiply(Q().setFromAxisAngle(Z, d.turned)), 6); thr = clamp(1 / S.fly.tw + climb * .16, .1, 1);
  } else if (d.id === 'knife') {
    const r = HALF_PI * clamp(d.t * 2.4, 0, 1); want = rateTo(attitude(d.yaw, clamp(.2 + climb * .16, 0, .75), r), 7); thr = .62;
  } else if (d.id === 'roller') {
    d.roll = (d.roll || 0) + dt * 3.1; const yaw = d.yaw + d.t * .42; want = rateTo(attitude(yaw, clamp(.17 + climb * .12, -.1, .6), d.roll), 8); want.z -= 3.1; thr = .55;
  } else if (d.id === 'loop') {
    if (d.t < .45) { want = rateTo(attitude(d.yaw, 0), 6); thr = .8; } else { want = V(2.9, 0, 0); d.turned += S.w.x * dt; thr = .95 - .55 * clamp(-fwd().y, 0, 1); if (d.turned > Math.PI * 1.96) d.end = 0; }
  } else if (d.id === 'tumble') {
    if (d.t < .55) { want = rateTo(attitude(d.yaw, .95), 6); thr = 1; } else { want = V(-9.5, 5.5, -5.5); thr = 1; }
  } else { want = rateTo(attitude(d.yaw, .78, Math.sin(d.t * 5) * .07), 6); thr = clamp(.5 + climb * .14, .2, 1); }
  if (d.t >= d.end) { S.demo = { id: 'out', t: 0, end: 1.1, yaw: heading(), y: S.p.y, turned: 0 }; }
  if (d.id === 'out') { want = rateTo(attitude(d.yaw, .16), 6); thr = .65; if (d.t >= d.end) S.demo = null; }
  return [want, thr];
}

/* ---- trick spotter. Three ways to see a trick: turns (rolls, loops, spins, tumbles) are counted from start to end and named by how they were flown,
   held attitudes (hover, harrier, knife edge) need a moment to count, and moves with a shape (wall, stall turn, point roll) are caught when they finish ---- */
const PTS = { 'Tumble': 40, 'Blender': 120, 'Flat spin': 45, 'Inverted flat spin': 60, 'Knife edge spin': 90, 'Torque roll': 80, 'Rolling circle': 110, 'Rolling harrier': 60, 'Snap roll': 40, 'Slow roll': 45, 'Roll': 25, 'Vertical roll': 35, 'Diving roll': 25, 'Waterfall': 80, 'Loop': 45, 'Tight loop': 60, 'Outside loop': 65, // for each full turn
  'Hover': 40, 'Harrier': 25, 'Harrier turn': 40, 'Inverted harrier': 45, 'Elevator': 35, 'Knife edge': 40, 'Inverted': 20, // for each second
  'Wall': 60, 'Parachute': 60, 'Stall turn': 60, 'Immelmann': 60, 'Split S': 50, '4 point roll': 90 }; // once
const run = () => ({ on: false, turn: 0, t: 0, gap: 0, sum: {}, low: 9, sign: 0 }), TAU = Math.PI * 2, HELD = .6;
const trick = { name: '', hold: 0, score: 0, t: 0, roll: run(), loop: run(), spin: run(), wild: run(), still: { name: '', t: 0, off: 0, low: 9 }, level: -9, dive: -9, half: -9, rolled: -9, swing: 0, up: -9, quart: { i: null, n: 0, d: 0, t: -9, still: 0 }, path: null,
  clear() { this.name = ''; this.hold = this.score = 0; for (const k of ['roll', 'loop', 'spin', 'wild']) this[k] = run(); this.still = { name: '', t: 0, off: 0, low: 9 }; this.level = this.dive = this.half = this.rolled = this.up = -9; this.swing = 0; this.quart = { i: null, n: 0, d: 0, t: -9, still: 0 }; this.path = null; },
  done(name, times, low) { if (!name || S.demo ) return; emit('trick', [name, Math.max(1, Math.round(PTS[name] * times * (low < 2.5 ? 2 : 1)))]); },
  // follows one kind of turning. ok: it is happening now. rate: signed speed. what(run): its name, or '' when it is nothing
  count(k, ok, rate, dt, more, what) { const R = this[k], sign = Math.sign(rate); let ended = false;
    if (ok && (!R.on || sign === R.sign)) { if (!R.on) { Object.assign(R, run(), { on: true, sign }); R.from = { f: more.f, u: more.u, y: S.p.y }; } R.gap = 0; R.last = { u: more.u, y: S.p.y }; R.t += dt; R.turn += Math.abs(rate) * dt; R.low = Math.min(R.low, S.p.y); for (const q in more) if (typeof more[q] === 'number') R.sum[q] = (R.sum[q] || 0) + more[q] * dt; }
    else if (R.on && ((R.gap += dt) > .12 || ok)) { R.on = false; ended = true; } R.avg = q => (R.sum[q] || 0) / Math.max(R.t, .001); const name = (R.on || ended) && R.turn > TAU * .92 ? what(R) : ''; if (ended && name) this.done(name, R.turn / TAU, R.low); R.ended = ended; return R.on ? name : ''; },
  look(dt, sp) { this.t += dt;
    const f = fwd(), u = up(), r = right(), w = S.w, m = w.length(), t = this.t, x = Math.abs(w.x), y = Math.abs(w.y), z = Math.abs(w.z), stall = S.stall || 0, wy = w.x * r.y + w.y * u.y - w.z * f.y, vy = S.v.y, a = Math.abs(S.aoa || 0);
    let bend = 0; if (sp > 1.5 && Math.hypot(S.v.x, S.v.z) > 1) { const h = Math.atan2(S.v.x, S.v.z); if (this.path !== null) bend = Math.atan2(Math.sin(h - this.path), Math.cos(h - this.path)); this.path = h; } else this.path = null;
    const more = { f: f.y, u: u.y, fy: f.y, uy: u.y, ry: Math.abs(r.y), stall, sp, vy, bend: bend / Math.max(dt, 1e-4), tight: sp / Math.max(x, .1), z, wx: w.x, side: Math.max(x, y) };
    const wild = this.count('wild', m > 5.5 && Math.max(x, y, z) < .88 * m && Math.max(x, y) > .42 * m && Math.min(Math.max(x, y), Math.max(z, Math.min(x, y))) > 2.4, m, dt, more, R => R.turn < TAU * 1.8 && R.avg('wx') > 0 && R.avg('z') > R.avg('side') ? 'Snap roll' : 'Tumble');
    const spin = this.count('spin', !this.wild.on && Math.abs(wy) > 2 && y > .6 * m && Math.abs(u.y) > .6 && Math.abs(f.y) < .65 && vy < -.6 && (stall > .35 || sp < 5), wy, dt, more, R => t - this.rolled < 2.5 + R.t && R.avg('uy') < 0 ? 'Blender' : R.avg('uy') < 0 ? 'Inverted flat spin' : 'Flat spin');
    const steep = f.y > .8 && sp < 5, roll = this.count('roll', !this.wild.on && z > (steep ? .6 : 1) && z > .72 * m, w.z, dt, more, R => { const n = R.avg('fy'), v = R.avg('sp'), slow = TAU / Math.max(.01, R.turn / R.t); return n > .75 && v < 5 ? 'Torque roll' : n > .55 ? 'Vertical roll' : n < -.55 ? 'Diving roll' : Math.abs(R.sum.bend || 0) > 1.5 && Math.abs(R.avg('bend')) > .25 && R.turn > 9 ? 'Rolling circle' : R.avg('stall') > .4 && slow < 1.4 ? 'Snap roll' : v < 7 && (n > .18 || R.avg('stall') > .25) ? 'Rolling harrier' : slow > 2.6 ? 'Slow roll' : 'Roll'; });
    if (this.roll.ended && this.roll.turn > 3 && this.roll.avg('fy') < -.5 || this.roll.on && this.roll.turn > 3 && this.roll.avg('fy') < -.5) this.rolled = t;
    const loop = this.count('loop', !this.wild.on && x > 1 && x > .72 * m, w.x, dt, more, R => { const flat = R.avg('ry') > .65, small = R.avg('tight') < 1.3; return flat ? (R.avg('vy') < -.8 && small ? 'Knife edge spin' : '') : R.avg('ry') > .45 ? '' : R.sign < 0 ? (small ? 'Waterfall' : 'Outside loop') : small ? 'Tight loop' : 'Loop'; });
    if (loop) this.level = -9; // a loop is not a wall
    // half loops: over the top and rolled upright is an Immelmann, rolled over and pulled through is a Split S
    if (this.loop.ended && this.loop.sign > 0 && this.loop.turn > 2.5 && this.loop.turn < 4.1 && Math.abs(this.loop.from.f) < .4) { const F = this.loop.from, E = this.loop.last, d = E.y - F.y; if (F.u > .7 && E.u < -.6 && d > 1.2) this.half = t; else if (F.u < -.6 && E.u > .6 && d < -1.2) this.done('Split S', 1, this.loop.low); }
    if (t - this.half < 1.8 && u.y > .85 && Math.abs(f.y) < .45) { this.half = -9; this.done('Immelmann', 1, S.p.y); }
    // wall: from fast and level straight to standing on the tail. Parachute: out of a dive into a flat stop
    if (Math.abs(f.y) < .35 && u.y > .6 && sp > 6.5) this.level = t; this.stood = f.y > .84 && sp < 4.2 && x < 1.5 ? (this.stood || 0) + dt : 0; if (this.stood > .15 && t - this.level < 1.5) { this.level = -9; this.done('Wall', 1, S.p.y); }
    this.fell = f.y < -.7 && vy < -4.5 && x < 1.5 ? (this.fell || 0) + dt : 0; if (this.fell > .3) this.dive = t; this.flat = Math.abs(f.y) < .5 && u.y > .7 && a > .6 && sp < 5.5 && x < 1.5 ? (this.flat || 0) + dt : 0; if (this.flat > .15 && t - this.dive < 1.3) { this.dive = -9; this.done('Parachute', 1, S.p.y); }
    // stall turn: climbs until it nearly stands still, swings round on the rudder, comes back down the same line
    if (f.y > .8 && sp < 4.5) { this.up = t; this.swing = 0; } else if (t - this.up < 2.2 && y > .55 * m) this.swing += y * dt; if (f.y < -.75 && t - this.up < 2.2 && this.swing > 1.3) { this.up = -9; this.done('Stall turn', 1, S.p.y); }
    // point roll: four short stops, a quarter turn apart, always the same way
    const Qr = this.quart; if (Math.abs(f.y) < .45 && sp > 4) { const b = Math.atan2(r.y, u.y) / HALF_PI, i = Math.round(b); if (z < 1.1 && Math.abs(b - i) < .2) { if ((Qr.still += dt) > .13) { const k = (i + 4) % 4; if (Qr.i !== k) { const d = Qr.i === null ? 0 : (k - Qr.i + 4) % 4; if ((d === 1 || d === 3) && t - Qr.t < 1.3 && (Qr.n === 0 || d === Qr.d)) { Qr.n++; Qr.d = d; } else { Qr.n = d === 1 || d === 3 ? 1 : 0; Qr.d = d; if (t - Qr.t >= 1.3) Qr.n = 0; } Qr.i = k; if (Qr.n === 4) { Qr.n = 0; this.done('4 point roll', 1, S.p.y); } } Qr.t = t; } } else Qr.still = 0; } else { Qr.i = null; Qr.n = 0; }
    // attitudes to hold
    let n = ''; const calm = z < 1.1 && x < 2 && !this.spin.on && !this.wild.on; if (calm) n = f.y > .86 && sp < 4 && Math.abs(vy) < 3 ? 'Hover' : Math.abs(r.y) > .9 && sp > 3 && Math.abs(f.y) < .6 ? 'Knife edge' : u.y < -.3 && a > .38 && sp < 7 && Math.abs(vy) < 3 && f.y > .15 ? 'Inverted harrier' : u.y < -.75 && sp > 3 ? 'Inverted' : u.y > .55 && a > .7 && vy < -1.6 && Math.abs(f.y) < .75 && sp < 7 ? 'Elevator' : f.y > .42 && f.y < .87 && u.y > .3 && a > .35 && sp < 7 && vy < 2.5 && vy > -1.6 ? (Math.abs(bend) / Math.max(dt, 1e-4) > .55 ? 'Harrier turn' : 'Harrier') : '';
    const H = this.still; if (n === H.name || H.name === 'Harrier turn' && n === 'Harrier') { H.off = 0; if (H.name) { H.t += dt; H.low = Math.min(H.low, S.p.y); } } else if (!H.name || (H.off += dt) > .25) { if (H.name && H.t > HELD) this.done(H.name, H.t, H.low); this.still = { name: n, t: 0, off: 0, low: 9 }; }
    const live = wild ? ['wild', wild] : spin ? ['spin', spin] : roll ? ['roll', roll] : loop ? ['loop', loop] : null, K = this.still; if (live) { const R = this[live[0]]; this.name = live[1]; this.hold = 1; this.score = PTS[live[1]] * R.turn / TAU; } else if (K.name && K.t > .25) { this.name = K.name; this.hold = K.t; this.score = PTS[K.name] * K.t; } else { this.name = ''; this.hold = this.score = 0; }
  } };

const mixed = (a, b, key) => a + (b - a) * Math.min(1, Math.abs(key) * 1.6);
function step(dt, stick) {
  const F = S.fly; S.t += dt;
  if (S.down > 0) { S.down -= dt; S.v.multiplyScalar(Math.exp(-dt * 5)); S.p.addScaledVector(S.v, dt); S.p.y = Math.max(S.p.y, .12); if (S.down <= 0) { const a = window.CLEAR ? CLEAR(S.p, heading(), S.bounds) : { p: V(S.p.x, 1.6, S.p.z), yaw: heading() }; reset(a.p, a.yaw); emit('up'); } return; }
  let [ail, ele, rud] = stick.map(v => clamp(v, -1, 1)), thr = S.thr, want = null, hands = null; if (S.demo && Math.max(Math.abs(ail), Math.abs(ele), Math.abs(rud)) > .35) S.demo = null;
  const inv = S.q.clone().invert(), gust = V(Math.sin(S.t * .7) * .5 + Math.sin(S.t * 2.3) * .25, Math.sin(S.t * 1.3) * .15, Math.cos(S.t * .9) * .4).multiplyScalar(S.wind.length() * .5), air = S.v.clone().sub(S.wind).sub(gust), vb = air.clone().applyQuaternion(inv), sp = air.length(), f = fwd(), u = up(), r = right();
  if (S.demo) [want, thr] = pilot(dt);
  else if (S.mouse) { // mouse aim: the pilot points at a spot, the plane banks and pulls its nose onto it. A held key takes over its own axis
    const A = S.aim, pull = .6 * sp * sp / .195 * .224 * F.lift; S.trim += (clamp(G / Math.max(pull, 1) / (F.slope || 3.4), 0, .15) * (1 - S.stall) - S.trim) * (1 - Math.exp(-dt * 4)); // the little nose-up that keeps it from sinking
    const low = S.p.y < 1.6 && ele > -.2 ? (1.6 - S.p.y) * .3 : 0, t = along(A.yaw, Math.min(1.5, Math.max(A.pitch, low ? 0 : -9) + low + S.trim * Math.cos(A.pitch))).applyQuaternion(inv), off = Math.acos(clamp(-t.z, -1, 1)), k = off / Math.max(.08, Math.sin(off));
    const level = Math.atan2(r.y, u.y) * Math.hypot(r.y, u.y), over = Math.atan2(t.x, Math.max(t.y, .12)), e = clamp((off - .05) / .4, 0, 1), foot = Math.min(1, Math.abs(rud) * 1.4), turn = e * e * (3 - 2 * e) * (1 - foot);
    // Same aircraft, same air as Full 3D: this pilot only moves the sticks. It pulls as hard as the wing can carry, and past the stall only for a spot far behind or when a key asks for it
    const path = sp > 2 ? ((S.load || 0) - u.y) * G / sp : 0, angle = Math.atan2(-vb.y, Math.max(Math.abs(vb.z), .01)), wild = Math.max(clamp((off - 1.5) / .6, 0, 1), clamp(1 - sp / 5, 0, 1)), most = path + (.27 - angle) * 9, least = path + (-.27 - angle) * 9;
    if (off < .2) { S.fix.x = clamp(S.fix.x + t.y * dt * 9, -.9, .9); S.fix.y = clamp(S.fix.y - t.x * dt * 9, -.9, .9); } else S.fix.multiplyScalar(Math.exp(-dt * 5)); // holds a little stick against torque and wind, like a thumb does
    const reach = (e, top) => Math.sign(e) * Math.min(Math.abs(e) * 5, top); want = V(reach(off > 2.8 ? off : t.y * k, F.pitch), reach(-t.x * k * .8, (F.yaw + F.vec) * .6), -reach(level * .7 * (1 - turn) + over * 1.1 * turn, F.roll));
    want.x += (clamp(want.x, Math.min(least, most), Math.max(least, most)) - want.x) * (1 - wild); want.x += S.fix.x; want.y += S.fix.y;
    if (foot > .05) want.x += (clamp((A.pitch + low + S.trim - Math.asin(clamp(f.y, -1, 1))) * 4.5, -2, 2) * Math.max(0, u.y) - want.x) * foot; // on the rudder: wings level, nose neither up nor down
    if (Math.abs(ele) > .04) want.z *= 1 - Math.min(1, Math.abs(ele) * 1.4); hands = [ail, ele, rud];
    thr = S.thr; // no help here: cut the power and it floats down, climb without power and it stalls
  } else if (S.easy) { // sticks ask for an angle, the plane holds it
    const bank = ail * 1.05, yawRate = -(ail * 1.2 + rud * 1.1), climb = ele * .75; S.bank += (bank - S.bank) * (1 - Math.exp(-dt * 6));
    S.yaw = S.yaw === undefined ? heading() : S.yaw + yawRate * dt; const low = S.p.y < 1.6 && ele > -.2 ? (1.6 - S.p.y) * .25 : 0; want = rateTo(attitude(S.yaw, .085 + climb + low + Math.abs(S.bank) * .1, S.bank), 6.5); thr = clamp(S.thr + Math.max(0, f.y) * .5 + (8 - sp) * .03, 0, 1);
  }
  if (S.demo || !S.easy) S.yaw = heading(); if (S.demo) { S.aim.yaw = S.demo.yaw; S.aim.pitch = 0; }
  // keep the flight inside the field: ease the plane round instead of a wall
  const B = S.bounds, out = B && Math.max(B.x0 - S.p.x, S.p.x - B.x1, B.z0 - S.p.z, S.p.z - B.z1, S.p.y - B.y); if (out > 0) { const cx = clamp(S.p.x, B.x0 + 30, B.x1 - 30), cz = clamp(S.p.z, B.z0 + 40, B.z1 - 40), yaw = Math.atan2(-(cx - S.p.x), -(cz - S.p.z)); want = rateTo(attitude(out === S.p.y - B.y ? heading() : yaw, S.p.y > B.y ? -.5 : .1), 2.6); thr = .6; S.yaw = heading(); S.aim.yaw = S.yaw; S.aim.pitch *= Math.exp(-dt * 2); S.demo = null; if (!S.away) emit('say', 'Turning back to the field'); S.away = true; hands = null; } else S.away = false;

  S.now += (thr - S.now) * (1 - Math.exp(-dt * 14)); thr = S.now; // a motor needs about a tenth of a second to spin up
  const D = 9, air2 = sp * sp / 64, along2 = (vb.z < 0 ? 1 : .03) * vb.z * vb.z / 64 + .05 * (vb.x * vb.x + vb.y * vb.y) / 64, wash = thr * NEAR / 64, feel = F.blown.map(b => Math.sqrt(clamp(along2 + wash * b, 0, 3.2))); // airflow over the elevator, rudder and ailerons: flying speed plus whatever the propeller blows on them
  const can = k => Math.min(1.3, .03 + .97 * k), top = V(F.pitch * can(feel[0]), F.yaw * can(feel[1]) + F.vec * thr, F.roll * can(feel[2])); // best rates right now. A motor that swings works at any speed, even standing still
  let c; if (hands) { // the thumbs: lead a little, never past the end of the stick, and a servo needs a moment to get there. A held key is that stick, all of it
    const lead = (w, now) => w + (w - now) * .6, to = [-clamp(lead(want.z, S.w.z) / top.z, -1, 1), clamp(lead(want.x, S.w.x) / top.x, -1, 1), -clamp(lead(want.y, S.w.y) / top.y, -1, 1)], quick = 1 - Math.exp(-dt * 32);
    c = S.servo = S.servo.map((v, i) => v + ((Math.abs(hands[i]) > .04 ? mixed(to[i], hands[i], hands[i]) : to[i]) - v) * quick); c = [...c];
  } else if (want) { c = [-clamp(want.z / top.z, -1, 1), clamp(want.x / top.x, -1, 1), -clamp(want.y / top.y, -1, 1)]; } else c = [ail, ele, rud]; if (F.elevons) { const both = Math.abs(c[0]) + Math.abs(c[1]); if (both > 1) { c[0] /= both; c[1] /= both; } } // one pair of surfaces does both jobs
  const target = V(c[1] * top.x, -c[2] * top.y, -c[0] * top.z), acc = target.sub(S.w), hold = k => D * (.35 + .65 * Math.min(1.4, k)); acc.x *= hold(feel[0]) * F.quick[0]; acc.y *= hold(Math.max(feel[1], F.vec * thr * .2)) * F.quick[1]; acc.z *= hold(feel[2]) * F.quick[2];
  const aoa = Math.atan2(-vb.y, Math.max(Math.abs(vb.z), .01)), st = clamp((Math.abs(aoa) - .2) / .22, 0, 1), sep = st * st * (3 - 2 * st) * clamp((sp - 1.5) / 3, 0, 1); S.stall = sep; // 0 while the air follows the wing, 1 once it has let go
  const loose = 1 - (F.steady || 0); // steady: how much of the wing drop, the rocking and the propeller's push a plane shrugs off. calm: big flat sides and wings that brake a tumble, harder the faster it turns
  acc.z += S.w.z * D * sep * .35 * loose + S.w.y * Math.sign(aoa) * sep * Math.min(1.2, air2) * 7 * loose; // a stalled wing damps roll less and drops on the side it yaws to: that is what makes snap rolls and spins
  acc.z += (Math.sin(S.t * 11) + Math.sin(S.t * 17.3)) * sep * Math.min(1, air2) * 3 * loose; // and it rocks a little
  if (F.calm) { const k = F.calm * S.w.length(); acc.x -= S.w.x * k; acc.y -= S.w.y * k; acc.z -= S.w.z * k * .25; }
  if (sp > .5) { const k = Math.min(1.3, sp * sp / 64) * (want && !hands ? 5 + 10 * sep * (1 - thr) * (1 - thr) : 15) * (vb.z > 0 ? 2.5 : 1); acc.x += vb.y / sp * k; acc.y -= vb.x / sp * k; } // tail keeps the nose near the airflow
  if (!want || hands) { acc.z += (thr * 1.1 - .5) * loose; acc.x += .5 * loose; acc.x += S.w.y * thr * .9 * loose; acc.y -= S.w.x * thr * .9 * loose; } // motor torque, and the spinning propeller pushing back when it is tipped over
  S.w.addScaledVector(acc, dt); const wl = S.w.length(); if (wl > 16) S.w.multiplyScalar(16 / wl); if (wl > 1e-5) S.q.multiply(Q().setFromAxisAngle(S.w.clone().normalize(), Math.min(wl, 16) * dt)).normalize();

  const n = sp > .05 ? sp : .05, qd = .6 * sp * sp / .195, sa = clamp(vb.y / n, -1, 1), cn = Math.sign(sa) * ((1 - sep) * 1.12 * Math.tanh((F.slope || 3.4) * Math.abs(sa)) + sep * ((F.high || .72) + .45 * Math.abs(sa))), lift = -qd * .2 * F.lift * cn, side = -qd * .085 * F.side * 1.2 * Math.tanh(2.8 * vb.x / n), flow = 1 - clamp(-vb.z / F.top, -.3, 1), brake = .0135 * (1 - thr) * (1 - thr); // each propeller runs out of pull at its own speed, and drags when the power is off
  const pull = thr * F.tw * G * flow, swing = (F.swing || 0) * c[2], a = V(side + pull * Math.sin(swing), lift, -.6 / .195 * (.017 * F.drag + brake) * sp * vb.z - pull * Math.cos(swing)); a.applyQuaternion(S.q); S.load = a.dot(u) / G; S.push = pull / G; S.aoa = sp > 1.5 ? aoa : 0; a.y -= G; a.addScaledVector(u, -a.dot(u) * .16); // foam this light has to push the air around it too, which makes it float
  if (S.p.y < .7 && u.y > .5) a.y += (0.7 - S.p.y) * 3 * Math.min(1, sp / 6); // ground effect
  a.clampLength(0, 130); S.v.addScaledVector(a, dt); S.p.addScaledVector(S.v, dt);

  const lowest = Math.max(.1, Math.abs(r.y) * .42 + .06, f.y > 0 ? f.y * .5 : -f.y * .3); S.grounded = false;
  if (S.p.y < lowest) { const hit = -S.v.y; S.p.y = lowest;
    if (hit > 3.2 || u.y < .35 && f.y < .8) { S.down = 1.5; S.demo = null; S.v.y = Math.min(3, hit * .35); S.w.set(0, 0, 0); emit('crash', hit); trick.clear(); }
    else { S.v.y = Math.max(0, S.v.y); S.grounded = true; const k = Math.exp(-dt * .9); S.v.x *= k; S.v.z *= k; } }
  S.c = c; if (!hands) S.servo = [...c]; S.used = thr; trick.look(dt, sp);
}
/* ---- what the thumbs should be doing in a straight roll. Solved backwards from the same forces and turning moments step() uses, for this plane at this speed, power and roll rate ----
   phi: roll angle, 0 upright, right wing down positive. p: roll rate, right positive. Gives [elevator, rudder] as stick, -1 to 1 */
function rolling(phi, p, sp = S.v.length(), thr = S.now, lean = 1) {
  const F = S.fly, qd = .6 * sp * sp / .195, pull = thr * F.tw * G * (1 - clamp(sp / F.top, -.3, 1)), g = G * lean, solve = force => { let a = 0, b = .6; for (let i = 0; i < 18; i++) { const m = (a + b) / 2; force(m) < g ? a = m : b = m; } return (a + b) / 2; };
  const A = solve(a => { const st = clamp((a - .2) / .22, 0, 1), sep = st * st * (3 - 2 * st) * clamp((sp - 1.5) / 3, 0, 1), sa = Math.sin(a); return qd * .2 * F.lift * ((1 - sep) * 1.12 * Math.tanh((F.slope || 3.4) * sa) + sep * ((F.high || .72) + .45 * sa)) + pull * sa; });
  const B = solve(b => qd * .102 * F.side * Math.tanh(2.8 * Math.sin(b)) + pull * Math.sin(b)); // how far the nose must sit above the line: A on the wing, B on the side of the fuselage
  const m = 2 * A * B / (A + B), k = 1 / (1 + (p / 2.5) ** 2), a = m + (A - m) * k, b = m + (B - m) * k, sn = Math.sin(phi), cs = Math.cos(phi); // slow rolls move the nose for each position, fast ones keep it still at the average
  const wash = thr * NEAR / 64, feel = F.blown.map(q => Math.sqrt(clamp(sp * sp / 64 + wash * q, 0, 3.2))), can = q => Math.min(1.3, .03 + .97 * q), tx = F.pitch * can(feel[0]), ty = F.yaw * can(feel[1]) + F.vec * thr, hold = q => 9 * (.35 + .65 * Math.min(1.4, q)), hx = hold(feel[0]) * F.quick[0], hy = hold(Math.max(feel[1], F.vec * thr * .2)) * F.quick[1];
  const loose = 1 - (F.steady || 0), calm = (F.calm || 0) * Math.abs(p), vane = Math.min(1.3, sp * sp / 64) * 15, wx = p * sn * (b - a), wy = p * cs * (b - a);
  return [(wx + (p * p * cs * (b - a) + a * cs * vane - .5 * loose - wy * thr * .9 * loose + calm * wx) / hx) / tx, -(wy + (-p * p * sn * (b - a) + b * sn * vane + wx * thr * .9 * loose + calm * wy) / hy) / ty].map(v => clamp(v, -1, 1));
}
return { S, step, reset, rolling, show, trick, DEMO, events, heading, attitude, along, fwd, up, right, rateTo };
});
