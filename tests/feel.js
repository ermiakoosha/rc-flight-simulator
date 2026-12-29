// node tests/feel.js [folder] : flies every plane in Full 3D with fixed stick movements and prints how it tumbles, rolls and snaps
const fs = require('fs'), vm = require('vm'), dir = process.argv[2] || '.', ctx = { console, Math, Date }; ctx.window = ctx.self = ctx.globalThis = ctx; vm.createContext(ctx);
for (const f of ['lib/three.min.js', 'js/sim.js']) vm.runInContext(fs.readFileSync(dir + '/' + f, 'utf8'), ctx); const { THREE, SIM } = ctx, src = fs.readFileSync(dir + '/js/planes.js', 'utf8');
const flys = [...src.matchAll(/fly: (\{[^{}]*\})/g)].map(m => vm.runInContext('(' + m[1] + ')', ctx)), ids = ['ermiya', 'laser', 'arash', 'extra', 'flybaby'], names = [...src.matchAll(/id: '(\w+)'/g)].map(m => m[1]);
const V = (x, y, z) => new THREE.Vector3(x, y, z), S = SIM.S, dt = 1 / 240, deg = r => Math.round(r * 57.3);
const fly = (F, thr, sticks, secs, each) => { SIM.reset(V(0, 40, 0), 0); S.fly = F; S.easy = S.mouse = false; S.bounds = null; S.wind = V(0, 0, 0); S.thr = thr; for (let i = 0; i < 240; i++) SIM.step(dt, [0, .04, 0]); const s0 = i => sticks(i * dt); for (let i = 0; i < secs * 240; i++) { SIM.step(dt, s0(i)); each && each(i * dt, S); } };
console.log(`plane     | tumble: turns/s, peak °/s | after letting go: s to stop, extra turn | roll °/s, nose cone ° | snap: °/s, overshoot after ° | harrier wing rock ° | half stick roll °/s`);
flys.forEach((F, i) => { let turn = 0, peak = 0, stop = 0, extra = 0, rest = false;
  fly(F, .9, t => t < 2.5 ? [-1, 1, 1] : [0, 0, 0], 5, (t, S) => { const w = S.w.length(); if (t > .5 && t < 2.5) { turn += w * dt; peak = Math.max(peak, w); } if (t >= 2.5) { if (!rest && w < 1) { rest = true; stop = t - 2.5; } if (!rest) extra += w * dt; } });
  let roll = 0, cone = 0, f0 = null, n = 0; fly(F, .7, () => [1, 0, 0], 2, (t, S) => { if (t > .5) { roll += Math.abs(S.w.z) * dt; const f = SIM.fwd(); f0 = f0 || f.clone(); n++; cone = Math.max(cone, f.angleTo(f0)); } });
  let half = 0; fly(F, .7, () => [.5, 0, 0], 2, (t, S) => { if (t > .5) half += Math.abs(S.w.z) * dt; });
  let snap = 0, over = 0; fly(F, .7, t => t < .6 ? [1, 1, 1] : [0, 0, 0], 2, (t, S) => { if (t > .2 && t < .6) snap = Math.max(snap, Math.abs(S.w.z)); if (t >= .6) over += Math.abs(S.w.z) * dt; });
  let lo = 9, hi = -9; fly(F, .5, t => [0, .75, 0], 4, (t, S) => { if (t > 1.5) { const r = SIM.right().y; lo = Math.min(lo, r); hi = Math.max(hi, r); } });
  console.log(`${ids[i].padEnd(9)} | ${(turn / 2 / 6.283).toFixed(2)}, ${deg(peak)} | ${stop.toFixed(2)}, ${deg(extra)} | ${deg(roll / 1.5)}, ${deg(cone)} | ${deg(snap)}, ${deg(over)} | ${deg(Math.asin(Math.min(1, (hi - lo) / 2)))} | ${deg(half / 1.5)}`); });
