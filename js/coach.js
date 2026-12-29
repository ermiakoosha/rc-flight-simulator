// Rolling coach: shows what the elevator and the rudder should be doing at every point of a straight roll, compares it with the visitor's sticks, and keeps a report of the last two minutes.
// What is "right" comes from SIM.rolling(): solved from the same physics the plane flies on, for this plane, speed, power and roll rate.
window.COACH = (SIM => {
const S = SIM.S, TAU = Math.PI * 2, KEEP = 120, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), pct = v => Math.round(v * 100), RED = '#ff3b45', FONT = 'Archivo, system-ui, sans-serif';
let on = false, runs = [], cur = null, t0 = null, now = 0, phi = 0, live = { need: [0, 0], did: [0, 0], span: [.06, .06], rolling: false }, seen = null, gap = 0;
const clear = () => { runs = []; cur = null; seen = null; live.rolling = false; };
/* How a stick moved over part of a roll: a size and a position on the circle, fitted through the samples. Comparing two of these gives "how much" and "how late" */
function wave(list, k) { const m = [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]; for (const s of list) { const b = [1, Math.cos(s.phi), Math.sin(s.phi)]; for (let i = 0; i < 3; i++) { for (let j = 0; j < 3; j++) m[i][j] += b[i] * b[j] * s.dt; m[i][3] += b[i] * s[k] * s.dt; } }
  for (let i = 0; i < 3; i++) { if (Math.abs(m[i][i]) < 1e-9) return [0, 0, 0]; for (let r = 0; r < 3; r++) if (r !== i) { const f = m[r][i] / m[i][i]; for (let c = i; c < 4; c++) m[r][c] -= f * m[i][c]; } } return [m[1][3] / m[1][1], m[2][3] / m[2][2], m[0][3] / m[0][0]]; }
function judge(list, did, need) { const a = wave(list, did), b = wave(list, need), n = b[0] * b[0] + b[1] * b[1] || 1e-9, re = (a[0] * b[0] + a[1] * b[1]) / n, im = (a[1] * b[0] - a[0] * b[1]) / n; let T = 0, turn = 0; for (const s of list) { T += s.dt; turn += s.p * s.dt; } const p = turn / T, size = Math.hypot(re, im), ang = Math.atan2(im, re) * Math.sign(p); const held = (a[2] - b[2]) / Math.sqrt(n); /* a stick that never comes back to the middle */ return { size, ang, held, late: ang / Math.abs(p), off: Math.hypot(re - 1, im, held * .7), re, im }; }
const verdict = j => { const amount = j.size < .2 ? 'not used' : j.size < .6 ? 'too little' : j.size > 1.6 ? 'too much' : '', way = j.size >= .2 && Math.abs(j.ang) > 1.9 ? 'wrong way' : '', time = !way && j.size >= .2 && Math.abs(j.ang) > .4 ? `${Math.abs(j.late).toFixed(2)} s ${j.late > 0 ? 'late' : 'early'}` : ''; return way || [amount, time, Math.abs(j.held) > 1 ? 'held to one side' : ''].filter(Boolean).join(', ') || 'right'; };
const mark = (e, r) => Math.round(100 * (1 - clamp(((e.off + r.off) / 2 - .2) / 1, 0, 1)));

const raw = () => !S.mouse && !S.easy && !S.demo && S.down <= 0;
/* called once a frame. Time is the simulator's own clock, so slow motion and pauses count properly */
function feed() {
  const dt = S.t - (seen === null ? S.t : seen); seen = S.t; if (dt <= 0 || dt > .5) return; now = S.t;
  const r = SIM.right(), u = SIM.up(), f = SIM.fwd(), p = -S.w.z, sp = S.v.length(); phi = Math.atan2(-r.y, u.y);
  const ok = raw() && Math.abs(p) > 1.2 && Math.abs(p) > .72 * S.w.length() && Math.abs(f.y) < .6 && sp > 3 && !S.grounded && !S.away;
  live.rolling = ok; live.did = [S.c[1], S.c[2]]; live.need = Math.abs(f.y) < .8 && sp > 3 ? SIM.rolling(phi - p * dt / 2 /* the stick was held during the step, not after it */, ok ? p : clamp(p, -.5, .5) * 2, sp, S.now, Math.sqrt(1 - Math.min(.5, S.v.y * S.v.y / (sp * sp)))) : [0, 0];
  if (ok) { if (!cur || Math.sign(p) !== cur.way) { end(); cur = { way: Math.sign(p), at: now, turn: 0, list: [], y: S.p.y, sp: 0, plane: S.fly }; } gap = 0;
    const s = { t: now, dt, phi, p, e: live.did[0], r: live.did[1], ne: live.need[0], nr: live.need[1] }; cur.list.push(s); cur.turn += Math.abs(p) * dt; cur.end = now; cur.sp += sp * dt; cur.y1 = S.p.y; cur.turnY = cur.y1 - cur.y;
    let a = 0, i = cur.list.length; while (i > 0 && a < TAU) { i--; a += Math.abs(cur.list[i].p) * cur.list[i].dt; } const last = cur.list.slice(i); live.span = ['ne', 'nr'].map(k => Math.max(.03, ...last.map(s => Math.abs(s[k]))) * 2.5);
    if (a > TAU * .7) { cur.e = judge(last, 'e', 'ne'); cur.r = judge(last, 'r', 'nr'); } }
  else if (cur && (gap += dt) > .25) end();
  runs = runs.filter(q => now - q.end < KEEP);
}
function end() { const q = cur; cur = null; if (!q || q.turn < TAU * .9) return; q.e = judge(q.list, 'e', 'ne'); q.r = judge(q.list, 'r', 'nr'); q.score = mark(q.e, q.r); q.secs = q.end - q.at; q.sp /= q.secs || 1; runs.push(q); }

/* ---- the dial in flight: the ring stands still, the little plane turns with yours. Under it the two sticks: white mark is what is needed now, red is yours ---- */
let cv = null, line = null, shownT = 0;
function dial(canvas, text) { cv = canvas; line = text; }
function draw() {
  if (!on || !cv) return; const k = Math.min(2, devicePixelRatio || 1), W = cv.clientWidth, H = cv.clientHeight; if (!W) return; if (cv.width !== Math.round(W * k)) { cv.width = Math.round(W * k); cv.height = Math.round(H * k); }
  const g = cv.getContext('2d'), z = W / 284; g.setTransform(k * z, 0, 0, k * z, 0, 0); g.clearRect(0, 0, 284, 216); const cx = 116, cy = 88, R = 56, hot = live.rolling, small = z < .8, fs = small ? 12.5 / z : 0, [ne, nr] = live.need, [de, dr] = live.did;
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 9; g.strokeStyle = 'rgba(255,255,255,.16)'; g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.stroke();
  // the four places and what each asks for; the one you are in lights up
  const near = a => Math.max(0, Math.cos(phi - a)) ** 3; [[0, 'Pull', 0, -72], [Math.PI / 2, 'Left', 86, small ? 0 : -7], [Math.PI / 2, small ? '' : 'rudder', 84, 9], [Math.PI, 'Push', 0, 73], [-Math.PI / 2, 'Right', -86, small ? 0 : -7], [-Math.PI / 2, small ? '' : 'rudder', -84, 9]].forEach(([a, t, x, y]) => { g.globalAlpha = .55 + .45 * near(a); g.fillStyle = '#fff'; g.font = `${near(a) > .5 ? 800 : 600} ${fs || 15}px ${FONT}`; g.fillText(t, cx + x, cy + y); }); g.globalAlpha = 1;
  g.strokeStyle = RED; g.lineWidth = 9; g.beginPath(); g.arc(cx, cy, R, phi - Math.PI / 2 - .2, phi - Math.PI / 2 + .2); g.stroke();
  g.save(); g.translate(cx, cy); g.rotate(phi); g.strokeStyle = '#fff'; g.lineCap = 'round'; g.lineWidth = 5; g.beginPath(); g.moveTo(-38, 0); g.lineTo(38, 0); g.stroke(); g.lineWidth = 4; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -21); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, 7, 0, TAU); g.fill(); g.restore(); g.lineCap = 'butt';
  // sticks. The scale follows what the roll needs, so small corrections can be seen
  const bar = (y, name, need, did, span, lo, hi) => { const x0 = small ? 62 : 104, x1 = small ? 274 : 236, m = (x0 + x1) / 2, at = v => m + clamp(v / span, -1, 1) * (x1 - x0) / 2; g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(x0, y - 5, x1 - x0, 10); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(m - .5, y - 9, 1, 18);
    if (hot) { const b = Math.max(span * .1, .01) / span * (x1 - x0) / 2; g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(at(need) - b, y - 5, b * 2, 10); g.fillStyle = '#fff'; g.fillRect(at(need) - 1.5, y - 10, 3, 20); } g.fillStyle = RED; g.beginPath(); g.arc(at(did), y, 6, 0, TAU); g.fill(); g.strokeStyle = 'rgba(9,12,18,.9)'; g.lineWidth = 1.5; g.stroke(); g.textAlign = 'left'; g.fillStyle = '#fff'; g.font = `600 ${fs || 14}px ${FONT}`; g.fillText(small ? 'Rud' : name, 4, y); if (!small) { g.font = `500 13px ${FONT}`; g.fillText(hi, x1 + 9, y); g.textAlign = 'right'; g.fillText(lo, x0 - 9, y); } };
  // the elevator stands upright and moves like the stick does: towards you, so down, is pull
  { const x = 252, y0 = 46, y1 = 140, m = (y0 + y1) / 2, h = (y1 - y0) / 2, span = live.span[0], at = v => m + clamp(v / span, -1, 1) * h; g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(x - 5, y0, 10, y1 - y0); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(x - 9, m - .5, 18, 1);
    if (hot) { const b = Math.max(span * .1, .01) / span * h; g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(x - 5, at(ne) - b, 10, b * 2); g.fillStyle = '#fff'; g.fillRect(x - 10, at(ne) - 1.5, 20, 3); } g.fillStyle = RED; g.beginPath(); g.arc(x, at(de), 6, 0, TAU); g.fill(); g.strokeStyle = 'rgba(9,12,18,.9)'; g.lineWidth = 1.5; g.stroke();
    g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = `600 ${fs || 14}px ${FONT}`; g.fillText(small ? 'Elev' : 'Elevator', x, 12); g.font = `500 ${fs || 13}px ${FONT}`; g.fillText('push', x, 32); g.fillText('pull', x, 156); }
  bar(200, 'Rudder', nr, dr, live.span[1], 'left', 'right');
  // words, a few times a second so they can be read
  const n = performance.now(); if (n - shownT < 220) return; shownT = n; const q = cur && cur.e ? cur : null, last = runs[runs.length - 1]; let t;
  if (!raw() && S.down <= 0 && !S.demo) t = ['Set the handling to Full 3D', 'The coach needs your own sticks']; else if (q) t = [`Elevator: ${verdict(q.e)}`, `Rudder: ${verdict(q.r)}`]; else if (hot) t = ['Keep rolling', 'White is needed, red is yours']; else if (last) t = [`Last roll: ${last.score} of 100`, `Elevator ${verdict(last.e)}. Rudder ${verdict(last.r)}`]; else t = ['Fly level and roll', 'White is needed, red is yours'];
  const s = t.join('\n'); if (line.textContent !== s) line.textContent = s;
}

/* ---- the report ---- */
const mean = (l, f) => { let a = 0, b = 0; for (const q of l) { a += f(q) * q.turn; b += q.turn; } return a / (b || 1); };
function sum() { end(); const l = runs; if (!l.length) return null; const one = k => { const re = mean(l, q => q[k].re), im = mean(l, q => q[k].im * q.way), held = mean(l, q => q[k].held), size = Math.hypot(re, im), ang = Math.atan2(im, re), rate = mean(l, q => q.turn / q.secs); return { size, ang, held, late: ang / rate, off: Math.hypot(re - 1, im, held * .7) }; };
  const e = one('e'), r = one('r'), turns = l.reduce((a, q) => a + q.turn, 0) / TAU, score = Math.round(mean(l, q => q.score)), drop = l.reduce((a, q) => a + q.turnY, 0) / turns;
  // the mistake that cost the most, over all rolls: added up by kind, not averaged away
  const kinds = {}; for (const q of l) for (const k of ['e', 'r']) { const v = verdict(q[k]); if (v === 'right') continue; const kind = v.split(', ')[0].replace(/^[\d.]+ s /, ''), c = kinds[k + kind] = kinds[k + kind] || { k, kind, cost: 0, n: 0, size: 0, late: 0, w: 0 }; c.cost += Math.min(2, q[k].off) * q.turn; c.n++; c.w += q.turn; c.size += q[k].size * q.turn; c.late += Math.abs(q[k].late) * q.turn; }
  const c = Object.values(kinds).sort((a, b) => b.cost - a.cost)[0]; let head = 'Both sticks are close to what the roll needs.';
  if (c) { const N = c.k === 'e' ? 'Elevator' : 'Rudder', size = c.size / c.w, late = (c.late / c.w).toFixed(2); head = { 'not used': `${N} is hardly used. Start with small, regular movements in time with the roll.`, 'too little': `${N} needs about ${(1 / Math.max(.05, size)).toFixed(1)} times as much.`, 'too much': `${N} is about ${size.toFixed(1)} times what the roll needs. Make smaller movements.`, late: `${N} comes ${late} s late. Start each movement earlier.`, early: `${N} comes ${late} s early. Start each movement later.`, 'held to one side': `${N} is held to one side. Let it swing evenly past the middle.`, 'wrong way': N === 'Rudder' ? 'Rudder goes the wrong way. Right wing down needs left rudder, and the other way round.' : 'Elevator goes the wrong way. Pull when upright, push when inverted.' }[c.kind] + (l.length > 1 ? ` (${c.n} of ${l.length} rolls)` : ''); }
  return { e, r, turns, score, drop, head, list: l }; }
function report(canvas, plane) { // everything on one picture, so it can be saved and sent
  const q = sum(), rows = q ? q.list.slice(-8).reverse() : [], W = 900, H = q ? 560 + rows.length * 34 : 200, k = 2, g = canvas.getContext('2d'); canvas.width = W * k; canvas.height = H * k; g.setTransform(k, 0, 0, k, 0, 0); g.fillStyle = '#0f1115'; g.fillRect(0, 0, W, H); g.textBaseline = 'alphabetic';
  const say = (t, x, y, s = 16, b = 500, col = '#fff', al = 'left') => { g.font = `${b} ${s}px ${FONT}`; g.fillStyle = col; g.textAlign = al; g.fillText(t, x, y); }, soft = 'rgba(255,255,255,.72)';
  say('Rolling report', 32, 52, 30, 750); say(`${plane}, last 2 minutes`, W - 32, 50, 17, 500, soft, 'right');
  if (!q) { say('No full rolls in Full 3D yet. Fly level, roll at least once all the way round, then open this again.', 32, 104, 18); return 'No full rolls yet.'; }
  [[`${q.score}`, 'score out of 100'], [q.turns.toFixed(q.turns < 10 ? 1 : 0), 'turns'], [`${q.drop > 0 ? '+' : ''}${q.drop.toFixed(1)} m`, 'height per turn']].forEach(([a, b], i) => { say(a, 32 + i * 180, 116, 40, 750); say(b, 32 + i * 180, 140, 16, 500, soft); });
  say(q.head, 32, 184, 19, 600);
  // one turn, both sticks: grey is what was needed, red what was done, averaged over every roll
  const N = 36, bins = Array.from({ length: N }, () => ({ e: 0, r: 0, ne: 0, nr: 0, w: 0 })); for (const l of q.list) for (const s of l.list) { const b = bins[Math.floor(((s.phi + Math.PI) / TAU + .5) * N + .5) % N]; b.w += s.dt; for (const c of ['e', 'r', 'ne', 'nr']) b[c] += s[c] * s.dt; }
  const have = bins.map((b, i) => ({ i, ...b })).filter(b => b.w > 0);
  [['Elevator', 'e', 'ne', 'pull', 'push', q.e], ['Rudder', 'r', 'nr', 'right', 'left', q.r]].forEach(([name, a, b, up, dn, j], n) => { const x0 = 32 + n * 430, y0 = 258, w = 400, h = 170, m = y0 + h / 2, top = Math.max(.02, ...have.map(s => Math.max(Math.abs(s[a]), Math.abs(s[b])) / s.w)) * 1.1, X = i => x0 + i / N * w, Y = v => m - v / top * h / 2;
    say(name, x0, y0 - 34, 19, 700); say(verdict(j), x0, y0 - 12, 16, 600, verdict(j) === 'right' ? '#fff' : '#ff6a72'); say(`${j.size.toFixed(1)}× the amount`, x0 + w, y0 - 12, 16, 500, soft, 'right');
    g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(x0, y0, w, h); g.strokeStyle = 'rgba(255,255,255,.3)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, m); g.lineTo(x0 + w, m); g.stroke(); say(`${up} ${(top * 100).toFixed(top < .1 ? 1 : 0)} %`, x0 + 6, y0 + 17, 14, 500, soft); say(dn, x0 + 6, y0 + h - 7, 14, 500, soft);
    ['upright', 'right wing down', 'inverted', 'left wing down', 'upright'].forEach((t, i) => { const x = x0 + i / 4 * w; if (i && i < 4) { g.strokeStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.moveTo(x, y0); g.lineTo(x, y0 + h); g.stroke(); } say(t, x, y0 + h + 20, 14, 500, soft, i === 0 ? 'left' : i === 4 ? 'right' : 'center'); });
    for (const [c, col, lw] of [[b, 'rgba(255,255,255,.85)', 3], [a, RED, 3.5]]) { const pts = [...have, { ...have[0], i: have[0].i + N }]; g.save(); g.beginPath(); g.rect(x0, y0, w, h); g.clip(); g.strokeStyle = col; g.lineWidth = lw; g.lineJoin = 'round'; g.beginPath(); pts.forEach((s, i) => { const y = Y(s[c] / s.w); i ? g.lineTo(X(s.i), y) : g.moveTo(X(s.i), y); }); g.stroke(); g.restore(); } });
  g.fillStyle = '#fff'; g.fillRect(32, 474, 22, 3); say('needed', 62, 481, 15); g.fillStyle = RED; g.fillRect(132, 474, 22, 3); say('yours', 162, 481, 15);
  const col = [32, 122, 206, 300, 396, 630]; ['When', 'To the', 'Turns', 'Speed', 'Elevator', 'Rudder', 'Score'].forEach((t, i) => say(t, i === 6 ? W - 32 : col[i], 520, 15, 600, soft, i === 6 ? 'right' : 'left'));
  rows.forEach((r, i) => { const y = 552 + i * 34; g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(32, y - 23, W - 64, 1); [`${Math.max(0, Math.round(now - r.end))} s ago`, r.way > 0 ? 'right' : 'left', (r.turn / TAU).toFixed(1), `${(r.turn / TAU / r.secs).toFixed(1)} turns/s`, verdict(r.e), verdict(r.r)].forEach((t, c) => say(t, col[c], y, 16, 500)); say(String(r.score), W - 32, y, 16, 700, '#fff', 'right'); });
  return `Score ${q.score} of 100 over ${q.turns.toFixed(1)} turns. ${q.head} Elevator: ${verdict(q.e)}. Rudder: ${verdict(q.r)}.`; }
return { feed, draw, dial, report, clear, sum, verdict, on: v => { on = v; }, get active() { return on; }, get runs() { return runs; }, live };
})(SIM);
