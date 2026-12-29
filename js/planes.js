// His five planes as flat foam models. Metres: x right, y up, z aft (nose points to -z).
// Ermiya, Laser 200 and Arash follow his published drawings; Extra 330SX and Fly Baby are built from the outlines in his laser-cut plans.
window.HANGAR = (() => {
const V = (x, y, z) => new THREE.Vector3(x, y, z), CUT = {};
/* cut:start */
// Outlines read straight from his laser-cut plans, in tenths of a millimetre. Written by build/plans/cut.py
CUT.extra = {
  nose: [[-649,-1361],[-676,-1365],[-683,-1466],[-697,-1886],[-691,-2228],[-666,-2463],[-645,-2546],[-615,-2601],[-586,-2624],[-530,-2650],[-420,-2679],[-375,-2681],[-39,-2681],[0,-2641],[39,-2681],[420,-2679],[550,-2642],[586,-2624],[615,-2601],[645,-2546],[666,-2463],[691,-2228],[697,-1886],[683,-1466],[676,-1365],[649,-1361]],
  plate: [[574,-311],[678,-1361],[-675,-1361],[-207,3424],[-207,3698],[-197,3698],[-197,4257],[-207,4257],[-207,4633],[-25,4445],[-25,4109],[25,4109],[25,4445],[207,4633],[207,4257],[197,4257],[197,3698],[207,3698],[207,3424],[574,-311]],
  wing: [[677,-1361],[3104,-1234],[3069,-951],[625,-283],[871,913],[494,1012],[573,-311]],
  ail: [[630,-251],[3071,-899],[3083,-937],[3121,-1234],[4400,-1175],[4470,-1154],[4513,-1124],[4553,-1066],[4571,-1003],[4577,-931],[4577,-53],[878,893]],
  upper: [[-2656,25],[-2672,37],[-2687,40],[-2687,306],[-2526,343],[-2338,373],[-2040,409],[-1710,441],[-1097,486],[-200,533],[1,704],[99,771],[247,850],[346,891],[446,922],[546,946],[698,967],[800,973],[952,971],[1206,946],[3992,501],[4039,511],[4069,535],[4104,588],[4131,662],[4278,662],[4278,25],[-98,25],[-98,31],[-132,31],[-132,101],[-143,101],[-143,121],[-83,122],[-73,136],[-78,146],[-88,151],[-264,150],[-272,142],[-269,126],[-258,121],[-203,121],[-203,101],[-242,101],[-242,71],[-282,71],[-322,51],[-322,31],[-357,31],[-357,25],[-2063,25],[-2063,88],[-2041,88],[-2033,98],[-2040,107],[-2063,108],[-2065,132],[-2246,132],[-2248,25]],
  lower: [[-354,-27],[-743,-27],[-743,-112],[-933,-112],[-932,-917],[-872,-914],[-872,-920],[-250,-893],[920,-827],[2613,-715],[4278,-596],[4278,-26],[-131,-26],[-131,-79],[-100,-80],[-96,-90],[-101,-94],[-131,-94],[-132,-116],[-321,-116],[-321,-26]],
  chin: [[-935,-902],[-935,-26],[-2022,-26],[-2022,-31],[-2057,-31],[-2057,-101],[-2068,-101],[-2068,-122],[-2008,-123],[-1999,-136],[-2003,-147],[-2013,-152],[-2189,-150],[-2197,-142],[-2194,-126],[-2183,-122],[-2129,-122],[-2129,-101],[-2167,-101],[-2167,-72],[-2207,-72],[-2243,-51],[-2243,-31],[-2277,-31],[-2277,-26],[-2651,-26],[-2666,-37],[-2682,-41],[-2682,-354]],
  rud: [[4681,-568],[6267,-471],[6315,-457],[6329,-445],[6344,-420],[6348,-387],[6344,-359],[5708,2034],[4625,2023],[4273,1068],[4681,1068]],
  fin: [[4654,1053],[4267,1053],[4134,665],[4280,665],[4280,-592],[4654,-569]],
  tail: [[2153,3594],[2153,4749],[619,4998],[207,4592],[207,4361],[217,4361],[217,3606],[207,3606],[207,3378]],
  post: [[-426,0],[-1288,0],[-973,-448],[-956,-460],[-937,-464],[-641,-464],[-610,-454],[-593,-427]],
  horn: [[-209,-471],[-209,-519],[-258,-519],[-264,-484],[-283,-444],[-313,-399],[-398,-302],[-551,-158],[-745,0],[469,0],[67,-510],[42,-518],[-149,-519],[-149,-471]],
  foot: [[538,-195],[24,-265],[24,-65],[-24,-65],[-24,-265],[-538,-195],[-538,-185],[-460,-98],[-254,87],[-96,209],[-21,254],[0,261],[22,254],[96,209],[310,39],[497,-135],[538,-186]],
  peg: [[4328,0],[4275,-136],[4222,-245],[4184,-305],[4147,-341],[4120,-346],[4080,-337],[4015,-287],[3959,-213],[3907,-95],[3879,0]],
  sfgT: [[48,0],[-163,68],[-349,117],[-511,148],[-651,164],[-771,167],[-872,159],[-956,143],[-1024,122],[-1078,97],[-1118,71],[-1167,24],[-1183,0]],
  sfgB: [[48,0],[-1183,0],[-1153,-40],[-1125,-65],[-1086,-92],[-1033,-118],[-966,-141],[-883,-157],[-782,-166],[-661,-164],[-519,-149],[-355,-118],[-166,-69]],
  leg: [[0,1024],[-24,1024],[-79,100],[-97,70],[-175,11],[327,0],[299,32],[220,81],[199,104],[91,1021]],
  pant: [[-480,73],[-512,35],[-515,20],[-510,-4],[-487,-37],[-422,-88],[-351,-124],[-276,-149],[-197,-166],[-97,-177],[70,-167],[263,-135],[709,-36],[725,-26],[732,-9],[716,81],[708,99],[694,109],[170,162],[1,164],[-249,146],[-368,119]] };
CUT.baby = {
  half: [[0,3316],[60,3316],[63,3335],[76,3355],[91,3366],[115,3371],[139,3366],[154,3355],[166,3335],[170,3316],[222,3316],[372,1314],[417,-1832],[447,-1832],[336,-2560],[321,-2607],[282,-2657],[241,-2682],[194,-2695],[0,-2696]],
  wing: [[0,694],[259,694],[259,-236],[4431,-236],[4431,245],[4534,161],[4624,67],[4701,-38],[4764,-153],[4810,-279],[4839,-418],[4848,-569],[4836,-703],[4801,-818],[4747,-914],[4678,-993],[4597,-1058],[4510,-1108],[4418,-1147],[4326,-1176],[4158,-1209],[4000,-1219],[0,-1219]],
  ail: [[278,-226],[278,694],[2434,693],[2728,685],[3045,664],[3372,623],[3536,594],[3698,559],[3855,516],[4007,466],[4151,406],[4286,337],[4411,259],[4412,-226]],
  side: [[-1825,521],[-1825,-646],[-1743,-663],[-1629,-681],[-1526,-690],[-1221,-696],[-1221,-660],[693,-660],[693,-691],[1263,-687],[1724,-660],[2229,-616],[3693,-453],[3840,-441],[3906,-462],[4095,-543],[4192,-579],[4300,-611],[4415,-633],[4415,1130],[4408,1123],[3838,1123],[3288,366],[1981,517],[1316,599],[1202,629],[790,761],[629,795],[560,801],[502,795],[457,778],[428,746],[418,697],[403,665],[374,631],[334,596],[226,526],[98,459],[-34,400],[-198,335],[-277,311],[-294,316],[-326,338],[-355,374],[-389,434],[-643,1056],[-765,1056],[-1206,591]],
  slot: [[4070,-284],[4117,-279],[4167,-262],[4241,-217],[4283,-172],[4300,-146],[4326,-83],[4333,-48],[4334,29],[4311,130],[4266,207],[4226,244],[4181,269],[4107,283],[4012,15],[3318,15],[3318,-15],[3982,-15]],
  nose: [[-2694,246],[-2694,-174],[-2689,-235],[-2662,-320],[-2633,-371],[-2596,-417],[-2552,-456],[-2501,-487],[-2375,-536],[-2060,-631],[-1825,-682],[-1825,522],[-2352,456],[-2494,433],[-2553,417],[-2612,392],[-2656,354],[-2684,304]],
  rud: [[3866,1140],[4414,1136],[4424,1129],[4425,-641],[4510,-649],[4593,-649],[4720,-633],[4806,-610],[4893,-574],[5024,-497],[5083,-448],[5135,-389],[5181,-324],[5221,-251],[5256,-172],[5284,-88],[5324,89],[5336,180],[5345,364],[5342,455],[5323,627],[5293,781],[5250,952],[5192,1133],[5157,1222],[5073,1394],[5023,1474],[4968,1547],[4906,1613],[4839,1671],[4746,1728],[4661,1763],[4554,1790],[4454,1796],[4408,1788],[4336,1745],[4235,1643],[4156,1542]],
  stab: [[-1369,4076],[1368,4076],[1360,4065],[1360,3930],[221,3314],[169,3314],[166,3332],[153,3353],[132,3365],[114,3369],[96,3365],[75,3353],[65,3338],[59,3314],[-76,3314],[-76,3361],[-169,3361],[-169,3314],[-222,3314],[-1360,3930],[-1360,4065]],
  elev: [[1854,4364],[1849,4414],[1828,4483],[1802,4540],[1757,4608],[1673,4708],[1616,4764],[1547,4823],[1468,4880],[1377,4935],[1274,4985],[1158,5027],[1030,5060],[889,5082],[735,5089],[75,4288],[-76,4288],[-736,5089],[-890,5082],[-1031,5060],[-1159,5027],[-1275,4985],[-1378,4935],[-1469,4880],[-1548,4823],[-1616,4764],[-1674,4708],[-1758,4608],[-1803,4540],[-1829,4483],[-1850,4414],[-1855,4364],[-1844,4307],[-1814,4251],[-1770,4198],[-1717,4148],[-1604,4067],[-1381,3943],[-1381,4071],[-1372,4078],[1371,4078],[1380,4071],[1380,3943],[1603,4067],[1716,4148],[1769,4198],[1813,4251],[1843,4307]],
  wall: [[-945,-15],[-945,-646],[-395,-646],[-395,-15]] };
/* cut:end */
for (const k in CUT) for (const n in CUT[k]) CUT[k][n] = CUT[k][n].map(([a, b]) => [a / 1e4, b / 1e4]);
const flipX = p => p.map(([x, y]) => [-x, y]);
const waiting = []; const loaded = {}; const image = src => { if (loaded[src]) return loaded[src]; const t = loaded[src] = new THREE.Texture(), i = new Image(); waiting.push(new Promise(ok => { i.onload = () => { t.image = i; t.needsUpdate = true; ok(); }; i.onerror = ok; })); i.src = src; t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; return t; };
// foam seen close: pressed beads a few millimetres wide, felt in the light and faintly in the colour. Far away they fade out
const beads = m => { m.onBeforeCompile = o => { o.vertexShader = 'varying vec3 vB;\n' + o.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvB=position;');
  o.fragmentShader = `varying vec3 vB;vec3 bh(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
vec4 bead(vec3 p){vec3 i=floor(p),f=fract(p),w=vec3(0.);float a=9.,b=9.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){vec3 g=vec3(float(x),float(y),float(z)),r=g+bh(i+g+50.)*.8+.1-f;float d=dot(r,r);if(d<a){b=a;a=d;w=r;}else if(d<b)b=d;}return vec4(w,sqrt(b)-sqrt(a));}\n` + o.fragmentShader.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
vec3 bp=vB*230.;float bw=length(fwidth(bp)),bk=(1.-smoothstep(.25,.8,bw))*smoothstep(.05,.16,bw);if(bk>.01){vec4 bd=bead(bp);vec3 bt=mat3(viewMatrix)*bd.xyz;bt-=normal*dot(bt,normal);normal=normalize(normal-bt*.15*bk);diffuseColor.rgb*=1.-(1.-smoothstep(0.,.16,bd.w))*.08*bk;}`); }; m.customProgramCacheKey = () => 'beads'; return m; };
const foam = beads(new THREE.MeshStandardMaterial({ color: 0xf2f1ec, roughness: .92, side: THREE.DoubleSide }));
const dark = new THREE.MeshStandardMaterial({ color: 0x17181b, roughness: .45, metalness: .3 });
const carbon = new THREE.LineBasicMaterial({ color: 0x1a1b1e, transparent: true, opacity: .75 });
const glow = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.2, 'rgba(225,238,255,.7)'); g.addColorStop(1, 'rgba(200,225,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();

// one foam plate. to3(a,b,side) places it, uvs are [uvTop, uvLow], n is the face normal of side +1
function plate(o, poly, holes, pivot) {
  const v2 = a => a.map(p => new THREE.Vector2(p[0], p[1])), g = new THREE.Group(), pts = [poly, ...holes].flat(), tri = THREE.ShapeUtils.triangulateShape(v2(poly), holes.map(v2));
  for (const s of [1, -1]) {
    const pos = [], uvs = [], idx = [];
    for (const p of pts) { const q = o.to3(p[0], p[1], s); pos.push(q[0] - pivot.x, q[1] - pivot.y, q[2] - pivot.z); uvs.push(...o.uv[s > 0 ? 0 : 1](p[0], p[1])); }
    const at = i => V(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]);
    for (const [a, b, c] of tri) { const n = at(b).sub(at(a)).cross(at(c).sub(at(a))); n.dot(o.n) * s > 0 ? idx.push(a, b, c) : idx.push(a, c, b); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); geo.setIndex(idx); geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, o.mat[s > 0 ? 0 : 1]); m.castShadow = s > 0; m.receiveShadow = true; g.add(m);
  }
  const rim = [];
  for (const ring of [poly, ...holes]) ring.forEach((p, i) => { const q = ring[(i + 1) % ring.length], a = o.to3(...p, 1), b = o.to3(...q, 1), c = o.to3(...p, -1), d = o.to3(...q, -1); for (const w of [a, b, c, b, d, c]) rim.push(w[0] - pivot.x, w[1] - pivot.y, w[2] - pivot.z); });
  const r = new THREE.BufferGeometry(); r.setAttribute('position', new THREE.Float32BufferAttribute(rim, 3)); r.computeVertexNormals(); g.add(new THREE.Mesh(r, foam)); g.position.copy(pivot); return g;
}

function makeProp(size, z) {
  const p = new THREE.Group();
  for (const s of [1, -1]) { const b = new THREE.Mesh(new THREE.BoxGeometry(size / 2, .013, .0025), dark); b.position.x = s * size / 4; b.rotation.x = s * .35; p.add(b); }
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(.013, .014, .03, 18), dark); hub.rotation.x = Math.PI / 2; hub.position.z = .012; p.add(hub);
  const disc = new THREE.Mesh(new THREE.CircleGeometry(size / 2, 48), new THREE.MeshBasicMaterial({ color: 0x33363c, transparent: true, opacity: .13, side: THREE.DoubleSide, depthWrite: false })); p.add(disc); p.position.z = z; return p;
}

// paints one face; units are metres, origin at the plane's reference point. Lettering is flipped on faces seen from behind
let flip = 1;
function face(draw, ox, oy, mirror) {
  const N = 1024, S = 1.12, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'); g.fillStyle = '#f2f1ec'; g.fillRect(0, 0, N, N);
  g.setTransform(N / S, 0, 0, N / S, N * ox, N * oy); flip = mirror ? -1 : 1; draw(g); const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 8;
  const mat = beads(new THREE.MeshStandardMaterial({ map: t, roughness: .7, emissiveMap: t, emissive: 0 }));
  return { mat, uv: (a, b) => [ox + a / S, 1 - oy - b / S] };
}
const fill = (g, col, p) => { g.fillStyle = col; g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); g.fill(); };
const star = (g, x, y, r, col) => { const p = []; for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, k = i % 2 ? r * .4 : r; p.push([x + Math.cos(a) * k, y + Math.sin(a) * k]); } fill(g, col, p); };
function word(g, t, x, y, size, col, rot = 0, line = false) { g.save(); g.translate(x, y); g.rotate(rot); g.scale(flip * size / 100, size / 100); g.font = 'italic 900 100px Archivo, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; if (line) { g.lineWidth = 5; g.strokeStyle = col; g.strokeText(t, 0, 0); } else { g.fillStyle = col; g.fillText(t, 0, 0); } g.restore(); }
let logoImg; const stamp = (g, x, y, w, rot = 0) => { if (!logoImg || !logoImg.width) return; g.save(); g.translate(x, y); g.rotate(rot); g.scale(flip, 1); g.drawImage(logoImg, -w / 2, -w * logoImg.height / logoImg.width / 2, w, w * logoImg.height / logoImg.width); g.restore(); };

function assemble(d) {
  const root = new THREE.Group(), body = new THREE.Group(), fin = new THREE.Group(), paint = []; root.add(body, fin);
  let F, W;
  if (d.livery) { const m = beads(new THREE.MeshStandardMaterial({ map: d.livery, roughness: .68, emissiveMap: d.livery, emissive: 0 })); paint.push(m); F = { ...d.flat, mat: [m, m] }; W = { ...d.side, mat: [m, m] }; }
  else {
    const top = face(d.top, .5, .34, false), low = face(d.low || d.top, .5, .34, true), rt = face(d.paintSide, .34, .5, true), lf = face(d.paintSide, .34, .5, false); paint.push(top.mat, low.mat, rt.mat, lf.mat);
    F = { to3: (x, z, s) => [x, s * d.t, z], n: V(0, 1, 0), mat: [top.mat, low.mat], uv: [top.uv, low.uv] };
    W = { to3: (z, y, s) => [s * d.t, y, z], n: V(1, 0, 0), mat: [rt.mat, lf.mat], uv: [(z, y) => rt.uv(z, -y), (z, y) => lf.uv(z, -y)] };
  }
  const zero = V(0, 0, 0), at = (o, q) => q.y ? { ...o, to3: (a, b, s) => { const p = o.to3(a, b, s); p[1] += q.y; return p; } } : o, add = (g, o, p, h = []) => g.add(plate(o, p, h, zero)), ctl = (g, o, p, a, b) => { const A = V(...o.to3(...a, 0)), B = V(...o.to3(...b, 0)), m = plate(o, p, [], A); g.add(m); const axis = B.sub(A).normalize(); return { m, axis, way: axis.x + axis.y < 0 ? -1 : 1 }; }; // way: which side of the hinge line counts as up or right
  d.plates.forEach(p => add(body, at(F, p), p.p || p, p.h)); d.sides.forEach(p => add(fin, W, p.p || p, p.h));
  const c = {}; for (const k in d.controls) { const q = d.controls[k]; c[k] = ctl(q.side ? fin : body, q.side ? W : at(F, q), q.p, q.a, q.b); }
  // small parts: struts, feet, gear. "on" makes one ride on a control surface
  const bare = { mat: [foam, foam], uv: [() => [0, 0], () => [0, 0]] };
  (d.bits || []).forEach(b => { const A = V(...b.to3(0, 0, 1)), n = A.sub(V(...b.to3(0, 0, -1))).normalize(), home = b.on ? c[b.on].m : body, m = plate(b.skin ? F : { ...bare, to3: b.to3, n }, b.p, [], b.on ? home.position : zero); if (b.on) m.position.set(0, 0, 0); home.add(m); });
  const rods = {}; (d.spars || []).forEach(([a, b, on = '']) => (rods[on] = rods[on] || []).push(a, b));
  for (const on in rods) { const home = on ? c[on].m : body, o = on ? home.position : zero, g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(rods[on].flatMap(p => [p[0] - o.x, p[1] - o.y, p[2] - o.z]), 3)); home.add(new THREE.LineSegments(g, carbon)); }
  const prop = makeProp(d.prop, d.propZ); body.add(prop);
  const leds = d.leds.map(([x, y, z]) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); s.scale.setScalar(.3); s.position.set(x, y, z); s.visible = false; body.add(s); return s; });
  const turn = (q, v) => q && q.m.quaternion.setFromAxisAngle(q.axis, v);
  return { id: d.id, name: d.name, fly: d.fly, root, body, fin, prop, leds, paint, tail: d.tail,
    surfaces: c,
    set(a, e, r) { if (c.ailR) { turn(c.ailR, a * .65 + (d.mix ? e * .5 : 0)); turn(c.ailL, -a * .65 + (d.mix ? e * .5 : 0)); } turn(c.elev, e * .7); turn(c.rud, r * .65); prop.rotation.y = r * (d.vector || 0); }, // for show, used by the scroll stunts
    // for flying: right roll lifts the right aileron, pull lifts the elevator, right rudder sends the rudder and the swinging motor right
    steer(a, e, r) { const t = (q, v) => q && turn(q, v * q.way), m = d.mix ? e * .5 : 0; t(c.ailR, -a * .65 - m); t(c.ailL, a * .65 - m); t(c.elev, -e * .7); t(c.rud, r * .65); prop.rotation.y = -r * (d.vector || 0); },
    night(n) { leds.forEach(l => { l.visible = n > .5; }); paint.forEach(m => m.emissive.setScalar(n * .5)); } };
}

/* ---- Ermiya: outlines from the dimensions sheet, livery from his artwork ---- */
function ermiya() {
  const P = PLAN.parts, K = 2834.6, C = 1703.7, uv = (x, y) => [x / 753, 1 - y / 757], T = .0022;
  return { id: 'ermiya', name: 'Ermiya', livery: image(WORLD.livery), t: T, prop: .13, propZ: -.006, tail: .52, leds: [[-.36, .02, -.03], [.36, .02, -.03]], fly: { roll: 9.5, pitch: 5.6, yaw: 3.4, vec: 0, blown: [.6, .7, .12], quick: [.75, .75, 1], tw: 1.75, top: 27, drag: .95, lift: 1.05, side: 1 },
    flat: { to3: (x, y, s) => [(x - C) / K, s * T, (y - 1802) / K], n: V(0, 1, 0), uv: [(x, y) => uv(525 - (x - C) * .16318, 658 - (y - 328.5) * .16318), (x, y) => uv(276 + (x - C) * .16318, 15 + (y - 328.5) * .16318)] },
    side: { to3: (x, y, s) => [s * T, (4194 - y) / K, -(x - 1761) / K], n: V(1, 0, 0), uv: [(x, y) => uv(9 + (x - 292.7) * .1646, 468 + (y - 3455) * .1646), (x, y) => uv(690 - (x - 292.7) * .1633, 581 + (y - 3455) * .1633)] },
    plates: [{ p: P.fus, h: [P.slotT] }, { p: P.wing, h: [P.slotT] }, P.stab], sides: [{ p: P.vert, h: [P.slotV] }],
    controls: { ailR: { p: P.ailR, a: [1866, 1978], b: [2828, 1947] }, ailL: { p: P.ailL, a: [579, 1947], b: [1541, 1978] }, elev: { p: P.elev, a: [1324, 3240], b: [2083, 3240] }, rud: { p: P.rud, side: true, a: [629, 4136], b: [588, 3622] } } };
}
/* ---- Laser 200: outlines from "Black is Final" ---- */
function laser() {
  const k = .001, cg = 235, T = a => a.map(([x, y]) => [(y - 503) * k, (x - 38 - cg) * k]), S = a => a.map(([x, y]) => [(x - 437 - cg) * k, (204 - y) * k]);
  const ail = T([[251, 168], [197, 148], [203, 88], [330, 88], [381, 457], [284, 454]]), wing = T([[160, 455], [197, 148], [251, 168], [282, 458]]), red = '#c9231f', gold = '#efc531', h = p => T([p])[0], hs = p => S([p])[0];
  // colours measured off his "Scheme 3" sheet: red with stars on top, dark blue with yellow lightning underneath, so the two sides can be told apart in a fast roll
  const all = [[-1, -1], [1, -1], [1, 1], [-1, 1]], ink = '#17181b', white = '#f5f3ee', blue = '#26397f', fus = T([[38, 455], [48, 446], [110, 444], [160, 456], [282, 458], [628, 465], [628, 542], [282, 548], [160, 551], [110, 561], [48, 561], [38, 552]]);
  const top = g => { fill(g, red, all); for (const s of [1, -1]) for (let i = 0; i < 8; i++) star(g, s * (.035 + i * .0407), -.097 + i * .00716, .0085, gold); word(g, 'Laser 200', .287, .03, .046, ink, -.17, true); stamp(g, -.335, .015, .125); };
  const low = g => { fill(g, blue, all); const w = (x, y) => [(700 - y) / 1639, (1888 - x) / 1639 - .235], t = (x, y) => [(700 - y) / 1639, .511 - (x - 685) / 1639];
    for (const m of [p => p, flipX]) { fill(g, gold, m([[1410, 151], [1500, 119], [1491, 149], [1575, 119], [1566, 147], [1646, 119], [1488, 628], [1549, 200], [1417, 628], [1480, 181], [1342, 628]].map(p => w(...p)))); for (const d of [0, 49, 102]) fill(g, gold, m([[734 + d, 433], [779 + d, 411], [741 + d, 568]].map(p => t(...p)))); }
    fill(g, white, fus); };
  return { id: 'laser', name: 'Laser 200', t: .0025, prop: .2, propZ: -.262, tail: .52, leds: [[-.4, .015, -.02], [.4, .015, -.02], [0, .03, .45]], fly: { roll: 9.4, pitch: 6.2, yaw: 3.5, vec: 0, calm: .42, steady: .7, blown: [.9, .9, .35], quick: [1, 1, 1.05], tw: 2.1, top: 19, drag: 1, lift: .85, side: 1.1 }, top, low,
    paintSide: g => { fill(g, red, all); fill(g, white, [[-1, 0], [.442, 0], [.442, 1], [-1, 1]]); fill(g, white, S([[639, 153], [639, 100], [755, 100], [755, 153]]).map(([z, y]) => [z, -y]));
      for (let i = 0; i < 6; i++) star(g, .152 + i * .0264, -.028, .02 - i * .0024, gold); for (let i = 0; i < 10; i++) star(g, -.165 + i * .024, .025, .016 - i * .0008, gold); for (let i = 0; i < 3; i++) star(g, .497 + i * .017, -.115 + i * .027, .0135 - i * .001, gold); word(g, 'Laser 200', .307, .029, .031, ink, 0, true); },
    plates: [fus, wing, flipX(wing), T([[634, 426], [676, 426], [676, 580], [634, 580]])],
    sides: [S([[437, 177], [447, 167], [640, 154], [668, 128], [718, 114], [750, 116], [1048, 150], [1075, 140], [1088, 122], [1115, 148], [1115, 260], [571, 272], [447, 244], [437, 235]])],
    controls: { ailL: { p: ail, a: h([284, 454]), b: h([251, 168]) }, ailR: { p: flipX(ail), a: flipX([h([251, 168])])[0], b: flipX([h([284, 454])])[0] }, elev: { p: T([[676, 426], [634, 426], [652, 315], [771, 315], [784, 408], [708, 497], [708, 509], [784, 598], [771, 692], [652, 692], [634, 580], [676, 580]]), a: h([676, 426]), b: h([676, 580]) },
      rud: { side: true, p: S([[1122, 116], [1090, 116], [1130, 23], [1242, 23], [1266, 232], [1262, 250], [1248, 258], [1122, 260]]), a: hs([1122, 116]), b: hs([1122, 260]) } } };
}
/* ---- Arash: outlines from his texture sheet ---- */
function arash() {
  const k = .000837, oz = 480, T = a => a.map(([x, y]) => [(x - 463) * k, (y - oz) * k]), S = a => a.map(([x, y]) => [(y - oz) * k, (x - 879) * k]);
  const e = T([[831, 786], [837, 838], [605, 848], [594, 790]]), h = p => T([p])[0];
  const side = S([[885, 6], [903, 30], [925, 95], [935, 150], [949, 183], [964, 234], [966, 276], [960, 339], [946, 440], [940, 520], [958, 590], [1000, 690], [1069, 806], [1074, 830], [1072, 866], [1030, 842], [1000, 832], [915, 826], [914, 801], [867, 801], [879, 796], [879, 241], [866, 241], [867, 120], [873, 50]]);
  return { id: 'arash', name: 'Arash', t: .005, prop: .16, propZ: .3, tail: .33, mix: true, leds: [[-.27, .02, .2], [.27, .02, .2]], fly: { roll: 9, pitch: 4.6, yaw: 1.4, vec: 0, blown: [.05, .05, .05], quick: [1, .9, 1.1], elevons: true, slope: 2.3, tw: 1.5, top: 26, high: .95, drag: .62, lift: 1, side: .7 },
    top: g => { g.lineWidth = .0016; g.strokeStyle = '#3a3b3f'; stamp(g, .2, .175, .1); word(g, 'ebrc.ir', .2, .218, .02, '#222'); word(g, 'Team Pilot: Ermiya', -.195, .215, .017, '#222'); g.beginPath(); g.moveTo(-.176, .027); g.lineTo(.176, .027); g.stroke(); for (const s of [1, -1]) { g.save(); g.translate(s * .24, .12); g.rotate(s * .5); g.fillStyle = '#b9bcc0'; g.fillRect(-.05, -.01, .1, .02); g.restore(); } },
    low: g => { stamp(g, 0, .1, .22); },
    paintSide: g => { fill(g, '#9fb4c2', S([[949, 183], [966, 236], [968, 280], [960, 339], [936, 300], [931, 235]]).map(([z, y]) => [z, -y])); stamp(g, .27, -.13, .05); word(g, 'Ermiya', .03, -.035, .02, '#222'); },
    plates: [T([[445, 210], [481, 210], [735, 515], [780, 590], [806, 640], [823, 705], [831, 784], [481, 789], [481, 765], [445, 765], [445, 789], [95, 784], [103, 705], [120, 640], [146, 590], [191, 515]])], sides: [side],
    controls: { ailR: { p: e, a: h([594, 789]), b: h([831, 785]) }, ailL: { p: flipX(e), a: flipX([h([831, 785])])[0], b: flipX([h([594, 789])])[0] } } };
}
/* ---- Extra 330SX: every part from his cutting plan, raw foam and carbon ---- */
const both = f => [1, -1].flatMap(f), wide = p => [...p, ...flipX(p).reverse()];
function extra() {
  const C = CUT.extra, T = .0027, up = x => (z, y, s) => [x + s * T, y, z], wx = x => (478.44 - x) / 1000, wz = y => (y - 147.48) / 1000, cs = Math.cos(.6), sn = Math.sin(.6);
  const line = (g, ...l) => { g.strokeStyle = 'rgba(28,30,35,.7)'; g.lineWidth = .0024; for (const [a, b, c, d] of l) { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); } };
  const half = z => .0677 - Math.max(0, z + .136) * .0983, keel = z => -.0827 + Math.max(0, z - .094) * .069, bits = [], spars = [];
  for (const s of [1, -1]) { const a = s > 0 ? 'ailR' : 'ailL', X = (x, y, z) => [s * x, y, z];
    bits.push({ p: C.post, to3: up(s * .1148) }, { p: C.horn, to3: up(s * .2536), on: a }, { p: C.foot, to3: (x, z, q) => [s * .2536 + x, -.053 + q * T, z], on: a }, { p: C.sfgT, to3: up(s * .4102), on: a }, { p: C.sfgB, to3: up(s * .4102), on: a }, { p: C.peg, to3: up(s * .1075), on: 'elev' });
    bits.push({ p: C.leg, to3: (u, d, q) => [s * (.006 + d * sn + q * T * cs), -.066 - d * cs + q * T * sn, -.136 + u] }, { p: C.pant, to3: (z, y, q) => [s * (.006 + .1 * sn) + q * T, -.066 - .1 * cs + y * .97 + z * .24, -.13 + z * .97 - y * .24] });
    // carbon: wing braces, aileron truss, tail braces, the zigzag along the belly
    const P = X(.115, -.045, -.082), H = X(.2536, -.048, -.012), G = X(.1075, -.033, .41);
    spars.push([X(.003, -.084, -.1), P], [X(.003, -.084, .02), P], [P, X(.3, -.003, -.112)], [P, X(.2, -.003, -.062)], [H, X(.43, -.003, -.05), a], [H, X(.14, -.003, .03), a], [H, X(.42, -.003, -.015), a], [H, X(.36, -.003, -.075), a], [G, X(.19, -.003, .37), 'elev'], [G, X(.03, -.003, .372), 'elev'], [G, X(.19, -.003, .45), 'elev'], [X(.026, .006, -.29), X(.036, .006, -.1)], [X(.017, .014, .02), X(.02, .01, .4)]);
    for (let i = 0, z = -.06; i < 9; i++, z += .054) { const z1 = z + .054; spars.push(i % 2 ? [X(.003, keel(z), z), X(half(z1) - .003, -.003, z1)] : [X(half(z) - .003, -.003, z), X(.003, keel(z1), z1)]); } }
  spars.push([[-.16, .0035, .3984], [.16, .0035, .3984], 'elev']); bits.push({ p: flipX(C.tail), skin: true, to3: (x, z, s) => [x, s * T, z], on: 'elev' });
  return { id: 'extra', name: 'Extra 330SX', t: T, prop: .2, propZ: -.312, tail: .6, vector: .785, leds: [[-.44, .015, -.06], [.44, .015, -.06]], fly: { roll: 9.2, pitch: 7.4, yaw: 3.6, vec: 4, calm: .3, steady: .6, swing: .785, blown: [.95, .9, .35], quick: [1.15, 1.1, 1], tw: 2.2, top: 18, drag: 1.1, lift: 1, side: 1.15 }, bits, spars,
    top: g => { line(g, [-.066, -.031, .066, -.031]); for (const s of [1, -1]) line(g, [s * wx(66.9), wz(33.5), s * wx(415), wz(125)], [s * wx(168), wz(25.5), s * wx(411), wz(13)], [s * wx(24.6), wz(139.6), s * wx(391), wz(235)], [s * .0655, -.134, s * .0195, .34], [s * .0655, -.134, s * .062, -.24]); },
    paintSide: g => line(g, ...[[.0943, .0855, .0943, .001], [.0943, -.004, .0943, -.081], [-.0977, .044, -.0977, -.004], [-.2687, .0265, -.1876, .0375], [-.0977, -.089, .4278, -.0585], [.4681, .195, .4681, -.055], [.5695, .2016, .4681, .0131], [.6316, -.0456, .4681, .0091], [.6192, .0121, .4681, .0121]].map(([a, b, c, d]) => [a, -b, c, -d])),
    plates: [C.nose, C.plate, C.wing, flipX(C.wing)], sides: [C.upper, C.lower, C.chin, C.fin],
    controls: { ailR: { p: C.ail, a: [wx(415.4), wz(122.4)], b: [wx(171.3), wz(57.6)] }, ailL: { p: flipX(C.ail), a: [-wx(171.3), wz(57.6)], b: [-wx(415.4), wz(122.4)] }, elev: { p: C.tail, a: [-.2, .3984], b: [.2, .3984] },
      rud: { side: true, p: C.rud, a: [.4681, .107], b: [.4681, -.057] } } };
}
/* ---- 3D Fly Baby: every part from his two cutting sheets, paint from his renders ---- */
function flybaby() {
  const C = CUT.baby, y = -.0671, T = .0016, blue = '#1d3aa6', white = '#f1f1ee', up = p => p.map(([z, h]) => [z, -h]);
  // blue leading edges: strokes along the outer outline, cut off at the plate itself
  const band = (g, p, w) => { g.strokeStyle = blue; g.lineWidth = w * 2; g.lineJoin = 'round'; for (const s of [1, -1]) { g.beginPath(); p.forEach(([x, z], i) => i ? g.lineTo(s * x, z) : g.moveTo(s * x, z)); g.stroke(); } }, belly = g => fill(g, blue, wide(C.half));
  const hinge = g => { g.strokeStyle = 'rgba(30,32,40,.45)'; g.lineWidth = .0012; for (const s of [1, -1]) { g.beginPath(); g.moveTo(s * .4422, .024); g.lineTo(s * .4422, -.0236); g.lineTo(s * .0269, -.0236); g.lineTo(s * .0269, .069); g.stroke(); } };
  const edge = [[0, -.1219], ...C.wing.filter(q => q[0] > .4432 || q[0] > .01 && q[1] < -.1).sort((a, b) => Math.atan2(a[1], a[0] - .3) - Math.atan2(b[1], b[0] - .3))].filter(q => q[1] < .03), horn = [[.022, .3314], [.136, .393], ...C.elev.filter(q => q[0] > .139).sort((a, b) => a[1] - b[1]).filter(q => q[1] < .475)];
  return { id: 'flybaby', name: '3D Fly Baby', t: T, prop: .2, propZ: -.3, tail: .5, leds: [[-.45, -.05, -.05], [.45, -.05, -.05]], fly: { roll: 7.2, pitch: 5.6, yaw: 3.3, vec: 0, blown: [.8, .8, .3], quick: [1.1, 1.1, .95], tw: 2.65, top: 16, drag: 1.3, lift: 1.35, side: .95 },
    top: g => { band(g, edge, .017); belly(g); word(g, 'Fly Baby', .32, -.055, .058, '#15161a'); stamp(g, -.4, -.04, .085); hinge(g); band(g, horn, .011); },
    low: g => { for (const s of [1, -1]) { fill(g, '#111', [[s * .3, -.14], [s * .4, -.14], [s * .4, -.024], [s * .3, -.024]]); fill(g, '#111', [[s * .4, -.024], [s * .5, -.024], [s * .5, .08], [s * .4, .08]]); fill(g, '#111', [[s * .06, .4], [s * .12, .4], [s * .12, .48], [s * .06, .48]]); } belly(g); hinge(g); },
    paintSide: g => { fill(g, blue, [[-.3, -.2], [.4425, -.2], [.4425, -.02], [.4425, .08], [.38, .08], [.35, 0], [-.05, 0], [-.05, .1], [-.3, .1]]); fill(g, white, [[.4425, -.1], [.43, -.085], [.424, -.06], [.428, -.035], [.4425, -.02]]);
      g.save(); g.beginPath(); up(C.rud).forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.closePath(); g.clip(); g.fillStyle = blue; g.fill(); fill(g, white, [[.4425, -.1], [.452, -.135], [.465, -.16], [.485, -.166], [.56, -.15], [.56, .1], [.43, .1]]); g.restore();
      word(g, 'Fly', -.165, -.034, .026, white); word(g, 'Baby', -.16, -.012, .026, white); stamp(g, .489, -.105, .06); },
    plates: [wide(C.half), { p: C.wing, y }, { p: flipX(C.wing), y }, C.stab], sides: [{ p: C.side, h: [C.slot] }, C.nose],
    bits: both(s => [{ p: C.wall, to3: (z, h, q) => [s * .0356 + q * T, h, z] }]),
    // the two carbon braces under each wing, as in his build photos
    spars: both(s => [[[s * .003, -.03, -.09], [s * .33, y + .002, -.075]], [[s * .003, -.03, -.03], [s * .33, y + .002, -.035]], [[s * .1, .002, .4], [s * .002, .08, .41]]]),
    controls: { ailR: { p: C.ail, y, a: [.0278, -.0226], b: [.4412, -.0226] }, ailL: { p: flipX(C.ail), y, a: [-.4412, -.0226], b: [-.0278, -.0226] }, elev: { p: C.elev, a: [-.138, .4081], b: [.138, .4081] },
      rud: { side: true, p: C.rud, a: [.4425, .113], b: [.4425, -.064] } } };
}
const make = { ermiya, laser, arash, extra, flybaby };
return { order: ['ermiya', 'extra', 'laser', 'flybaby', 'arash'], image, waiting, glow, foam, dark, useLogo: i => { logoImg = i; }, build: id => assemble(make[id]()) };
})();
