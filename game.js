'use strict';
/* Artery City: your heart is a city, and Hypercholesterolemia wants to jam it.
   Words: Hypercholesterolemia, Congestion, Mission, Cancel, Referral, Insurance, Cosmopolitanism.
   Each word is a self-contained, data-driven feature so new (hijack) words can plug in quickly. */

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const pick = (arr) => arr[(Math.random() * arr.length) | 0];
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

const C = {
  marrow: '#2a0a14', deep: '#1d060e', vein: '#6c7cff', artery: '#e8233f',
  plaque: '#f5c542', hdl: '#8fe3d6', plasma: '#f6d7c6',
};

/* ---------------- Save data ---------------- */
const SAVE_KEY = 'arterycity.v2';
let save = { coins: 120, unlocked: 1, stars: {}, profile: null, facts: [] };
try { Object.assign(save, JSON.parse(localStorage.getItem(SAVE_KEY) || '{}')); } catch (_) { /* fresh save */ }
const persist = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (_) { /* private mode */ } };

/* ---------------- Content ---------------- */
const WORDS = ['Hypercholesterolemia', 'Congestion', 'Mission', 'Cancel', 'Referral', 'Insurance', 'Cosmopolitanism', 'Magnetoresistance', 'Polyploidy'];

const PRESETS = [
  { id: 'maya', who: 'Maya, 28', bio: 'Marathon runner, oat-milk loyalist', total: 168, ldl: 85, hdl: 68, diff: 'easy', label: 'Easy city' },
  { id: 'dev', who: 'Dev, 45', bio: 'Desk job, takeout four nights a week', total: 232, ldl: 152, hdl: 41, diff: 'normal', label: 'Normal city' },
  { id: 'rosa', who: 'Rosa, 38', bio: 'Eats well, but it runs in the family', total: 298, ldl: 212, hdl: 46, diff: 'hard', label: 'Hard city' },
];

/* Vessel network grows with each level: more arteries and veins to defend. */
/* Each level the heart gets bigger and gains rings of roads. */
const LEVELS = [
  { rings: [5, 10], cross: false, size: 0.8 },
  { rings: [6, 13], cross: true, size: 0.88 },
  { rings: [7, 11, 16], cross: true, size: 0.95 },
  { rings: [8, 14, 20], cross: true, size: 1.02 },
];

const MISSIONS = [
  { name: 'Morning commute', brief: 'Hold off Hypercholesterolemia for 40 seconds without hitting 100% congestion.', time: 40, type: 'survive', ldl: 0.85, cardEvery: 7.5, strikeEvery: 16, reward: 60, silent: 0.25, polyEvery: 20, polyStep: 7, seedExtra: 0,
    fact: 'High cholesterol usually has no symptoms. A simple blood test (a lipid profile) is the only way to know your numbers.' },
  { name: 'Clean-up crew', brief: 'Clear 12 plaque jams before the 50-second clock runs out.', time: 50, type: 'clear', goal: 12, ldl: 1.0, cardEvery: 6.5, strikeEvery: 14, reward: 80, silent: 0.35, polyEvery: 17, polyStep: 6.5, seedExtra: 1,
    fact: 'LDL cholesterol builds plaque inside artery walls. HDL carries cholesterol back to the liver to be removed.' },
  { name: 'Holiday feast', brief: 'Cravings arrive twice as fast. Survive 60 seconds of temptation.', time: 60, type: 'survive', ldl: 1.15, cardEvery: 3.6, strikeEvery: 12, reward: 110, silent: 0.45, polyEvery: 14, polyStep: 6, seedExtra: 3,
    fact: 'Heart attack warning signs: chest pain or pressure, pain spreading to the arm, jaw or back, breathlessness, cold sweat and nausea. Call for help immediately.' },
  { name: 'Rush hour forever', brief: 'The biggest network yet. Survive 75 seconds and clear 22 jams.', time: 75, type: 'both', goal: 22, ldl: 1.35, cardEvery: 4.6, strikeEvery: 10, reward: 160, silent: 0.55, polyEvery: 11, polyStep: 5.5, seedExtra: 5,
    fact: 'Familial hypercholesterolemia is inherited. If a parent has it, each child has a 50% chance, so families should get tested together.' },
];

const PLANS = [
  { id: 'none', name: 'No cover', price: 0, cover: 0, calls: 0, stent: false, desc: 'No helpline calls included (40 coins each). You pay the full 150-coin bill.' },
  { id: 'basic', name: 'Basic', price: 30, cover: 0.5, calls: 1, stent: false, desc: '1 free helpline call. Pays half the hospital bill.' },
  { id: 'gold', name: 'Gold', price: 80, cover: 1, calls: 2, stent: true, desc: '2 free helpline calls, one emergency stent, and the whole bill paid.' },
];
const HOSPITAL_BILL = 150;
const CALL_PRICE = 40;

const HABITS = [
  ['🍔', 'Midnight burger delivery', 'Saturated fat'],
  ['🍩', 'Office donut box', 'Trans fat and sugar'],
  ['🛋️', 'Skip the gym again', 'Lowers HDL'],
  ['🧈', 'Extra butter on everything', 'Saturated fat'],
  ['🚬', '“Just one” cigarette', 'Damages artery walls'],
  ['🍟', 'Upsize the fries?', 'Trans fat'],
  ['🥓', 'Triple bacon stack', 'Raises LDL'],
  ['🍕', 'Third slice of pizza', 'Saturated fat'],
  ['🧁', 'Cupcake o’clock', 'Sugar spike'],
  ['🌭', 'Gas-station hot dog', 'Processed meat'],
];

/* Cosmopolitanism: heart-healthy dishes from around the world. */
const DISHES = [
  ['🫒', 'Mediterranean', 'Grilled fish with olive oil', 'unsaturated fats'],
  ['🍱', 'Japanese', 'Miso soup and tofu', 'soy protein'],
  ['🍛', 'Indian', 'Moong dal with brown rice', 'soluble fibre'],
  ['🌮', 'Mexican', 'Black bean tacos', 'soluble fibre'],
  ['🥣', 'Nordic', 'Oat porridge with berries', 'oat beta-glucan'],
  ['🧆', 'Middle Eastern', 'Hummus and tabbouleh', 'fibre and good fats'],
  ['🥢', 'Korean', 'Vegetable bibimbap', 'vegetables and fibre'],
  ['🐟', 'West African', 'Grilled mackerel with greens', 'omega-3'],
];
const COSMO_GOAL = 3;

const SPECIALISTS = [
  { id: 'cardio', em: '🫀', name: 'Cardiologist', doc: 'Dr. Okafor', desc: 'Prescribes a statin: 65% fewer LDL cars for 20 seconds.', dur: 20, label: 'Statin' },
  { id: 'trainer', em: '🏃', name: 'Exercise physiologist', doc: 'Coach Lindqvist', desc: 'Cardio plan raises HDL: tow trucks twice as fast and plaque dissolves faster, 15 seconds.', dur: 15, label: 'Exercise plan' },
  { id: 'diet', em: '🥗', name: 'Dietitian', doc: 'Priya, RD', desc: 'Meal plan: no new cravings for 20 seconds, and existing ones vanish.', dur: 20, label: 'Meal plan' },
];

/* Cardio and exercise: the player's own anti-congestion moves. */
const WORKOUTS = [
  { id: 'run', em: '🏃', name: 'Go for a run', desc: 'Cardio: plaque dissolves 3× faster', dur: 10 },
  { id: 'cycle', em: '🚴', name: 'Cycle to work', desc: 'Tow trucks 1.6× faster, half as much LDL sticks', dur: 10 },
  { id: 'swim', em: '🏊', name: 'Swim laps', desc: '40% less LDL enters the blood', dur: 10 },
];
const WORKOUT_COOLDOWN = 22;
const SCAN_COOLDOWN = 12;

const TAUNTS = [
  'I have no symptoms. You’ll never see me coming.',
  'Nobody checks their cholesterol. That’s my favourite part.',
  'One more burger and this road is mine.',
  'Your arteries look roomy. Let’s fix that.',
  'Statins? How rude.',
  'I run in families. Did you check yours?',
  'Rush hour never ends when I’m in charge.',
  'Try finding plaque you can’t see.',
  'My plaque copies itself. 2n, 4n, 8n…',
];
const HELPLINE_TIPS = [
  'Helpline tip: chest pain spreading to the arm or jaw? Call 112 straight away.',
  'Helpline tip: chew an aspirin only if a doctor or the emergency operator tells you to.',
  'Helpline tip: adults should check cholesterol every 4 to 6 years, more often with risk factors.',
  'Helpline tip: women often feel breathlessness, nausea or back pain instead of chest pain.',
];

/* Cholesterol classification (adult, mg/dL) */
function classify(p) {
  const ldl = p.ldl < 100 ? ['Optimal', 'good'] : p.ldl < 130 ? ['Near optimal', 'good'] : p.ldl < 160 ? ['Borderline high', 'warn'] : p.ldl < 190 ? ['High', 'bad'] : ['Very high', 'bad'];
  const total = p.total < 200 ? ['Desirable', 'good'] : p.total < 240 ? ['Borderline high', 'warn'] : ['High', 'bad'];
  const hdl = p.hdl < 40 ? ['Low', 'bad'] : p.hdl < 60 ? ['OK', 'mid'] : ['Protective', 'good'];
  const hyper = p.ldl >= 160 || p.total >= 240;
  const familial = p.ldl >= 190;
  return { ldl, total, hdl, hyper, familial };
}
function cityParams(p) {
  return {
    ldlRate: clamp(p.ldl / 150, 0.4, 2.2),
    trucks: clamp(Math.round(p.hdl / 20), 1, 4),
    seed: clamp(Math.round((p.ldl - 70) / 24), 0, 8),
    passive: clamp(p.hdl / 50, 0.4, 1.6),
  };
}

/* ---------------- Canvas & heart-shaped vessel graph ---------------- */
const canvas = $('#city');
const ctx = canvas.getContext('2d');
const bgLayer = document.createElement('canvas');
const bctx = bgLayer.getContext('2d');
let W = 0, H = 0, DPR = 1, SCALE = 1, CX = 0, CY = 0;

const nodes = [];
const edges = [];
let hospital = 0;
let level = 1;

function heartPt(t, s) {
  const x = 16 * Math.sin(t) ** 3;
  const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
  return { nx: (x / 36) * s, ny: ((y - 2.5) / 36) * s };
}

const VESSEL_NAMES = ['Aorta', 'Left coronary', 'Carotid', 'Subclavian', 'Renal', 'Iliac', 'Right coronary', 'Femoral'];

function makeGraph(lv) {
  const L = LEVELS[lv];
  const N = [], E = [];
  const node = (p) => { N.push({ nx: p.nx, ny: p.ny, x: 0, y: 0, adj: [] }); return N.length - 1; };
  const has = (a, b) => E.some((e) => (e.a === a && e.b === b) || (e.a === b && e.b === a));
  const edge = (a, b, type, name = null) => {
    if (a === b || has(a, b)) return;
    const e = { id: E.length, a, b, len: 1, clots: [], type, name };
    E.push(e); N[a].adj.push({ e, to: b }); N[b].adj.push({ e, to: a });
  };
  const pump = node({ nx: 0, ny: 0.02 });
  // nested heart-shaped rings, innermost first
  const scales = L.rings.length === 2 ? [0.5, 1] : [0.42, 0.72, 1];
  const rings = L.rings.map((n, r) => {
    const out = [];
    for (let k = 0; k < n; k++) out.push(node(heartPt((2 * Math.PI * k) / n, scales[r])));
    return out;
  });
  const last = rings.length - 1;
  rings[0].forEach((v, j) => edge(pump, v, 'artery', VESSEL_NAMES[j % VESSEL_NAMES.length]));
  rings.forEach((ring, r) => ring.forEach((v, k) => edge(v, ring[(k + 1) % ring.length], r === 0 ? 'vein' : 'artery')));
  for (let r = 1; r <= last; r++) {
    const A = rings[r - 1], B = rings[r];
    B.forEach((v, k) => {
      const j = Math.round((k * A.length) / B.length) % A.length;
      edge(A[j], v, k % 2 ? 'vein' : 'artery');
      if (L.cross && k % 2 === 0) edge(A[(j + A.length - 1) % A.length], v, r === last ? 'artery' : 'vein');
    });
  }
  return { N, E, hospital: rings[last][Math.floor(rings[last].length / 2)] };
}
function vesselCounts(lv) {
  const g = makeGraph(lv);
  return { arteries: g.E.filter((e) => e.type === 'artery').length, veins: g.E.filter((e) => e.type === 'vein').length };
}
function buildGraph(lv) {
  level = lv;
  const g = makeGraph(lv);
  nodes.length = 0; edges.length = 0;
  nodes.push(...g.N); edges.push(...g.E);
  hospital = g.hospital;
  layout();
  populate();
}
const arteries = () => edges.filter((e) => e.type === 'artery');

function dijkstra(src) {
  const d = nodes.map(() => Infinity), pv = nodes.map(() => -1);
  d[src] = 0;
  const left = new Set(nodes.map((_, i) => i));
  while (left.size) {
    let u = -1; for (const i of left) if (u < 0 || d[i] < d[u]) u = i;
    left.delete(u);
    for (const { e, to } of nodes[u].adj) { const nd = d[u] + e.len; if (nd < d[to]) { d[to] = nd; pv[to] = u; } }
  }
  return { dist: d, prev: pv };
}
function pathTo(sp, n) { const out = []; while (n !== -1) { out.unshift(n); n = sp.prev[n]; } return out; }
function routeTo(sp, e, clot) {
  const da = sp.dist[e.a] + clot.t * e.len, db = sp.dist[e.b] + (1 - clot.t) * e.len;
  const end = da <= db ? e.a : e.b;
  return { end, pts: pathTo(sp, end).map((i) => ({ x: nodes[i].x, y: nodes[i].y })) };
}
let fromPump = null;

function layout() {
  DPR = Math.min(2, window.devicePixelRatio || 1);
  W = innerWidth; H = innerHeight;
  for (const c of [canvas, bgLayer]) { c.width = W * DPR; c.height = H * DPR; }
  canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
  const narrow = W < 760;
  const hud = $('#hud');
  const hudH = hud && !hud.hidden ? hud.getBoundingClientRect().height : 0;
  const top = narrow ? Math.max(70, hudH + 24) : 128, bottom = narrow ? 150 : 104;
  const ah = H - top - bottom;
  CX = W / 2; CY = top + ah / 2;
  SCALE = Math.min((W * 0.96) / 0.9, ah / 0.84) * (LEVELS[level] ? LEVELS[level].size : 1);
  for (const nd of nodes) { nd.x = CX + nd.nx * SCALE; nd.y = CY + nd.ny * SCALE; }
  for (const e of edges) { const A = nodes[e.a], B = nodes[e.b]; e.len = Math.hypot(B.x - A.x, B.y - A.y); }
  fromPump = dijkstra(0);
  drawBackground();
}

function seeded(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

function heartPath(g, s) {
  g.beginPath();
  for (let i = 0; i <= 160; i++) {
    const p = heartPt((i / 160) * Math.PI * 2, s);
    const x = CX + p.nx * SCALE, y = CY + p.ny * SCALE;
    if (i) g.lineTo(x, y); else g.moveTo(x, y);
  }
  g.closePath();
}

function drawBackground() {
  const g = bctx;
  g.setTransform(DPR, 0, 0, DPR, 0, 0);
  const grad = g.createRadialGradient(CX, CY, 0, CX, CY, Math.max(W, H) * 0.7);
  grad.addColorStop(0, '#3a0e1f'); grad.addColorStop(1, C.deep);
  g.fillStyle = grad; g.fillRect(0, 0, W, H);

  // city blocks: tissue between the vessels
  const r = seeded(7);
  const step = 34;
  for (let y = -step; y < H + step; y += step) {
    for (let x = -step; x < W + step; x += step) {
      if (r() < 0.38) continue;
      const w = step * (0.45 + r() * 0.35), h = step * (0.45 + r() * 0.35);
      const bx = x + r() * 6, by = y + r() * 6;
      g.fillStyle = `rgba(90,31,58,${0.16 + r() * 0.2})`;
      g.beginPath(); g.roundRect(bx, by, w, h, 3); g.fill();
      if (r() < 0.5) {
        g.fillStyle = `rgba(246,215,198,${0.05 + r() * 0.1})`;
        for (let k = 0; k < 3; k++) g.fillRect(bx + 3 + r() * (w - 6), by + 3 + r() * (h - 6), 2, 2);
      }
    }
  }

  // the heart itself: a glowing silhouette the whole city lives inside
  heartPath(g, 1.12);
  const hg = g.createRadialGradient(CX, CY - SCALE * 0.1, 0, CX, CY, SCALE * 0.55);
  hg.addColorStop(0, 'rgba(232,35,63,.16)'); hg.addColorStop(1, 'rgba(232,35,63,.04)');
  g.fillStyle = hg; g.fill();
  g.lineWidth = 46; g.strokeStyle = 'rgba(232,35,63,.05)'; g.stroke();
  g.lineWidth = 2; g.strokeStyle = 'rgba(255,120,140,.28)'; g.setLineDash([2, 7]); g.stroke(); g.setLineDash([]);

  // vessels: veins (blue, returning blood) under arteries (red, outgoing)
  g.lineCap = 'round';
  const pass = (type, w, col, blur, glow) => {
    g.strokeStyle = col; g.lineWidth = w; g.shadowBlur = blur; g.shadowColor = glow;
    for (const e of edges) {
      if (e.type !== type) continue;
      const A = nodes[e.a], B = nodes[e.b]; g.beginPath(); g.moveTo(A.x, A.y); g.lineTo(B.x, B.y); g.stroke();
    }
  };
  pass('vein', 16, 'rgba(108,124,255,.12)', 18, C.vein);
  pass('vein', 7, '#2c2a6e', 0, C.vein);
  pass('vein', 1.5, 'rgba(160,170,255,.4)', 0, C.vein);
  pass('artery', 28, 'rgba(232,35,63,.06)', 0, C.artery);
  pass('artery', 17, 'rgba(232,35,63,.16)', 22, C.artery);
  pass('artery', 10, '#6d0f22', 0, C.artery);
  pass('artery', 2, 'rgba(255,120,140,.38)', 0, C.artery);
  g.shadowBlur = 0;

  // junctions
  for (const nd of nodes.slice(1)) {
    g.fillStyle = '#4a0c1d'; g.strokeStyle = 'rgba(255,120,140,.6)'; g.lineWidth = 2;
    g.beginPath(); g.arc(nd.x, nd.y, 6.5, 0, Math.PI * 2); g.fill(); g.stroke();
  }

  // hospital at the heart's tip: where the helpline ambulance starts
  const hp = nodes[hospital];
  if (hp) {
    g.fillStyle = C.plasma; g.beginPath(); g.roundRect(hp.x - 11, hp.y + 12, 22, 22, 5); g.fill();
    g.fillStyle = C.artery; g.fillRect(hp.x - 2.5, hp.y + 16, 5, 14); g.fillRect(hp.x - 7, hp.y + 20.5, 14, 5);
    g.font = '600 11px "Bricolage Grotesque", sans-serif'; g.textAlign = 'center';
    g.fillStyle = 'rgba(246,215,198,.6)'; g.fillText('Hospital', hp.x, hp.y + 48);
  }

  // vessel names on the main branches
  g.font = '600 10.5px "Bricolage Grotesque", sans-serif';
  g.fillStyle = 'rgba(246,215,198,.42)';
  for (const e of edges) {
    if (!e.name || SCALE < 380) continue;
    const A = nodes[e.a], B = nodes[e.b];
    let ang = Math.atan2(B.y - A.y, B.x - A.x);
    if (ang > Math.PI / 2 || ang < -Math.PI / 2) ang += Math.PI;
    g.save(); g.translate(A.x + (B.x - A.x) * 0.62, A.y + (B.y - A.y) * 0.62); g.rotate(ang);
    g.textAlign = 'center'; g.fillText(e.name, 0, -11); g.restore();
  }
}

/* ---------------- Simulation state ---------------- */
let state = 'attract'; // attract | playing | ended
let paused = false;
let time = 0;
let particles = [];
let trucks = [];
let amb = null;
let strikes = [];
let floats = [];
let queue = [];
let cards = [];
let clotId = 0, cardId = 0;
let shake = 0;
let beat = { phase: 0, since: 9, pulse: 0 };
let cong = 0;
let wordsOn = new Set();

const sim = {
  ldlRate: 0.6, passive: 1, ldlAcc: 0, stick: 0.32, cardEvery: 999, cardTimer: 0, cardDur: 4.2,
  statin: 0, exercise: 0, diet: 0, cosmo: 0, pendingRef: null, pendingCall: null, strikeT: 99,
  silentChance: 0, scan: 0, scanCd: 0, readout: 0, polyT: 999, workout: null, workoutCd: 0,
};
const run = {
  mission: null, mIndex: 0, plan: PLANS[0], timeLeft: 0, cleared: 0, cancelled: 0, missed: 0,
  coins: 0, congSum: 0, congN: 0, peak: 0, stentUsed: false, referralUsed: false, profile: null, alarmT: 0,
  callsLeft: 0, calls: 0, cuisines: new Set(), dishes: 0, cosmoDone: false, strikes: 0,
  scans: 0, workouts: 0, polyCleared: 0,
};

function slowAt(e, t) {
  let m = 1;
  for (const c of e.clots) {
    const d = Math.abs(c.t - t) * e.len;
    if (d < 28) m = Math.min(m, 1 - Math.min(c.size, 1) * 0.94 * (1 - d / 28));
  }
  return Math.max(0.05, m);
}
function clotPos(e, c) {
  const A = nodes[e.a], B = nodes[e.b];
  return { x: A.x + (B.x - A.x) * c.t, y: A.y + (B.y - A.y) * c.t };
}
function deposit(e, t, amount = 0.2, opts = {}) {
  if (e.type !== 'artery') return null; // plaque builds in arteries, not veins
  t = clamp(t, 0.15, 0.85);
  const c = e.clots.find((c) => Math.abs(c.t - t) * e.len < 26);
  if (c) { c.size = Math.min(1.25, c.size + amount); return c; }
  const silent = opts.silent !== undefined ? opts.silent : state === 'playing' && Math.random() < sim.silentChance;
  const n = { t, size: amount, id: ++clotId, targeted: false, silent, revealed: false, ploidy: opts.ploidy || 0, polyT: 0 };
  e.clots.push(n);
  return n;
}
const hidden = (c) => c.silent && !c.revealed;
function totalPlaque() { let s = 0; for (const e of edges) for (const c of e.clots) s += c.size; return s; }
const CAPACITY = 9;
const allClots = () => edges.flatMap((e) => e.clots.map((c) => ({ e, c })));

function spawnParticle(type, atNode = null) {
  let e, t, dir;
  if (atNode !== null) {
    const l = pick(nodes[atNode].adj); e = l.e;
    if (e.a === atNode) { t = 0; dir = 1; } else { t = 1; dir = -1; }
  } else { e = pick(type === 'ldl' ? arteries() : edges); t = Math.random(); dir = Math.random() < 0.5 ? 1 : -1; }
  particles.push({ type, e, t, dir, lane: rand(-3.2, 3.2), speed: type === 'rbc' ? rand(70, 115) : rand(55, 85) });
}
function populate() {
  particles = [];
  const n = clamp(Math.round(edges.length * 6.5), 160, 520);
  for (let i = 0; i < n; i++) spawnParticle('rbc');
}

function makeTrucks(n) {
  trucks = [];
  for (let i = 0; i < n; i++) trucks.push({ state: 'idle', x: nodes[0].x, y: nodes[0].y, path: null, i: 0, clot: null, edge: null, timer: 0, ang: (i / n) * Math.PI * 2, trail: [] });
}
function moveAlong(o, speed, dt) {
  let move = speed * dt;
  while (move > 0 && o.i < o.path.length) {
    const tg = o.path[o.i]; const dx = tg.x - o.x, dy = tg.y - o.y; const d = Math.hypot(dx, dy);
    if (d <= move) { o.x = tg.x; o.y = tg.y; move -= d; o.i++; }
    else { o.x += (dx / d) * move; o.y += (dy / d) * move; move = 0; }
  }
  o.trail.push({ x: o.x, y: o.y }); if (o.trail.length > 10) o.trail.shift();
  return o.i >= o.path.length;
}

function dispatch(truck, e, clot) {
  const r = routeTo(fromPump, e, clot);
  truck.path = [{ x: truck.x, y: truck.y }, ...r.pts, clotPos(e, clot)];
  truck.i = 1; truck.state = 'out'; truck.clot = clot; truck.edge = e;
  clot.targeted = true;
  sfx.dispatch();
}
function requestClear(e, clot) {
  if (clot.targeted) return;
  const t = trucks.find((t) => t.state === 'idle');
  if (t) dispatch(t, e, clot);
  else { clot.targeted = true; queue.push({ e, clot }); const p = clotPos(e, clot); floatText(p.x, p.y - 18, 'Queued', C.hdl); sfx.click(); }
}
function nextFromQueue(truck) {
  while (queue.length) {
    const q = queue.shift();
    if (q.e.clots.includes(q.clot)) { dispatch(truck, q.e, q.clot); return; }
  }
}
function removeClot(e, c) { e.clots = e.clots.filter((x) => x !== c); }
function creditClear(x, y, label, coins) {
  if (state !== 'playing') return;
  run.cleared++; run.coins += coins;
  floatText(x, y - 16, label, C.hdl);
}

function clearedCredit(c, x, y) {
  if (c.ploidy) { if (state === 'playing') run.polyCleared++; creditClear(x, y, `${c.ploidy}n polyploid cleared +6`, 6); }
  else creditClear(x, y, 'Cleared +3', 3);
}

/* ---------------- Magnetoresistance scanner ---------------- */
function scan() {
  if (state !== 'playing' || paused || sim.scanCd > 0) return;
  sim.scanCd = SCAN_COOLDOWN; sim.scan = 0.001;
  run.scans++;
  useWord('Magnetoresistance');
  sfx.scan();
  if (run.scans === 1) toast('MR scan: halving an artery’s width raises its flow resistance about 16×', 'word');
}
function tickScan(dt) {
  sim.scanCd = Math.max(0, sim.scanCd - dt);
  sim.readout = Math.max(0, sim.readout - dt);
  if (sim.scan <= 0) return;
  sim.scan += dt / 1.1;
  const R = sim.scan * SCALE * 0.8;
  for (const { e, c } of allClots()) {
    if (!hidden(c)) continue;
    const p = clotPos(e, c);
    if (Math.hypot(p.x - nodes[0].x, p.y - nodes[0].y) < R) { c.revealed = true; floatText(p.x, p.y - 16, 'Detected', '#c9b8ff', 13); }
  }
  if (sim.scan >= 1) { sim.scan = 0; sim.readout = 4; }
}
function resistanceOf(e) {
  let s = 0; for (const c of e.clots) s += c.size;
  const r = 1 - Math.min(0.8, s * 0.45); // fraction of original radius left
  return 1 / r ** 4; // Poiseuille: resistance scales with 1/r^4
}

/* ---------------- Polyploid plaque ---------------- */
function spawnPoly(e = null, t = 0.5) {
  const pool = arteries().filter((x) => x.len > 50);
  e = e || pick(pool.length ? pool : arteries());
  const c = deposit(e, t, 0.3, { silent: false, ploidy: 2 });
  if (!c) return;
  if (!c.ploidy) { c.ploidy = 2; c.polyT = 0; }
  const p = clotPos(e, c); floatText(p.x, p.y - 22, '2n', '#c9b8ff', 15);
  if (!wordsOn.has('Polyploidy')) {
    useWord('Polyploidy');
    toast('Polyploid plaque: it doubles its chromosome sets. Clear it before 8n', 'word');
  }
}
function tickPoly(dt) {
  if (state !== 'playing') return;
  const step = run.mission.polyStep;
  const splits = [];
  for (const { e, c } of allClots()) {
    if (!c.ploidy || c.split) continue;
    c.polyT += dt;
    if (c.polyT < step) continue;
    c.polyT = 0;
    c.ploidy *= 2;
    c.size = Math.min(1.25, c.size + 0.22);
    const p = clotPos(e, c); floatText(p.x, p.y - 22, `${c.ploidy}n`, c.ploidy >= 8 ? '#ff8a98' : '#c9b8ff', 16);
    sfx.poly();
    if (c.ploidy >= 8) { c.split = true; splits.push({ e, c }); }
  }
  for (const { e, c } of splits) {
    const opts = nodes[pick([e.a, e.b])].adj.map((l) => l.e).filter((x) => x.type === 'artery' && x !== e);
    if (opts.length) spawnPoly(pick(opts), rand(0.3, 0.7));
    else spawnPoly(e, c.t > 0.5 ? 0.25 : 0.75);
    const p = clotPos(e, c); floatText(p.x, p.y + 26, 'Split!', '#ff8a98', 16);
    shake = 0.25;
  }
}

/* ---------------- Workouts: cardio and exercise ---------------- */
function openWorkouts() {
  if (state !== 'playing' || paused || sim.workoutCd > 0) return;
  const m = $('#workout-menu');
  m.hidden = !m.hidden;
  if (!m.hidden) m.querySelector('button').focus();
}
function doWorkout(id) {
  const w = WORKOUTS.find((x) => x.id === id);
  $('#workout-menu').hidden = true;
  if (!w || state !== 'playing' || sim.workoutCd > 0) return;
  sim.workout = { id, left: w.dur };
  sim.workoutCd = WORKOUT_COOLDOWN;
  run.workouts++;
  toast(`${w.name}: ${w.desc.toLowerCase()}`, 'good');
  sfx.win();
}
const wk = (id) => sim.workout && sim.workout.id === id;

function floatText(x, y, text, color, size = 15) { floats.push({ x, y, text, color, life: 1.3, size }); }

/* ---------------- Insurance helpline: ambulance ---------------- */
function sendAmbulance() {
  const targets = allClots().filter((x) => !x.c.targeted).sort((a, b) => b.c.size - a.c.size).slice(0, 3);
  if (!targets.length) return false;
  targets.forEach((x) => { x.c.targeted = true; });
  const h = nodes[hospital];
  amb = { x: h.x, y: h.y, targets, cur: hospital, path: null, i: 0, state: 'out', timer: 0, trail: [], tg: null };
  ambNext();
  return true;
}
function ambNext() {
  const sp = dijkstra(amb.cur);
  const tg = amb.targets.shift();
  if (!tg) {
    amb.path = [{ x: amb.x, y: amb.y }, ...pathTo(sp, hospital).map((i) => ({ x: nodes[i].x, y: nodes[i].y }))];
    amb.i = 1; amb.state = 'home'; return;
  }
  const r = routeTo(sp, tg.e, tg.c);
  amb.path = [{ x: amb.x, y: amb.y }, ...r.pts, clotPos(tg.e, tg.c)];
  amb.i = 1; amb.state = 'out'; amb.tg = tg; amb.cur = r.end;
}
function tickAmbulance(dt) {
  if (!amb) return;
  if (amb.state === 'clearing') {
    amb.timer -= dt;
    amb.tg.c.size = Math.max(0.05, amb.tg.c.size - dt * 4);
    if (amb.timer <= 0) {
      if (amb.tg.e.clots.includes(amb.tg.c)) { removeClot(amb.tg.e, amb.tg.c); if (amb.tg.c.ploidy && state === 'playing') run.polyCleared++; creditClear(amb.x, amb.y, 'Helpline cleared', 0); sfx.clear(); }
      ambNext();
    }
    return;
  }
  if (moveAlong(amb, 380, dt)) {
    if (amb.state === 'home') { amb = null; return; }
    if (amb.tg.e.clots.includes(amb.tg.c)) { amb.state = 'clearing'; amb.timer = 0.3; } else ambNext();
  }
}
function callHelpline() {
  if (state !== 'playing' || paused || sim.pendingCall || amb) return;
  const free = run.callsLeft > 0;
  if (!free && save.coins + run.coins < CALL_PRICE) { toast('Not enough coins for a helpline call', 'bad'); return; }
  if (!allClots().some((x) => !x.c.targeted)) { toast('No jams to clear right now'); return; }
  if (free) run.callsLeft--; else run.coins -= CALL_PRICE;
  run.calls++;
  useWord('Insurance');
  sim.pendingCall = { step: 0, t: 0, free };
  toast(pick(HELPLINE_TIPS), 'word');
  sfx.click();
  updateHelplineBtn();
}
function tickCall(dt) {
  const c = sim.pendingCall; if (!c) return;
  c.t += dt;
  if (c.t > 1.1) { sim.pendingCall = null; if (sendAmbulance()) { sfx.siren(); } }
}
function updateHelplineBtn() {
  const b = $('#btn-helpline');
  b.textContent = run.callsLeft > 0 ? `Insurance helpline (${run.callsLeft} free)` : `Insurance helpline (${CALL_PRICE} coins)`;
  b.insertAdjacentHTML('beforeend', '<kbd>H</kbd>');
}

/* ---------------- Villain: Hypercholesterolemia ---------------- */
let tauntTimer = 0;
function taunt(text) {
  const el = $('#taunt');
  el.textContent = `“${text}”`;
  el.classList.remove('show'); void el.offsetWidth; el.classList.add('show');
  tauntTimer = 4.5;
}
function villainStrike() {
  const pool = arteries().filter((e) => e.len > 60);
  const e = pick(pool.length ? pool : arteries());
  strikes.push({ e, timer: 2.2 });
  run.strikes++;
  taunt(pick(TAUNTS));
  sfx.alarm();
}
function tickStrikes(dt) {
  for (const s of strikes) {
    s.timer -= dt;
    if (s.timer <= 0) {
      [0.3, 0.7].forEach((t) => deposit(s.e, t, 0.3));
      if (Math.random() < 0.4) spawnPoly(s.e, 0.5); else deposit(s.e, 0.5, 0.3);
      const p = clotPos(s.e, { t: 0.5 });
      floatText(p.x, p.y - 26, 'Plaque attack', C.plaque, 17);
      shake = 0.4; sfx.surge();
    }
  }
  strikes = strikes.filter((s) => s.timer > 0);
}

/* ---------------- Words & toasts ---------------- */
function renderWords() {
  $('#word-chips').innerHTML = WORDS.map((w) => `<span class="chip${wordsOn.has(w) ? ' on' : ''}" data-w="${w}">${w}</span>`).join('');
}
function useWord(w) {
  if (wordsOn.has(w)) return;
  wordsOn.add(w); renderWords();
  const chip = $(`.chip[data-w="${w}"]`); if (chip) chip.classList.add('pop');
  sfx.word();
}
function toast(text, kind = '') {
  const el = document.createElement('div');
  el.className = 't ' + kind; el.textContent = text;
  $('#toast').appendChild(el);
  setTimeout(() => el.remove(), 2600);
}

/* ---------------- Audio ---------------- */
let actx = null, muted = false;
function audioOn() {
  if (!actx) { try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (_) { return; } }
  if (actx.state === 'suspended') actx.resume();
}
function tone(freq, dur, type = 'sine', vol = 0.15, slide = 0, delay = 0) {
  if (muted || !actx) return;
  const t = actx.currentTime + delay;
  const o = actx.createOscillator(), g = actx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, freq + slide), t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(actx.destination); o.start(t); o.stop(t + dur + 0.03);
}
const sfx = {
  lub() { tone(70, 0.15, 'sine', 0.4, -25); tone(58, 0.13, 'sine', 0.28, -18, 0.16); },
  click() { tone(660, 0.05, 'triangle', 0.06); },
  dispatch() { tone(440, 0.09, 'triangle', 0.07, 220); },
  clear() { tone(520, 0.14, 'triangle', 0.09, 420); },
  cancel() { tone(900, 0.07, 'square', 0.04, -500); },
  accept() { tone(660, 0.1, 'sine', 0.08, 300); tone(990, 0.12, 'sine', 0.06, 0, 0.08); },
  surge() { tone(160, 0.4, 'sawtooth', 0.07, -90); },
  alarm() { tone(980, 0.09, 'square', 0.035); },
  siren() { for (let i = 0; i < 4; i++) tone(i % 2 ? 700 : 950, 0.18, 'triangle', 0.05, 0, i * 0.2); },
  word() { tone(1180, 0.1, 'sine', 0.06, 500); },
  win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.2, 'triangle', 0.1, 0, i * 0.11)); },
  fail() { [392, 311, 233].forEach((f, i) => tone(f, 0.35, 'sawtooth', 0.05, 0, i * 0.17)); },
  scan() { tone(220, 0.9, 'sine', 0.06, 660); tone(330, 0.9, 'triangle', 0.03, 990, 0.05); },
  poly() { tone(500, 0.08, 'square', 0.03, 250); tone(750, 0.08, 'square', 0.03, 375, 0.09); },
  stent() { [300, 600, 900].forEach((f, i) => tone(f, 0.16, 'sine', 0.1, 0, i * 0.08)); },
};
function setMuted(m) {
  muted = m;
  $$('.btn-mute').forEach((b) => { b.textContent = m ? 'Sound off' : 'Sound on'; b.setAttribute('aria-pressed', String(!m)); });
}

/* ---------------- Screens ---------------- */
const SCREENS = ['title', 'setup', 'board', 'result', 'report'];
function go(name) {
  SCREENS.forEach((s) => { $('#s-' + s).hidden = s !== name; });
  if (name === 'setup') renderSetup();
  if (name === 'board') renderBoard();
  if (name === 'report') renderReport();
  if (name !== 'result' && state === 'ended') toAttract();
  const first = $('#s-' + name + ' .btn-primary, #s-' + name + ' button');
  if (first) first.focus({ preventScroll: true });
}
function openModal(id) { $('#' + id).hidden = false; const b = $('#' + id + ' button'); if (b) b.focus(); }
function closeModal(id) { $('#' + id).hidden = true; }

/* Setup */
let draft = null;
function renderSetup() {
  if (!draft) draft = save.profile ? { ...save.profile } : { ...PRESETS[1] };
  $('#presets').innerHTML = PRESETS.map((p) => `
    <button type="button" class="preset" data-id="${p.id}" aria-pressed="${draft.id === p.id}">
      <span class="who">${p.who}</span>
      <span class="muted small">${p.bio}</span>
      <span class="nums">Total ${p.total}, LDL ${p.ldl}, HDL ${p.hdl}</span>
      <span class="diff ${p.diff}">${p.label}</span>
    </button>`).join('');
  const f = $('#custom');
  f.total.value = draft.total; f.ldl.value = draft.ldl; f.hdl.value = draft.hdl;
  renderDiagnosis();
}
function readCustom() {
  const f = $('#custom');
  const v = (n, lo, hi) => clamp(Math.round(Number(f[n].value) || 0), lo, hi);
  return { id: 'custom', who: 'You', total: v('total', 80, 500), ldl: v('ldl', 30, 400), hdl: v('hdl', 15, 120) };
}
function renderDiagnosis() {
  const d = classify(draft), cp = cityParams(draft);
  const name = draft.id === 'custom' ? 'Your numbers' : draft.who.split(',')[0] + '’s numbers';
  $('#diagnosis').innerHTML = `
    <div class="dx"><b>${name}</b>
      <span>LDL <span class="pill ${d.ldl[1]}">${d.ldl[0]}</span></span>
      <span>Total <span class="pill ${d.total[1]}">${d.total[0]}</span></span>
      <span>HDL <span class="pill ${d.hdl[1]}">${d.hdl[0]}</span></span>
    </div>
    ${d.familial ? `<div class="fh"><b>LDL of ${draft.ldl} suggests possible familial hypercholesterolemia</b>, an inherited condition where the liver can’t clear LDL properly. Diet alone rarely fixes it; doctors usually prescribe medication.</div>`
      : d.hyper ? `<div class="fh"><b>This is hypercholesterolemia</b>: too much cholesterol in the blood, which slowly builds plaque in artery walls.</div>` : ''}
    <p class="citymath">In Artery City: <b>${cp.ldlRate.toFixed(1)} LDL cars per second</b>, <b>${cp.trucks} HDL tow truck${cp.trucks > 1 ? 's' : ''}</b>, and <b>${cp.seed} jam${cp.seed === 1 ? '' : 's'}</b> already on the roads when you arrive.</p>`;
}

/* Board */
let selMission = 0, selPlan = 'none';
function renderBoard() {
  const p = save.profile;
  const d = classify(p);
  $('#board-profile').textContent = `Driving through ${p.id === 'custom' ? 'your arteries' : p.who.split(',')[0] + '’s arteries'}: LDL ${p.ldl} (${d.ldl[0].toLowerCase()}), HDL ${p.hdl}.`;
  $('#board-coins').textContent = save.coins;
  $('#board-aware').textContent = `Awareness facts unlocked: ${save.facts.length} of ${MISSIONS.length}`;
  selMission = Math.min(selMission, save.unlocked - 1);
  $('#missions').innerHTML = MISSIONS.map((m, i) => {
    const locked = i >= save.unlocked, st = save.stars[i] || 0;
    const v = vesselCounts(i);
    return `<li><button type="button" class="mission" data-i="${i}" aria-pressed="${i === selMission}" ${locked ? 'aria-disabled="true"' : ''}>
      <span class="num">${i + 1}</span>
      <span class="mname">${m.name}</span>
      <span class="meta">${locked ? 'Locked' : (st ? '★'.repeat(st) + '☆'.repeat(3 - st) : `${m.reward} coins`)}</span>
      <span class="brief">${locked ? 'Complete the previous mission to unlock.' : m.brief}</span>
      <span class="vessels"><i class="vdot a"></i>${v.arteries} arteries <i class="vdot v"></i>${v.veins} veins</span>
    </button></li>`;
  }).join('');
  $('#plans').innerHTML = PLANS.map((pl) => {
    const poor = pl.price > save.coins;
    if (poor && selPlan === pl.id) selPlan = 'none';
    return `<label class="plan${poor ? ' poor' : ''}">
      <input type="radio" name="plan" value="${pl.id}" ${selPlan === pl.id ? 'checked' : ''} ${poor ? 'disabled' : ''}>
      <span class="pname">${pl.name}</span><span class="price">${pl.price ? pl.price + ' coins' : 'Free'}</span>
      <span class="cover">${pl.desc}</span></label>`;
  }).join('');
}

/* Report */
function scaleBar(value, max, bands, ticks) {
  const pct = clamp(value / max, 0, 1) * 100;
  let acc = 0;
  const spans = bands.map(([to, col]) => { const w = ((to - acc) / max) * 100; acc = to; return `<span style="width:${w}%;background:${col}"></span>`; }).join('');
  return `<div class="scale-wrap"><div class="scale">${spans}</div><i class="marker" style="left:${pct}%"></i></div>
    <div class="ticks">${ticks.map((t) => `<span>${t}</span>`).join('')}</div>`;
}
const SHARE_TEXT = 'I just played Artery City. High cholesterol usually has no symptoms, so the only way to know is a simple blood test. Get your lipid profile checked, and ask your family to do the same. ❤️';
function renderReport() {
  const p = save.profile; const d = classify(p); const cp = cityParams(p);
  const G = 'rgba(143,227,214,.55)', M = 'rgba(246,215,198,.3)', Y = 'rgba(245,197,66,.6)', R = 'rgba(232,35,63,.75)';
  const metric = (title, val, cls, bar, note) => `<div class="metric"><div class="metric-head"><h3>${title}</h3><span><span class="val">${val}</span> <span class="pill ${cls[1]}">${cls[0]}</span></span></div>${bar}<p class="muted small">${note}</p></div>`;
  const tips = [];
  if (d.ldl[1] !== 'good') tips.push('Swap saturated fats (butter, ghee, fatty red meat, fried food) for unsaturated ones like olive or mustard oil, nuts and oily fish.');
  tips.push('Eat more soluble fibre: oats, dal, beans, apples. It helps carry LDL out of the body.');
  if (d.hdl[1] !== 'good') tips.push('Regular aerobic exercise is one of the few things that raises HDL. Aim for about 150 minutes a week.');
  tips.push('Don’t smoke. Smoking damages artery walls and lowers HDL.');
  if (d.hyper) tips.push('Ask a doctor whether a statin or other medication makes sense for you. High LDL often needs more than lifestyle changes.');
  if (d.familial) tips.push('Because LDL is 190 or higher, ask about testing for familial hypercholesterolemia. If it’s confirmed, close relatives should get checked too.');
  tips.push('Most adults should get cholesterol checked every 4 to 6 years, and more often with risk factors.');
  const facts = MISSIONS.map((m, i) => save.facts.includes(i)
    ? `<li>${m.fact}</li>` : `<li class="locked">Complete mission ${i + 1}, ${m.name}, to unlock this fact.</li>`).join('');
  $('#report-body').innerHTML =
    metric('LDL, the “bad” cholesterol', p.ldl, d.ldl, scaleBar(p.ldl, 250, [[100, G], [130, M], [160, Y], [190, R], [250, '#b3112b']], ['0', '100', '130', '160', '190', '250+']),
      `LDL carries cholesterol into artery walls, where it builds plaque. In the game this is ${cp.ldlRate.toFixed(1)} fat cars per second.`) +
    metric('HDL, the “good” cholesterol', p.hdl, d.hdl, scaleBar(p.hdl, 100, [[40, R], [60, M], [100, G]], ['0', '40', '60', '100']),
      `HDL carries cholesterol back to the liver for removal. In the game that’s your ${cp.trucks} tow truck${cp.trucks > 1 ? 's' : ''}.`) +
    metric('Total cholesterol', p.total, d.total, scaleBar(p.total, 320, [[200, G], [240, Y], [320, R]], ['0', '200', '240', '320+']),
      'Everything combined. Above 240 counts as high.') +
    `<h3 class="sec">What helps</h3><ul class="tips">${tips.map((t) => `<li>${t}</li>`).join('')}</ul>
    <div class="kit">
      <h3>Heart awareness kit</h3>
      <p><b>Heart attack warning signs:</b> chest pain, pressure or tightness; pain spreading to the arm, jaw, neck or back; breathlessness; cold sweat; nausea or light-headedness.</p>
      <p class="sos">In India, call <b>112</b> for emergencies or <b>108</b> for an ambulance in most states. Elsewhere, call your local emergency number.</p>
      <h3 class="sec">Facts you unlocked</h3>
      <ul class="tips facts">${facts}</ul>
      <button type="button" class="btn btn-teal share-btn">Copy awareness message</button>
    </div>`;
}

async function share() {
  try { await navigator.clipboard.writeText(SHARE_TEXT); toast('Copied. Paste it anywhere to spread the word.', 'word'); }
  catch (_) { toast('Copy was blocked. The message is in the awareness kit.', 'bad'); }
}

/* ---------------- Mission lifecycle ---------------- */
function toAttract() {
  state = 'attract'; paused = false;
  $('#hud').hidden = true; $('#words').hidden = true;
  clearCards();
  if (level !== 2) buildGraph(2);
  for (const e of edges) e.clots = [];
  queue = []; strikes = []; amb = null;
  Object.assign(sim, { ldlRate: 0.75, passive: 1, stick: 0.32, cardEvery: 999, statin: 0, exercise: 0, diet: 0, cosmo: 0, pendingRef: null, pendingCall: null, strikeT: 99, silentChance: 0, scan: 0, scanCd: 0, readout: 0, polyT: 999, workout: null, workoutCd: 0 });
  $('#workout-menu').hidden = true;
  makeTrucks(3);
}

function startMission(i) {
  const m = MISSIONS[i]; const plan = PLANS.find((p) => p.id === selPlan) || PLANS[0];
  if (plan.price > save.coins) return;
  save.coins -= plan.price; persist();
  const p = save.profile; const cp = cityParams(p);
  buildGraph(i);
  Object.assign(run, {
    mission: m, mIndex: i, plan, timeLeft: m.time, cleared: 0, cancelled: 0, missed: 0, coins: 0,
    congSum: 0, congN: 0, peak: 0, stentUsed: false, referralUsed: false, profile: p, alarmT: 0,
    callsLeft: plan.calls, calls: 0, cuisines: new Set(), dishes: 0, cosmoDone: false, strikes: 0,
    scans: 0, workouts: 0, polyCleared: 0,
  });
  Object.assign(sim, {
    ldlRate: cp.ldlRate * m.ldl, passive: cp.passive, ldlAcc: 0, stick: 0.32,
    cardEvery: m.cardEvery, cardTimer: 2.5, statin: 0, exercise: 0, diet: 0, cosmo: 0,
    pendingRef: null, pendingCall: null, strikeT: m.strikeEvery * 0.6,
    silentChance: m.silent, scan: 0, scanCd: 0, readout: 0, polyT: m.polyEvery * 0.55, workout: null, workoutCd: 0,
  });
  $('#workout-menu').hidden = true;
  queue = []; floats = []; strikes = []; amb = null;
  for (let k = 0; k < cp.seed + m.seedExtra; k++) deposit(pick(arteries()), rand(0.2, 0.8), rand(0.3, 0.6), { silent: k % 3 === 2 });
  makeTrucks(cp.trucks);
  clearCards();
  SCREENS.forEach((s) => { $('#s-' + s).hidden = true; });
  $('#hud').hidden = false; $('#words').hidden = false;
  $('#hud-name').textContent = `Mission ${i + 1}: ${m.name}`;
  const ins = $('#hud-ins'); ins.textContent = plan.name; ins.className = plan.id;
  $('#btn-referral').disabled = false;
  updateHelplineBtn();
  $('#effects').innerHTML = '';
  $('#taunt').textContent = '';
  state = 'playing';
  if (W < 760) { layout(); for (const t of trucks) { t.x = nodes[0].x; t.y = nodes[0].y; } }
  useWord('Hypercholesterolemia');
  useWord('Mission');
  if (plan.id !== 'none') useWord('Insurance');
  if (!startMission.tutored) {
    startMission.tutored = true; paused = true; openModal('m-tutorial');
  } else beginMission();
}
function beginMission() {
  toast(run.mission.name, 'good');
  const v = vesselCounts(run.mIndex);
  if (run.mIndex > 0) setTimeout(() => toast(`The network grew: ${v.arteries} arteries, ${v.veins} veins`), 900);
  setTimeout(() => taunt('So you want to save this heart? Let’s see you try.'), 400);
}

function cardiacEvent() {
  if (run.plan.stent && !run.stentUsed) {
    run.stentUsed = true;
    const all = allClots().sort((a, b) => b.c.size - a.c.size);
    for (const { e, c } of all) {
      if (totalPlaque() / CAPACITY <= 0.5) break;
      removeClot(e, c);
      const pp = clotPos(e, c); floatText(pp.x, pp.y, '✚', C.hdl, 20);
    }
    shake = 0.6; sfx.stent(); useWord('Insurance');
    toast('Emergency stent fitted. Gold insurance covered it.', 'word');
    return;
  }
  endMission(false, 'cardiac');
}

function endMission(win, reason) {
  if (state !== 'playing') return;
  state = 'ended'; paused = false;
  clearCards();
  strikes = [];
  const m = run.mission;
  const avg = run.congN ? run.congSum / run.congN : 0;
  let stars = 0;
  let newFact = false;
  if (win) {
    if (m.type === 'clear') stars = run.timeLeft > m.time * 0.35 ? 3 : run.timeLeft > m.time * 0.15 ? 2 : 1;
    else stars = avg < 0.3 ? 3 : avg < 0.5 ? 2 : 1;
    save.stars[run.mIndex] = Math.max(save.stars[run.mIndex] || 0, stars);
    save.unlocked = Math.max(save.unlocked, Math.min(MISSIONS.length, run.mIndex + 2));
    if (!save.facts.includes(run.mIndex)) { save.facts.push(run.mIndex); newFact = true; }
  }
  const reward = win ? m.reward + stars * 15 : 0;
  const bill = reason === 'cardiac' ? HOSPITAL_BILL : 0;
  const covered = Math.round(bill * run.plan.cover);
  save.coins = Math.max(0, save.coins + run.coins + reward - (bill - covered));
  persist();
  if (bill && covered) useWord('Insurance');

  (win ? sfx.win : sfx.fail)();
  $('#res-title').textContent = win ? 'Mission complete' : reason === 'cardiac' ? 'Cardiac event' : 'Out of time';
  $('#res-sub').textContent = win ? `${m.name}: Hypercholesterolemia retreats, for now.`
    : reason === 'cardiac' ? 'Congestion hit 100% and the heart couldn’t keep up. Hypercholesterolemia wins this round.'
    : `You cleared ${run.cleared} of ${m.goal} jams. Send tow trucks to the biggest blobs first.`;
  $('#res-stars').innerHTML = win ? [0, 1, 2].map((k) => `<span class="${k < stars ? '' : 'off'}">★</span>`).join('') : '';
  $('#res-stars').hidden = !win;
  $('#res-stats').innerHTML = `
    <dt>Plaque jams cleared</dt><dd>${run.cleared}</dd>
    <dt>Cravings cancelled</dt><dd>${run.cancelled} of ${run.cancelled + run.missed}</dd>
    <dt>World dishes eaten</dt><dd>${run.dishes} from ${run.cuisines.size} cuisine${run.cuisines.size === 1 ? '' : 's'}</dd>
    <dt>Helpline calls</dt><dd>${run.calls}</dd>
    <dt>MR scans</dt><dd>${run.scans}</dd>
    <dt>Polyploid plaque cleared</dt><dd>${run.polyCleared}</dd>
    <dt>Workouts</dt><dd>${run.workouts}</dd>
    <dt>Average congestion</dt><dd>${Math.round(avg * 100)}%</dd>
    <dt>Peak congestion</dt><dd>${Math.round(run.peak * 100)}%</dd>`;
  $('#res-money').innerHTML = `
    <dt>Coins earned in play</dt><dd class="${run.coins < 0 ? 'neg' : 'pos'}">${run.coins < 0 ? '−' + -run.coins : '+' + run.coins}</dd>
    ${win ? `<dt>Mission reward</dt><dd class="pos">+${reward}</dd>` : ''}
    ${run.plan.price ? `<dt>${run.plan.name} insurance premium</dt><dd class="neg">−${run.plan.price}</dd>` : ''}
    ${bill ? `<dt>Hospital bill</dt><dd class="neg">−${bill}</dd><dt>Paid by insurance</dt><dd class="pos">+${covered}</dd>` : ''}
    <dt class="total">Coins now</dt><dd class="total">${save.coins}</dd>`;
  const aw = $('#res-aware');
  aw.hidden = false;
  $('#res-aware-h').textContent = win ? (newFact ? 'Awareness fact unlocked' : 'Awareness fact') : 'Remember';
  $('#res-fact').textContent = win ? m.fact : MISSIONS[0].fact;
  $('#btn-next').textContent = win && run.mIndex < MISSIONS.length - 1 ? 'Next mission' : 'Mission board';
  $('#btn-next').onclick = () => {
    if (win && run.mIndex < MISSIONS.length - 1) selMission = run.mIndex + 1;
    go('board');
  };
  setTimeout(() => {
    $('#hud').hidden = true;
    SCREENS.forEach((s) => { $('#s-' + s).hidden = s !== 'result'; });
    $('#btn-next').focus();
  }, reason === 'cardiac' ? 900 : 300);
}

/* ---------------- Cards: cravings (Cancel) and world dishes (Cosmopolitanism) ---------------- */
function spawnCard() {
  const dish = Math.random() < 0.34;
  const id = ++cardId;
  const el = document.createElement('div');
  let data;
  if (dish) {
    const fresh = DISHES.filter((d) => !run.cuisines.has(d[1]));
    data = pick(fresh.length && Math.random() < 0.7 ? fresh : DISHES);
    const [em, cuisine, title, benefit] = data;
    el.className = 'card dish';
    el.innerHTML = `<span class="em" aria-hidden="true">${em}</span><span class="ct">${title}</span><span class="ce">${cuisine}, ${benefit}</span>
      <button class="btn" type="button">Add to plate</button><i class="timer"></i>`;
  } else {
    data = pick(HABITS);
    const [em, title, effect] = data;
    el.className = 'card';
    el.innerHTML = `<span class="em" aria-hidden="true">${em}</span><span class="ct">${title}</span><span class="ce">${effect}</span>
      <button class="btn" type="button">Cancel</button><i class="timer"></i>`;
  }
  el.dataset.id = id;
  el.querySelector('button').addEventListener('click', () => (dish ? acceptDish(id) : cancelCard(id)));
  $('#cards').appendChild(el);
  cards.push({ id, el, kind: dish ? 'dish' : 'craving', data, left: sim.cardDur + (dish ? 0.6 : 0), dur: sim.cardDur + (dish ? 0.6 : 0) });
}
function removeCard(c, cls) {
  cards = cards.filter((x) => x !== c);
  c.el.classList.add(cls); setTimeout(() => c.el.remove(), 420);
}
function cancelCard(id, quiet = false) {
  const c = cards.find((c) => c.id === id); if (!c) return;
  removeCard(c, 'gone');
  if (quiet) return;
  run.cancelled++; run.coins += 2;
  sfx.cancel(); useWord('Cancel');
  const r = c.el.getBoundingClientRect();
  floatText(r.left + r.width / 2, r.top + r.height / 2, 'Cancelled +2', C.hdl);
}
function acceptDish(id) {
  const c = cards.find((c) => c.id === id); if (!c) return;
  removeCard(c, 'eaten');
  const cuisine = c.data[1];
  run.dishes++; run.coins += 2; run.cuisines.add(cuisine);
  // healthy food dissolves the two biggest jams by half
  allClots().filter((x) => !x.c.targeted).sort((a, b) => b.c.size - a.c.size).slice(0, 2).forEach(({ e, c: cl }) => {
    cl.size *= 0.5; const p = clotPos(e, cl); floatText(p.x, p.y - 14, '−50%', C.hdl, 13);
  });
  sfx.accept();
  const r = c.el.getBoundingClientRect();
  floatText(r.left + r.width / 2, r.top + r.height / 2, `${cuisine} +2`, C.hdl);
  if (!run.cosmoDone && run.cuisines.size >= COSMO_GOAL) {
    run.cosmoDone = true;
    sim.cosmo = 10;
    for (const { c: cl } of allClots()) cl.size *= 0.6;
    useWord('Cosmopolitanism');
    toast('Cosmopolitan diet: 3 cuisines! Roads widen for 10 seconds', 'word');
    shake = 0.2; sfx.win();
  }
}
function missCard(c) {
  if (c.kind === 'dish') { removeCard(c, 'gone'); return; }
  removeCard(c, 'missed');
  run.missed++;
  for (let k = 0; k < 8; k++) spawnParticle('ldl', 0);
  shake = 0.35; sfx.surge();
  floatText(nodes[0].x, nodes[0].y - 40, 'LDL surge', C.plaque, 18);
}
function clearCards() { cards.forEach((c) => c.el.remove()); cards = []; }

/* ---------------- Referral ---------------- */
function openReferral() {
  if (state !== 'playing' || run.referralUsed || paused) return;
  paused = true;
  $('#specialists').innerHTML = SPECIALISTS.map((s) => `
    <button class="spec" type="button" data-id="${s.id}"><span class="em" aria-hidden="true">${s.em}</span>
      <span class="sn">${s.name}</span><span class="sd">${s.desc}</span></button>`).join('');
  openModal('m-referral');
}
function chooseSpecialist(id) {
  const s = SPECIALISTS.find((x) => x.id === id);
  closeModal('m-referral'); paused = false;
  run.referralUsed = true; $('#btn-referral').disabled = true;
  useWord('Referral');
  sim.pendingRef = { s, step: 0, t: 0 };
  sfx.click();
}
function tickReferral(dt) {
  const r = sim.pendingRef; if (!r) return;
  r.t += dt;
  if (r.step === 0 && r.t > 0.9) { r.step = 1; r.t = 0; sfx.click(); }
  else if (r.step === 1 && r.t > 0.9) {
    sim.pendingRef = null;
    const s = r.s;
    if (s.id === 'cardio') sim.statin = s.dur;
    if (s.id === 'trainer') sim.exercise = s.dur;
    if (s.id === 'diet') { sim.diet = s.dur; cards.filter((c) => c.kind === 'craving').forEach((c) => cancelCard(c.id, true)); }
    toast(`${s.label} active`, 'word'); sfx.win();
  }
}

/* ---------------- Update ---------------- */
function update(dt) {
  time += dt;
  const playing = state === 'playing';

  // heartbeat: faster as congestion rises
  const bpm = 60 + cong * 95 + (sim.workout ? 22 : 0);
  beat.phase += (dt * bpm) / 60; beat.since += dt;
  if (beat.phase >= 1) { beat.phase -= 1; beat.since = 0; if (playing) sfx.lub(); }
  beat.pulse = Math.exp(-beat.since * 9) + (beat.since > 0.16 ? 0.6 * Math.exp(-(beat.since - 0.16) * 9) : 0);

  for (const k of ['statin', 'exercise', 'diet', 'cosmo']) sim[k] = Math.max(0, sim[k] - dt);
  tickReferral(dt);
  tickCall(dt);
  tickAmbulance(dt);
  tickStrikes(dt);
  tickScan(dt);
  tickPoly(dt);
  sim.workoutCd = Math.max(0, sim.workoutCd - dt);
  if (sim.workout) { sim.workout.left -= dt; if (sim.workout.left <= 0) sim.workout = null; }

  // LDL inflow
  sim.ldlAcc += dt * sim.ldlRate * (sim.statin > 0 ? 0.35 : 1) * (wk('swim') ? 0.6 : 1);
  while (sim.ldlAcc >= 1) { sim.ldlAcc -= 1; spawnParticle('ldl'); }

  // particles
  const flow = 0.72 + 0.55 * beat.pulse;
  for (const p of particles) {
    const m = slowAt(p.e, p.t);
    p.t += (p.dir * p.speed * m * flow * dt) / p.e.len;
    if (p.t > 1 || p.t < 0) {
      const node = p.t > 1 ? p.e.b : p.e.a;
      const opts = nodes[node].adj.filter((l) => l.e !== p.e);
      const l = opts.length ? pick(opts) : nodes[node].adj[0];
      p.e = l.e;
      if (l.e.a === node) { p.dir = 1; p.t = 0; } else { p.dir = -1; p.t = 1; }
    }
    if (p.type === 'ldl' && p.e.type === 'artery' && Math.random() < dt * sim.stick * (wk('cycle') ? 0.5 : wk('run') ? 0.75 : 1)) { deposit(p.e, p.t); p.dead = true; }
  }
  particles = particles.filter((p) => !p.dead);

  // passive HDL clearance
  const passive = dt * 0.005 * sim.passive * (sim.exercise > 0 ? 4 : 1) * (sim.cosmo > 0 ? 3 : 1) * (wk('run') ? 3 : sim.workout ? 1.5 : 1);
  for (const e of edges) {
    for (const c of e.clots) c.size = c.targeted ? Math.max(0.06, c.size - passive) : c.size - passive;
    e.clots = e.clots.filter((c) => c.targeted || c.size > 0.04);
  }

  // HDL tow trucks
  const tspeed = 300 * (sim.exercise > 0 ? 2 : 1) * (sim.cosmo > 0 ? 1.5 : 1) * (wk('cycle') ? 1.6 : 1);
  trucks.forEach((t, idx) => {
    if (t.state === 'idle') {
      t.ang += dt * 1.4;
      t.x = nodes[0].x + Math.cos(t.ang + idx) * 26; t.y = nodes[0].y + Math.sin(t.ang + idx) * 26;
      if (queue.length) nextFromQueue(t);
      else if (state === 'attract') {
        const all = allClots().filter((x) => !x.c.targeted && !hidden(x.c) && x.c.size > 0.45);
        if (all.length) { const b = all.sort((a, b) => b.c.size - a.c.size)[0]; dispatch(t, b.e, b.c); }
      }
      return;
    }
    if (t.state === 'clearing') {
      t.timer -= dt;
      if (t.clot) t.clot.size = Math.max(0.05, t.clot.size - dt * 3.5);
      if (t.timer <= 0) {
        if (t.edge.clots.includes(t.clot)) { removeClot(t.edge, t.clot); clearedCredit(t.clot, t.x, t.y); sfx.clear(); }
        t.clot = null; t.state = 'back'; t.path = t.path.slice().reverse(); t.i = 1;
      }
      return;
    }
    if (moveAlong(t, tspeed, dt)) {
      if (t.state === 'out') {
        if (t.edge.clots.includes(t.clot)) { t.state = 'clearing'; t.timer = 0.35; }
        else { t.state = 'back'; t.path = t.path.slice().reverse(); t.i = 1; }
      } else { t.state = 'idle'; t.trail = []; }
    }
  });

  cong = clamp(totalPlaque() / CAPACITY, 0, 1);

  if (playing) {
    const m = run.mission;
    run.timeLeft -= dt;
    run.congSum += cong; run.congN++;
    run.peak = Math.max(run.peak, cong);
    if (cong > 0.5) useWord('Congestion');

    // villain
    sim.strikeT -= dt;
    if (sim.strikeT <= 0) { villainStrike(); sim.strikeT = m.strikeEvery * rand(0.8, 1.2); }
    sim.polyT -= dt;
    if (sim.polyT <= 0) { spawnPoly(); sim.polyT = m.polyEvery * rand(0.8, 1.2); }
    tauntTimer -= dt;
    if (tauntTimer <= 0 && $('#taunt').classList.contains('show')) $('#taunt').classList.remove('show');

    // cards
    if (sim.diet <= 0) {
      sim.cardTimer -= dt;
      if (sim.cardTimer <= 0 && cards.length < 3) { spawnCard(); sim.cardTimer = sim.cardEvery * rand(0.75, 1.25); }
    }
    for (const c of cards.slice()) {
      c.left -= dt;
      c.el.querySelector('.timer').style.width = clamp(c.left / c.dur, 0, 1) * 100 + '%';
      c.el.classList.toggle('urgent', c.kind === 'craving' && c.left < 1.4);
      if (c.left <= 0) missCard(c);
    }

    if (cong > 0.8) { run.alarmT -= dt; if (run.alarmT <= 0) { sfx.alarm(); run.alarmT = 0.6; } }

    if (cong >= 1) cardiacEvent();
    else if (m.type === 'clear' && run.cleared >= m.goal) endMission(true);
    else if (run.timeLeft <= 0) {
      run.timeLeft = 0;
      if (m.type === 'survive') endMission(true);
      else if (m.type === 'both') endMission(run.cleared >= m.goal, 'time');
      else endMission(false, 'time');
    }
    if (state === 'playing') updateHud(bpm);
  }

  for (const f of floats) { f.life -= dt; f.y -= dt * 28; }
  floats = floats.filter((f) => f.life > 0);
  shake = Math.max(0, shake - dt);
}

function missionProgress() {
  const m = run.mission;
  const tp = 1 - run.timeLeft / m.time;
  if (m.type === 'survive') return tp;
  if (m.type === 'clear') return Math.min(1, run.cleared / m.goal);
  return (tp + Math.min(1, run.cleared / m.goal)) / 2;
}

function setBtn(b, text, key, disabled) {
  if (b.dataset.t === text) return;
  b.dataset.t = text; b.textContent = text; b.insertAdjacentHTML('beforeend', `<kbd>${key}</kbd>`);
  b.disabled = disabled;
}
function updateHud(bpm) {
  const m = run.mission;
  const s = Math.ceil(run.timeLeft);
  $('#hud-time').textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  $('#hud-goal').textContent = m.type === 'survive' ? `Survive the clock. Jams cleared: ${run.cleared}` : `Jams cleared: ${run.cleared} of ${m.goal}`;
  $('#hud-cong').textContent = Math.round(cong * 100) + '%';
  const bar = $('#hud-cong-bar'); bar.style.width = cong * 100 + '%';
  bar.className = cong > 0.75 ? 'high' : cong > 0.45 ? 'mid' : '';
  $('#hud-enemy-bar').style.width = (1 - missionProgress()) * 100 + '%';
  const b = $('#hud-bpm'); b.textContent = Math.round(bpm); b.classList.toggle('racing', bpm > 120);
  $('#hud-coins').textContent = Math.max(0, save.coins + run.coins);
  $('#alarm').style.opacity = clamp((cong - 0.65) / 0.35, 0, 1) * (0.6 + 0.4 * beat.pulse);

  const fx = [];
  if (sim.pendingRef) fx.push(`<span class="effect pending">${sim.pendingRef.s.name}: ${sim.pendingRef.step === 0 ? 'referral sent' : `accepted by ${sim.pendingRef.s.doc}`}</span>`);
  if (sim.pendingCall) fx.push('<span class="effect pending">Calling insurance helpline</span>');
  if (amb) fx.push('<span class="effect amb">Helpline ambulance on the way</span>');
  if (sim.statin > 0) fx.push(`<span class="effect">Statin ${Math.ceil(sim.statin)}s</span>`);
  if (sim.exercise > 0) fx.push(`<span class="effect">Exercise plan ${Math.ceil(sim.exercise)}s</span>`);
  if (sim.diet > 0) fx.push(`<span class="effect">Meal plan ${Math.ceil(sim.diet)}s</span>`);
  if (sim.cosmo > 0) fx.push(`<span class="effect cosmo">Cosmopolitan diet ${Math.ceil(sim.cosmo)}s</span>`);
  else if (!run.cosmoDone) fx.push(`<span class="effect pending">World kitchen: ${run.cuisines.size} of ${COSMO_GOAL} cuisines</span>`);
  if (run.plan.stent) fx.push(`<span class="effect">${run.stentUsed ? 'Stent used' : 'Stent ready'}</span>`);
  if (strikes.length) fx.push('<span class="effect danger">Plaque attack incoming</span>');
  if (sim.workout) { const w = WORKOUTS.find((x) => x.id === sim.workout.id); fx.push(`<span class="effect work">${w.em} ${w.name} ${Math.ceil(sim.workout.left)}s</span>`); }
  const hiddenN = allClots().filter((x) => hidden(x.c)).length;
  if (hiddenN) fx.push(`<span class="effect silent">${hiddenN} silent plaque undetected</span>`);
  setBtn($('#btn-scan'), sim.scanCd > 0 ? `MR scan ${Math.ceil(sim.scanCd)}s` : 'MR scan', 'M', sim.scanCd > 0);
  setBtn($('#btn-workout'), sim.workoutCd > 0 ? `Workout ${Math.ceil(sim.workoutCd)}s` : 'Workout', 'E', sim.workoutCd > 0);
  const html = fx.join('');
  const el = $('#effects'); if (el.innerHTML !== html) el.innerHTML = html;
}

/* ---------------- Render ---------------- */
function drawHeart(x, y, s) {
  ctx.beginPath();
  ctx.moveTo(x, y + s * 0.9);
  ctx.bezierCurveTo(x - s * 1.7, y - s * 0.1, x - s * 0.65, y - s * 1.35, x, y - s * 0.38);
  ctx.bezierCurveTo(x + s * 0.65, y - s * 1.35, x + s * 1.7, y - s * 0.1, x, y + s * 0.9);
  ctx.closePath();
}

function render() {
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  if (shake > 0 && !reduceMotion) ctx.translate(rand(-1, 1) * shake * 14, rand(-1, 1) * shake * 14);
  // the whole heart-city beats
  if (!reduceMotion) { const sc = 1 + 0.012 * beat.pulse; ctx.translate(CX, CY); ctx.scale(sc, sc); ctx.translate(-CX, -CY); }
  ctx.drawImage(bgLayer, 0, 0, W, H);

  // villain strike warnings
  for (const s of strikes) {
    const p = clotPos(s.e, { t: 0.5 });
    const k = 1 - s.timer / 2.2;
    ctx.strokeStyle = `rgba(245,197,66,${0.5 + 0.5 * Math.sin(time * 18)})`;
    ctx.lineWidth = 3; ctx.setLineDash([6, 5]);
    ctx.beginPath(); ctx.arc(p.x, p.y, 44 - k * 26, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = C.plaque; ctx.font = '800 20px "Bricolage Grotesque", sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('!', p.x, p.y + 7);
  }

  // plaque
  // magnetoresistance scan sweep
  if (sim.scan > 0) {
    const R = sim.scan * SCALE * 0.8, h0 = nodes[0];
    for (let k = 0; k < 3; k++) {
      ctx.strokeStyle = `rgba(201,184,255,${(0.55 - k * 0.15) * (1 - sim.scan * 0.5)})`;
      ctx.lineWidth = 3 - k;
      ctx.beginPath(); ctx.arc(h0.x, h0.y, Math.max(1, R - k * 16), 0, Math.PI * 2); ctx.stroke();
    }
  }
  for (const e of edges) {
    for (const c of e.clots) {
      const p = clotPos(e, c); const s = Math.min(c.size, 1.25);
      const r = 5 + s * 13;
      if (hidden(c)) {
        ctx.fillStyle = 'rgba(245,197,66,.1)';
        ctx.beginPath(); ctx.arc(p.x, p.y, r * 0.9, 0, Math.PI * 2); ctx.fill();
        continue;
      }
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r * 1.8);
      g.addColorStop(0, 'rgba(245,197,66,.95)'); g.addColorStop(0.5, 'rgba(245,197,66,.55)'); g.addColorStop(1, 'rgba(245,197,66,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, r * 1.8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffe18a'; ctx.beginPath(); ctx.arc(p.x, p.y, r * 0.5, 0, Math.PI * 2); ctx.fill();
      if (c.targeted) {
        ctx.strokeStyle = C.hdl; ctx.lineWidth = 2; ctx.setLineDash([4, 4]); ctx.lineDashOffset = -time * 20;
        ctx.beginPath(); ctx.arc(p.x, p.y, r + 8, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
      } else if (s > 0.8 && state === 'playing') {
        ctx.strokeStyle = `rgba(232,35,63,${0.4 + 0.5 * beat.pulse})`; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(p.x, p.y, r + 6, 0, Math.PI * 2); ctx.stroke();
      }
      if (c.ploidy) {
        const col = c.ploidy >= 8 ? '#ff8a98' : c.ploidy >= 4 ? C.plaque : '#c9b8ff';
        ctx.strokeStyle = col; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(p.x, p.y, r + 4 + 2 * Math.sin(time * 6), 0, Math.PI * 2); ctx.stroke();
        const label = `${c.ploidy}n`;
        ctx.font = '800 11px "Bricolage Grotesque", sans-serif'; ctx.textAlign = 'center';
        const bw = ctx.measureText(label).width + 10;
        ctx.fillStyle = '#1d060e'; ctx.beginPath(); ctx.roundRect(p.x - bw / 2, p.y - r - 22, bw, 15, 7); ctx.fill();
        ctx.strokeStyle = col; ctx.stroke();
        ctx.fillStyle = col; ctx.fillText(label, p.x, p.y - r - 11);
        if (!c.split) { // progress to next doubling
          ctx.strokeStyle = col; ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.arc(p.x, p.y, r + 9, -Math.PI / 2, -Math.PI / 2 + (c.polyT / run.mission.polyStep) * Math.PI * 2); ctx.stroke();
        }
      }
    }
  }
  // resistance readout after a scan
  if (sim.readout > 0 || sim.scan > 0) {
    const list = edges.filter((e) => e.type === 'artery' && e.clots.length).map((e) => ({ e, R: resistanceOf(e) })).sort((a, b) => b.R - a.R).slice(0, 8);
    ctx.font = '700 11px "Bricolage Grotesque", sans-serif'; ctx.textAlign = 'center';
    ctx.globalAlpha = Math.min(1, sim.readout > 0 ? sim.readout : 1);
    for (const { e, R } of list) {
      const A = nodes[e.a], B = nodes[e.b], x = (A.x + B.x) / 2, y = (A.y + B.y) / 2;
      const txt = `R ×${R < 10 ? R.toFixed(1) : Math.round(R)}`;
      const bw = ctx.measureText(txt).width + 10;
      ctx.fillStyle = 'rgba(29,6,14,.85)'; ctx.beginPath(); ctx.roundRect(x - bw / 2, y + 10, bw, 16, 4); ctx.fill();
      ctx.fillStyle = R > 6 ? '#ff8a98' : R > 2.5 ? C.plaque : '#c9b8ff';
      ctx.fillText(txt, x, y + 22);
    }
    ctx.globalAlpha = 1;
  }

  // blood traffic: red in arteries, blue in veins
  ctx.globalCompositeOperation = 'lighter';
  for (const p of particles) {
    const A = nodes[p.e.a], B = nodes[p.e.b];
    const dx = B.x - A.x, dy = B.y - A.y, L = p.e.len || 1;
    const x = A.x + dx * p.t - (dy / L) * p.lane, y = A.y + dy * p.t + (dx / L) * p.lane;
    if (p.type === 'rbc') {
      ctx.fillStyle = p.e.type === 'vein' ? 'rgba(130,145,255,.85)' : 'rgba(255,80,105,.85)';
      ctx.beginPath(); ctx.arc(x, y, 2.1, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(245,197,66,.35)'; ctx.beginPath(); ctx.arc(x, y, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = C.plaque; ctx.beginPath(); ctx.arc(x, y, 3.2, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.globalCompositeOperation = 'source-over';

  // the pump
  const h = nodes[0];
  const hs = 20 * (1 + 0.18 * beat.pulse);
  ctx.save();
  ctx.shadowColor = C.artery; ctx.shadowBlur = 26 + 30 * beat.pulse;
  const hg = ctx.createLinearGradient(h.x, h.y - hs, h.x, h.y + hs);
  hg.addColorStop(0, '#ff5a6e'); hg.addColorStop(1, '#b3112b');
  ctx.fillStyle = hg; drawHeart(h.x, h.y + 2, hs); ctx.fill();
  ctx.restore();

  // HDL tow trucks
  for (const t of trucks) {
    for (let k = 0; k < t.trail.length; k++) {
      const q = t.trail[k]; ctx.fillStyle = `rgba(143,227,214,${(k / t.trail.length) * 0.35})`;
      ctx.beginPath(); ctx.arc(q.x, q.y, 3, 0, Math.PI * 2); ctx.fill();
    }
    ctx.shadowColor = C.hdl; ctx.shadowBlur = 14;
    ctx.fillStyle = C.hdl; ctx.beginPath(); ctx.arc(t.x, t.y, t.state === 'idle' ? 4.5 : 6.5, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;
    if (t.state === 'clearing') {
      ctx.strokeStyle = C.hdl; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(t.x, t.y, 14 + (0.35 - t.timer) * 40, 0, Math.PI * 2); ctx.stroke();
    }
  }

  // helpline ambulance with siren
  if (amb) {
    const siren = Math.floor(time * 7) % 2 ? '#ff3b5c' : '#5c7cff';
    for (let k = 0; k < amb.trail.length; k++) {
      const q = amb.trail[k]; ctx.fillStyle = `rgba(255,255,255,${(k / amb.trail.length) * 0.3})`;
      ctx.beginPath(); ctx.arc(q.x, q.y, 3.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.shadowColor = siren; ctx.shadowBlur = 24;
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.roundRect(amb.x - 9, amb.y - 7, 18, 14, 4); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = C.artery; ctx.fillRect(amb.x - 1.5, amb.y - 5, 3, 10); ctx.fillRect(amb.x - 5, amb.y - 1.5, 10, 3);
    ctx.fillStyle = siren; ctx.beginPath(); ctx.arc(amb.x, amb.y - 10, 3, 0, Math.PI * 2); ctx.fill();
  }

  // floating text
  ctx.textAlign = 'center';
  for (const f of floats) {
    ctx.globalAlpha = clamp(f.life / 0.6, 0, 1);
    ctx.font = `700 ${f.size}px "Bricolage Grotesque", sans-serif`;
    ctx.fillStyle = f.color; ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;
}

/* ---------------- Loop ---------------- */
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (!paused) update(dt);
  render();
  requestAnimationFrame(frame);
}

/* ---------------- Input ---------------- */
canvas.addEventListener('pointerdown', (ev) => {
  audioOn();
  if (state !== 'playing' || paused) return;
  const x = ev.clientX, y = ev.clientY;
  let best = null, bd = ev.pointerType === 'touch' ? 46 : 36;
  for (const { e, c } of allClots()) {
    if (hidden(c)) continue;
    const p = clotPos(e, c); const d = Math.hypot(p.x - x, p.y - y) - c.size * 8;
    if (d < bd) { bd = d; best = { e, c }; }
  }
  if (best) requestClear(best.e, best.c);
});

function closeAnyModal(m) {
  m.hidden = true;
  if (m.id === 'm-referral') paused = false;
  if (m.id === 'm-tutorial') { paused = false; beginMission(); }
}

document.addEventListener('click', (ev) => {
  audioOn();
  const goEl = ev.target.closest('[data-go]');
  if (goEl) {
    const to = goEl.dataset.go;
    if ((to === 'board' || to === 'report') && !save.profile) { go('setup'); return; }
    go(to); return;
  }
  const open = ev.target.closest('[data-open]'); if (open) { openModal(open.dataset.open); return; }
  const close = ev.target.closest('[data-close]');
  if (close) { closeAnyModal(close.closest('.modal')); return; }
  const preset = ev.target.closest('.preset');
  if (preset) { draft = { ...PRESETS.find((p) => p.id === preset.dataset.id) }; renderSetup(); sfx.click(); return; }
  const mission = ev.target.closest('.mission');
  if (mission && mission.getAttribute('aria-disabled') !== 'true') { selMission = Number(mission.dataset.i); renderBoard(); sfx.click(); return; }
  const spec = ev.target.closest('.spec'); if (spec) { chooseSpecialist(spec.dataset.id); return; }
  if (ev.target.closest('.share-btn')) { share(); return; }
  if (ev.target.closest('.btn-mute')) setMuted(!muted);
});

$('#custom').addEventListener('input', () => {
  draft = readCustom();
  $$('.preset').forEach((b) => b.setAttribute('aria-pressed', 'false'));
  renderDiagnosis();
});
$('#plans').addEventListener('change', (ev) => { selPlan = ev.target.value; });
$('#btn-setup-go').addEventListener('click', () => {
  save.profile = draft || readCustom(); persist();
  useWord('Hypercholesterolemia');
  go('board');
});
$('#btn-launch').addEventListener('click', () => startMission(selMission));
$('#btn-retry').addEventListener('click', () => { selMission = run.mIndex; go('board'); startMission(run.mIndex); });
$('#btn-referral').addEventListener('click', openReferral);
$('#btn-helpline').addEventListener('click', callHelpline);
$('#btn-scan').addEventListener('click', scan);
$('#btn-workout').addEventListener('click', openWorkouts);
$('#workout-menu').innerHTML = WORKOUTS.map((w, i) => `<button type="button" class="wk" data-wk="${w.id}"><span class="em" aria-hidden="true">${w.em}</span><span class="wn">${w.name} <kbd>${i + 1}</kbd></span><span class="wd">${w.desc}</span></button>`).join('');
$('#workout-menu').addEventListener('click', (ev) => { const b = ev.target.closest('[data-wk]'); if (b) doWorkout(b.dataset.wk); });
$('#btn-pause').addEventListener('click', togglePause);
function togglePause() {
  if (state !== 'playing' || !$('#m-referral').hidden || !$('#m-tutorial').hidden) return;
  paused = !paused;
  $('#btn-pause').textContent = paused ? 'Resume' : 'Pause';
  if (paused) toast('Paused');
}

document.addEventListener('keydown', (ev) => {
  if (ev.target.matches('input')) return;
  if (ev.key === 'Escape' && !$('#workout-menu').hidden) { $('#workout-menu').hidden = true; return; }
  const openM = $$('.modal').find((m) => !m.hidden);
  if (ev.key === 'Escape' && openM) { closeAnyModal(openM); return; }
  if (state !== 'playing' || openM) return;
  const k = ev.key.toLowerCase();
  if (ev.key === ' ') { const c = cards.find((c) => c.kind === 'craving'); if (c) { ev.preventDefault(); cancelCard(c.id); } }
  else if (k === 'a') { const c = cards.find((c) => c.kind === 'dish'); if (c) acceptDish(c.id); }
  else if (k === 'r') openReferral();
  else if (k === 'h') callHelpline();
  else if (k === 'm') scan();
  else if (k === 'e') openWorkouts();
  else if (['1', '2', '3'].includes(k) && !$('#workout-menu').hidden) doWorkout(WORKOUTS[Number(k) - 1].id);
  else if (k === 'p' || ev.key === 'Escape') togglePause();
});

window.addEventListener('resize', () => {
  layout();
  for (const t of trucks) { t.state = 'idle'; t.path = null; t.trail = []; if (t.clot) t.clot.targeted = false; t.clot = null; }
  queue.forEach((q) => { q.clot.targeted = false; }); queue = [];
  if (amb) { amb.targets.forEach((x) => { x.c.targeted = false; }); if (amb.tg) amb.tg.c.targeted = false; amb = null; }
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden && state === 'playing' && !paused) togglePause();
});

/* ---------------- Boot ---------------- */
buildGraph(2);
toAttract();
renderWords();
setMuted(false);
if (document.fonts) document.fonts.ready.then(() => drawBackground());
requestAnimationFrame(frame);
