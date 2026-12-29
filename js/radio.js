// A real RC radio (or a gamepad) for the simulator. A radio plugged in by USB shows up in the browser as a game controller, but every radio puts its sticks on
// different numbers and directions, so RADIO.setup goes round the corners, centres the sticks, asks for one stick at a time and remembers the answer for that radio. cockpit.js calls RADIO.read once a frame.
window.RADIO = (() => {
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), KEY = 'ebrc-radio', $ = s => document.querySelector(s);
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }; let maps = load();
const keep = (id, m) => { maps[id] = m; try { localStorage.setItem(KEY, JSON.stringify(maps)); } catch (e) {} };
const pads = () => { try { return navigator.getGamepads ? [...navigator.getGamepads()].filter(g => g && g.connected && g.axes.length >= 2) : []; } catch (e) { return []; } };
const find = () => { const l = pads(); return l.find(g => maps[g.id]) || l.find(g => g.mapping !== 'standard' && g.axes.length >= 4) || l[0] || null; }; // one that was set up first, then anything that looks like a radio
const name = g => g.id.replace(/\s*\((STANDARD GAMEPAD )?Vendor:.*$/i, '').replace(/^[0-9a-f]{1,4}-[0-9a-f]{1,4}-/i, '').trim() || 'Radio';

/* One stick from its raw number: -1 to 1 around the middle it really rests at, right up to both ends. No dead zone to speak of, a radio is precise */
const axis = (m, a) => { const v = a[m.i], k = v > m.mid ? (v - m.mid) / Math.max(.05, m.hi - m.mid) : (v - m.mid) / Math.max(.05, m.mid - m.lo); return clamp(Math.abs(k) < .012 ? 0 : k, -1, 1) * m.dir; };
const full = (m, a) => { const k = (a[m.i] - m.lo) / Math.max(.05, m.hi - m.lo); return clamp(m.dir > 0 ? k : 1 - k, 0, 1); };
const gun = (m, g) => !!m && (m.b !== undefined ? !!(g.buttons[m.b] && g.buttons[m.b].pressed) === m.on : Math.abs(g.axes[m.i] - m.to) < Math.abs(g.axes[m.i] - m.from));

/* A browser reports 0 for a stick until it has moved once, so nothing counts before it has moved: a half open throttle would be a bad surprise */
let id = null, first = null, awake = null; const watch = g => { if (g.id !== id || !first || first.length !== g.axes.length) { id = g.id; first = [...g.axes]; awake = first.map(() => false); } g.axes.forEach((v, i) => { if (Math.abs(v - first[i]) > .03) awake[i] = true; }); };
function read() { // null: nothing plugged in or not touched yet. stick: [roll, pitch, rudder]. thr: where the throttle stands, or null. push: throttle that only goes up and down
  const g = find(); if (!g || busy) return null; const m = maps[g.id], a = g.axes, d = v => Math.abs(v) < .08 ? 0 : v; watch(g);
  if (m) { if (m.need > a.length) return null; const live = awake.some(Boolean); return { own: true, stick: live ? [axis(m.ail, a), axis(m.ele, a), axis(m.rud, a)] : null, thr: awake[m.thr.i] ? full(m.thr, a) : null, push: 0, fire: live && gun(m.gun, g), reset: live && gun(m.reset, g), smoke: live && m.smoke ? gun(m.smoke, g) : undefined }; }
  const fire = [5, 7].some(i => g.buttons[i] && g.buttons[i].pressed);
  if (g.mapping === 'standard' || a.length < 4) { const s = [d(a[2] || 0), d(a[3] || 0), d(a[0])], push = Math.abs(a[1]) > .12 ? -a[1] : 0; return { own: false, stick: s.some(Boolean) || push ? s : null, thr: null, push, fire, reset: !!(g.buttons[9] && g.buttons[9].pressed) }; }
  return { own: true, stick: awake.some(Boolean) ? [d(a[0]), d(-a[1]), d(a[3])] : null, thr: awake[2] ? clamp((1 + a[2]) / 2, 0, 1) : null, push: 0, fire }; // not set up yet: the usual order, roll, pitch, throttle, rudder
}

/* ---------- the setup ---------- */
let busy = false, timer = 0, stop = null;
const ASK = [['ail', 'Hold the roll stick fully right', 'Aileron, all the way to the right, and keep it there.'], ['ele', 'Pull the elevator fully back', 'Towards you, as if you raise the nose, and keep it there.'], ['rud', 'Hold the rudder fully right', 'All the way to the right, and keep it there.'], ['thr', 'Push the throttle all the way up', 'Full power, and keep it there.']];
function setup(done) { // done(true) when it was saved
  if (busy) return; busy = true; const box = $('#s-setup'), title = box.querySelector('h3'), text = box.querySelector('p'), bars = box.querySelector('.bars'), next = $('#s-next'), skip = $('#s-skip');
  let g = null, was = null, step = 'plug', at = 0, lo = [], hi = [], rest = [], based = [], since = 0, cand = -1, back = -1, m = {}, past = []; box.hidden = false;
  const show = (t, p, n, s) => { title.textContent = t; text.textContent = p; next.hidden = !n; next.textContent = n || ''; skip.hidden = !s; skip.textContent = s || ''; };
  const end = ok => { clearInterval(timer); busy = false; stop = null; box.hidden = true; done(ok); }; stop = () => end(false);
  const plug = () => { step = 'plug'; was = null; m = {}; bars.textContent = ''; show('Plug in your radio', 'Connect it by USB and choose Joystick on its screen. Then move a stick to its end and back, a browser only sees a radio once it moves.'); };
  const swing = () => { step = 'swing'; m = {}; at = 0; lo = [...g.axes]; hi = [...g.axes]; bars.innerHTML = g.axes.slice(0, 8).map(() => '<i><b></b></i>').join(''); show('1 of 5. Move both sticks round all their corners', `${name(g)} found. Go round twice, right into every corner.`, 'Next'); };
  const centre = () => { step = 'centre'; past = []; show('2 of 5. Centre both sticks', 'Let the sticks spring back to the middle and set the throttle to half. Put the trims in the middle too. Then take your fingers off.', 'They are centred', 'Back'); };
  const ask = () => { step = 'ask'; since = 0; cand = -1; const [, t, p] = ASK[at]; show('3 of 5. ' + t, p); };
  const trigger = () => { step = 'gun'; rest = [...g.axes]; based = g.buttons.map(b => b.pressed); since = 0; cand = -1; show('4 of 5. Flip the switch that fires the gun', 'Any switch or button. Skip this if you only want to fly.', '', 'Skip'); };
  const again = () => { step = 'reset'; rest = [...g.axes]; based = g.buttons.map(b => b.pressed); since = 0; cand = -1; show('4 of 5. Flip the switch that resets the plane', 'It puts you back at the start, like R on a keyboard. A button or a spring switch is best, and not the one for the gun.', '', 'Skip'); };
  const fume = () => { step = 'smoke'; rest = [...g.axes]; based = g.buttons.map(b => b.pressed); since = 0; cand = -1; show('4 of 5. Flip the switch that turns the smoke on', 'Flip it from off to on. Smoke then follows that switch. Not the one for the gun or the reset.', '', 'Skip'); };
  const check = () => { step = 'check'; bars.innerHTML = ['Roll', 'Pitch', 'Rudder', 'Power'].map(n => `<i><span>${n}</span><b></b></i>`).join(''); show('5 of 5. Try it', 'Roll right, nose up, rudder right and full power should all move their bar to the right.', 'Save and fly', 'Start again'); };
  next.onclick = () => { if (step === 'swing') { const n = lo.filter((v, i) => hi[i] - v > .7).length; if (n < 4) return void (text.textContent = `Only ${n} of 4 stick directions have moved so far. Go round both sticks once more, right to the ends.`); centre(); }
    else if (step === 'centre') { const mean = g.axes.map((v, i) => past.length ? past.reduce((s, a) => s + a[i], 0) / past.length : v), still = past.length > 5 && g.axes.every((v, i) => past.every(a => Math.abs(a[i] - mean[i]) < .04)), mid = mean.filter((v, i) => hi[i] - lo[i] > .7 && Math.abs((v - lo[i]) / (hi[i] - lo[i]) - .5) < .2).length;
      if (!still) return void (text.textContent = 'The sticks are still moving. Take your fingers off, wait a moment and press it again.'); if (mid < 4) return void (text.textContent = `Only ${mid} of 4 stick directions are in the middle. Is the throttle at half? The white lines show the middle.`); rest = mean; at = 0; back = -1; ask(); } else if (step === 'check') { m.need = 1 + Math.max(m.ail.i, m.ele.i, m.rud.i, m.thr.i, m.gun && m.gun.i || 0, m.reset && m.reset.i || 0, m.smoke && m.smoke.i || 0); keep(g.id, m); id = g.id; first = [...g.axes]; awake = first.map(() => true); end(true); } };
  skip.onclick = () => { if (step === 'centre') swing(); else if (step === 'gun') again(); else if (step === 'reset') fume(); else if (step === 'smoke') check(); else if (step === 'check') swing(); }; $('#s-cancel').onclick = () => end(false); plug();
  const bar = (i, v) => { const b = bars.children[i] && bars.children[i].querySelector('b'); if (b) { b.style.left = Math.min(50, 50 + v * 50) + '%'; b.style.width = Math.abs(v) * 50 + '%'; } };
  clearInterval(timer); timer = setInterval(() => {
    const l = pads(); g = (was && l.find(p => p.id === was)) || (step === 'plug' ? l.find(p => p.axes.length >= 4 && p.mapping !== 'standard') || l.find(p => p.axes.length >= 4) : null); if (!g) { if (step !== 'plug') plug(); return; }
    if (step === 'plug') { was = g.id; return swing(); } const a = g.axes, now = performance.now(); a.forEach((v, i) => { lo[i] = Math.min(lo[i], v); hi[i] = Math.max(hi[i], v); });
    if (step !== 'check') a.slice(0, 8).forEach((v, i) => bar(i, clamp(v, -1, 1)));
    if (step === 'centre') { past.push([...a]); if (past.length > 12) past.shift(); }
    if (step === 'ask') { if (back >= 0) { if (Math.abs(a[back] - rest[back]) > .3) return; back = -1; ask(); }
      const used = ASK.slice(0, at).map(([k]) => m[k].i); let best = -1, far = .45; a.forEach((v, i) => { const d = Math.abs(v - rest[i]); if (!used.includes(i) && d > far) { far = d; best = i; } }); if (best < 0 || best !== cand) { cand = best; since = now; return; } if (now - since < 550) return; // the same stick, held for half a second
      const k = ASK[at][0]; m[k] = { i: best, dir: a[best] > rest[best] ? 1 : -1, mid: rest[best] }; back = k === 'thr' ? -1 : best; at++; if (at < ASK.length) { if (back >= 0) show('Got it, let the stick go', 'The next one comes when it is back in the middle.'); } else { trigger(); } }
    else if (step === 'gun' || step === 'reset' || step === 'smoke') { const G = [step !== 'gun' && m.gun, step === 'smoke' && m.reset].filter(Boolean), b = g.buttons.findIndex((x, i) => !G.some(t => t.b === i) && x.pressed !== based[i]), used = [...ASK.map(([k]) => m[k].i), ...G.map(t => t.i)]; let i = a.findIndex((v, j) => !used.includes(j) && Math.abs(v - rest[j]) > .45); const c = b >= 0 ? 'b' + b : i >= 0 ? 'a' + i : -1; if (c === -1 || c !== cand) { cand = c; since = now; return; } if (now - since < 200) return; m[step] = b >= 0 ? { b, on: g.buttons[b].pressed } : { i, from: rest[i], to: a[i] }; step === 'gun' ? again() : step === 'reset' ? fume() : check(); }
    else if (step === 'check') ['ail', 'ele', 'rud', 'thr'].forEach((k, i) => bar(i, k === 'thr' ? full(m[k], a) * 2 - 1 : axis(m[k], a)));
    if (m.ail) for (const [k] of ASK) if (m[k]) { m[k].lo = lo[m[k].i]; m[k].hi = hi[m[k].i]; }
  }, 30);
}
/* expo: softer round the middle, the ends stay the ends. e is 0 to 1 */
const expo = (v, e) => v * (1 - e) + v * v * v * e;
return { read, setup, cancel: () => stop && stop(), busy: () => busy, expo, name, known: g => !!maps[g.id] };
})();
