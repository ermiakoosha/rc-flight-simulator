// node tests/rolling.js : flies straight rolls with the stick movements the coach asks for, and with wrong ones, and prints how far the line bends
const fs = require('fs'), vm = require('vm'), dir = process.argv[2] || '.', ctx = { console, Math, Date }; ctx.window = ctx.self = ctx.globalThis = ctx; vm.createContext(ctx);
for (const f of ['lib/three.min.js', 'js/sim.js']) vm.runInContext(fs.readFileSync(dir + '/' + f, 'utf8'), ctx); const { THREE, SIM } = ctx, src = fs.readFileSync(dir + '/js/planes.js', 'utf8');
const flys = [...src.matchAll(/fly: (\{[^{}]*\})/g)].map(m => vm.runInContext('(' + m[1] + ')', ctx)), ids = ['ermiya', 'laser', 'arash', 'extra', 'flybaby'];
const V = (x, y, z) => new THREE.Vector3(x, y, z), S = SIM.S, dt = 1 / 240, phi = () => Math.atan2(-SIM.right().y, SIM.up().y), pct = v => (v * 100).toFixed(1);
// how: turns the asked-for [elevator, rudder] into what the thumbs do
const fly = (F, thr, ail, how, secs = 3) => { SIM.reset(V(0, 60, 0), 0); S.fly = F; S.easy = S.mouse = false; S.bounds = null; S.wind = V(0, 0, 0); S.thr = S.now = thr;
  S.v.set(0, 0, -F.top * .62); let need = [0, 0], turn = 0, pe = 0, pr = 0; for (let i = 0; i < 480; i++) { const w = SIM.rateTo(SIM.attitude(0, .06), 0); SIM.step(dt, [0, SIM.rolling(0, 0)[0] + (0 - S.v.y) * .02, 0]); }
  S.p.set(0, 60, 0); const h0 = Math.atan2(-S.v.x, -S.v.z); let worst = 0;
  for (let i = 0; i < secs * 240; i++) { const p = -S.w.z; need = SIM.rolling(phi(), p); const [e, r] = how(need, p, phi()); SIM.step(dt, [ail, e, r]); turn += p * dt; pe = Math.max(pe, Math.abs(need[0])); pr = Math.max(pr, Math.abs(need[1])); }
  return { rate: turn / secs / 6.283, dy: S.p.y - 60, dx: S.p.x, sp: S.v.length(), climb: Math.asin(S.v.y / S.v.length()) * 57.3, pe, pr }; };
const HOW = { right: n => n, none: () => [0, 0], half: n => n.map(v => v / 2), double: n => n.map(v => v * 2), 'late .1s': (n, p, f) => SIM.rolling(f - p * .1, p), 'late 90°': (n, p, f) => SIM.rolling(f - 1.57, p), reversed: n => n.map(v => -v) };
for (const [i, F] of flys.entries()) for (const [thr, ail] of [[.6, .25], [.6, .55], [.6, 1], [.6, -.55]]) { const a = fly(F, thr, ail, HOW.right);
  console.log(`${ids[i].padEnd(8)} ail ${ail} ${a.rate.toFixed(2)} turns/s ${a.sp.toFixed(1)} m/s needs up to ele ${pct(a.pe)}% rud ${pct(a.pr)}% | after 3 s up/side m: ` + Object.entries(HOW).map(([k, h]) => { const q = fly(F, thr, ail, h); return `${k} ${q.dy.toFixed(1)}/${q.dx.toFixed(1)}`; }).join(' | ')); }
