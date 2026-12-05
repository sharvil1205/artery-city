'use strict';
/* Artery City: your bloodstream is a city.
   Words: Hypercholesterolemia, Congestion, Mission, Cancel, Referral, Insurance. */

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const pick = (arr) => arr[(Math.random() * arr.length) | 0];
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

const C = {
  marrow: '#2a0a14', deep: '#1d060e', vein: '#5a1f3a', artery: '#e8233f',
  plaque: '#f5c542', hdl: '#8fe3d6', plasma: '#f6d7c6',
};

/* ---------------- Save data ---------------- */
const SAVE_KEY = 'arterycity.v1';
let save = { coins: 120, unlocked: 1, stars: {}, profile: null };
try { Object.assign(save, JSON.parse(localStorage.getItem(SAVE_KEY) || '{}')); } catch (_) { /* fresh save */ }
const persist = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (_) { /* private mode */ } };

/* ---------------- Content ---------------- */
const WORDS = ['Hypercholesterolemia', 'Congestion', 'Mission', 'Cancel', 'Referral', 'Insurance'];

const PRESETS = [
  { id: 'maya', who: 'Maya, 28', bio: 'Marathon runner, oat-milk loyalist', total: 168, ldl: 85, hdl: 68, diff: 'easy', label: 'Easy city' },
  { id: 'dev', who: 'Dev, 45', bio: 'Desk job, takeout four nights a week', total: 232, ldl: 152, hdl: 41, diff: 'normal', label: 'Normal city' },
  { id: 'rosa', who: 'Rosa, 38', bio: 'Eats well, but it runs in the family', total: 298, ldl: 212, hdl: 46, diff: 'hard', label: 'Hard city' },
];

const MISSIONS = [
  { name: 'Morning commute', brief: 'Keep the city moving for 40 seconds without hitting 100% congestion.', time: 40, type: 'survive', ldl: 0.85, cardEvery: 8.5, reward: 60 },
  { name: 'Clean-up crew', brief: 'Clear 12 plaque jams before the 50-second clock runs out.', time: 50, type: 'clear', goal: 12, ldl: 1.0, cardEvery: 7.5, reward: 80 },
  { name: 'Holiday feast', brief: 'Cravings arrive twice as fast. Survive 60 seconds of temptation.', time: 60, type: 'survive', ldl: 1.1, cardEvery: 3.8, reward: 110 },
  { name: 'Rush hour forever', brief: 'The full shift: survive 75 seconds and clear 22 jams along the way.', time: 75, type: 'both', goal: 22, ldl: 1.3, cardEvery: 5, reward: 160 },
];

const PLANS = [
  { id: 'none', name: 'No cover', price: 0, cover: 0, stent: false, desc: 'You pay the full 150-coin bill.' },
  { id: 'basic', name: 'Basic', price: 30, cover: 0.5, stent: false, desc: 'Pays half the hospital bill.' },
  { id: 'gold', name: 'Gold', price: 80, cover: 1, stent: true, desc: 'Pays the whole bill and includes one emergency stent that saves the mission.' },
];
const HOSPITAL_BILL = 150;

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

const SPECIALISTS = [
  { id: 'cardio', em: '🫀', name: 'Cardiologist', doc: 'Dr. Okafor', desc: 'Prescribes a statin: 65% fewer LDL cars for 20 seconds.', dur: 20, label: 'Statin' },
  { id: 'trainer', em: '🏃', name: 'Exercise physiologist', doc: 'Coach Lindqvist', desc: 'Cardio plan raises HDL: tow trucks twice as fast and plaque dissolves faster, 15 seconds.', dur: 15, label: 'Exercise plan' },
  { id: 'diet', em: '🥗', name: 'Dietitian', doc: 'Priya, RD', desc: 'Meal plan: no new cravings for 20 seconds, and existing ones vanish.', dur: 20, label: 'Meal plan' },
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

/* ---------------- Canvas & city graph ---------------- */
const canvas = $('#city');
const ctx = canvas.getContext('2d');
const bgLayer = document.createElement('canvas');
const bctx = bgLayer.getContext('2d');
let W = 0, H = 0, DPR = 1;

const nodes = [];
const edges = [];
function buildGraph() {
  const N = (nx, ny) => { nodes.push({ nx, ny, x: 0, y: 0, adj: [] }); return nodes.length - 1; };
  N(0, 0); // heart, downtown
  for (let i = 0; i < 6; i++) { const a = (i * 60 - 90) * Math.PI / 180; N(Math.cos(a) * 0.19, Math.sin(a) * 0.2); }
  for (let i = 0; i < 6; i++) { const a = (i * 60 - 60) * Math.PI / 180; N(Math.cos(a) * 0.4, Math.sin(a) * 0.4); }
  const E = (a, b) => { const e = { id: edges.length, a, b, len: 1, clots: [] }; edges.push(e); nodes[a].adj.push({ e, to: b }); nodes[b].adj.push({ e, to: a }); };
  for (let i = 0; i < 6; i++) {
    E(0, 1 + i);
    E(1 + i, 1 + (i + 1) % 6);
    E(1 + i, 7 + i);
    E(1 + i, 7 + (i + 5) % 6);
    E(7 + i, 7 + (i + 1) % 6);
  }
}
buildGraph();

const NAMES = ['Coronary Ave', 'Aorta Blvd', 'Carotid St', 'Femoral Way', 'Renal Rd', 'Iliac Lane'];
let dist = [], prev = [];
function shortestPaths() {
  dist = nodes.map(() => Infinity); prev = nodes.map(() => -1); dist[0] = 0;
  const left = new Set(nodes.map((_, i) => i));
  while (left.size) {
    let u = -1; for (const i of left) if (u < 0 || dist[i] < dist[u]) u = i;
    left.delete(u);
    for (const { e, to } of nodes[u].adj) { const d = dist[u] + e.len; if (d < dist[to]) { dist[to] = d; prev[to] = u; } }
  }
}
function pathFromHeart(n) { const out = []; while (n !== -1) { out.unshift(n); n = prev[n]; } return out; }

function layout() {
  DPR = Math.min(2, window.devicePixelRatio || 1);
  W = innerWidth; H = innerHeight;
  for (const c of [canvas, bgLayer]) { c.width = W * DPR; c.height = H * DPR; }
  canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
  const narrow = W < 760;
  const top = narrow ? 120 : 96, bottom = narrow ? 64 : 56;
  const ah = H - top - bottom;
  const cx = W / 2, cy = top + ah / 2;
  const sx = Math.min(W * 1.1, ah * 2.1), sy = ah * 1.18;
  for (const n of nodes) { n.x = cx + n.nx * sx; n.y = cy + n.ny * sy; }
  for (const e of edges) { const A = nodes[e.a], B = nodes[e.b]; e.len = Math.hypot(B.x - A.x, B.y - A.y); }
  shortestPaths();
  drawBackground();
}

function seeded(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

function drawBackground() {
  const g = bctx;
  g.setTransform(DPR, 0, 0, DPR, 0, 0);
  const grad = g.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, Math.max(W, H) * 0.7);
  grad.addColorStop(0, '#3a0e1f'); grad.addColorStop(1, C.deep);
  g.fillStyle = grad; g.fillRect(0, 0, W, H);

  // city blocks: tissue between the vessels
  const r = seeded(7);
  const step = 34;
  for (let y = -step; y < H + step; y += step) {
    for (let x = -step; x < W + step; x += step) {
      if (r() < 0.38) continue;
      const w = step * rand(0.45, 0.8), h = step * rand(0.45, 0.8);
      const bx = x + r() * 6, by = y + r() * 6;
      g.fillStyle = `rgba(90,31,58,${0.18 + r() * 0.22})`;
      g.beginPath(); g.roundRect(bx, by, w, h, 3); g.fill();
      if (r() < 0.5) { // lit windows
        g.fillStyle = `rgba(246,215,198,${0.05 + r() * 0.1})`;
        for (let k = 0; k < 3; k++) g.fillRect(bx + 3 + r() * (w - 6), by + 3 + r() * (h - 6), 2, 2);
      }
    }
  }

  // vessels
  g.lineCap = 'round';
  const stroke = (w, col, blur) => {
    g.strokeStyle = col; g.lineWidth = w; g.shadowBlur = blur; g.shadowColor = C.artery;
    for (const e of edges) { const A = nodes[e.a], B = nodes[e.b]; g.beginPath(); g.moveTo(A.x, A.y); g.lineTo(B.x, B.y); g.stroke(); }
  };
  stroke(30, 'rgba(232,35,63,.06)', 0);
  stroke(18, 'rgba(232,35,63,.16)', 24);
  stroke(11, '#6d0f22', 0);
  stroke(2, 'rgba(255,120,140,.35)', 0);
  g.shadowBlur = 0;

  // junctions
  for (const n of nodes.slice(1)) {
    g.fillStyle = '#4a0c1d'; g.strokeStyle = 'rgba(255,120,140,.6)'; g.lineWidth = 2;
    g.beginPath(); g.arc(n.x, n.y, 8, 0, Math.PI * 2); g.fill(); g.stroke();
  }

  // street names on the spokes
  g.font = '600 11px "Bricolage Grotesque", sans-serif';
  g.fillStyle = 'rgba(246,215,198,.38)';
  for (let i = 0; i < 6; i++) {
    const e = edges[i * 5]; const A = nodes[e.a], B = nodes[e.b];
    let ang = Math.atan2(B.y - A.y, B.x - A.x);
    if (ang > Math.PI / 2 || ang < -Math.PI / 2) ang += Math.PI;
    g.save(); g.translate(A.x + (B.x - A.x) * 0.58, A.y + (B.y - A.y) * 0.58); g.rotate(ang);
    g.textAlign = 'center'; g.fillText(NAMES[i], 0, -14); g.restore();
  }
}

/* ---------------- Simulation state ---------------- */
let state = 'attract'; // attract | playing | ended
let paused = false;
let time = 0;
let particles = [];
let trucks = [];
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
  statin: 0, exercise: 0, diet: 0, pendingRef: null,
};
const run = {
  mission: null, mIndex: 0, plan: PLANS[0], timeLeft: 0, cleared: 0, cancelled: 0, missed: 0,
  coins: 0, congSum: 0, congN: 0, peak: 0, stentUsed: false, referralUsed: false, profile: null, alarmT: 0,
};

function slowAt(e, t) {
  let m = 1;
  for (const c of e.clots) {
    const d = Math.abs(c.t - t) * e.len;
    if (d < 30) m = Math.min(m, 1 - Math.min(c.size, 1) * 0.94 * (1 - d / 30));
  }
  return Math.max(0.05, m);
}
function clotPos(e, c) {
  const A = nodes[e.a], B = nodes[e.b];
  return { x: A.x + (B.x - A.x) * c.t, y: A.y + (B.y - A.y) * c.t };
}
function deposit(e, t, amount = 0.2) {
  t = clamp(t, 0.12, 0.88);
  const c = e.clots.find((c) => Math.abs(c.t - t) * e.len < 30);
  if (c) c.size = Math.min(1.25, c.size + amount);
  else e.clots.push({ t, size: amount, id: ++clotId, targeted: false });
}
function totalPlaque() { let s = 0; for (const e of edges) for (const c of e.clots) s += c.size; return s; }
const CAPACITY = () => edges.length * 0.3;

function spawnParticle(type, atNode = null) {
  let e, t, dir;
  if (atNode !== null) {
    const l = pick(nodes[atNode].adj); e = l.e;
    if (e.a === atNode) { t = 0; dir = 1; } else { t = 1; dir = -1; }
  } else { e = pick(edges); t = Math.random(); dir = Math.random() < 0.5 ? 1 : -1; }
  particles.push({
    type, e, t, dir, lane: rand(-3.5, 3.5),
    speed: type === 'rbc' ? rand(70, 115) : rand(55, 85),
  });
}
function populate() {
  particles = [];
  const n = clamp(Math.round((W * H) / 4200), 140, 320);
  for (let i = 0; i < n; i++) spawnParticle('rbc');
}

function makeTrucks(n) {
  trucks = [];
  for (let i = 0; i < n; i++) trucks.push({ state: 'idle', x: nodes[0].x, y: nodes[0].y, path: null, i: 0, clot: null, edge: null, timer: 0, ang: (i / n) * Math.PI * 2, trail: [] });
}

function dispatch(truck, e, clot) {
  const da = dist[e.a] + clot.t * e.len, db = dist[e.b] + (1 - clot.t) * e.len;
  const end = da <= db ? e.a : e.b;
  const pts = [{ x: truck.x, y: truck.y }, ...pathFromHeart(end).map((i) => ({ x: nodes[i].x, y: nodes[i].y })), clotPos(e, clot)];
  truck.path = pts; truck.i = 1; truck.state = 'out'; truck.clot = clot; truck.edge = e;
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

function floatText(x, y, text, color, size = 15) { floats.push({ x, y, text, color, life: 1.2, size }); }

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
  setTimeout(() => el.remove(), 2400);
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
  surge() { tone(160, 0.4, 'sawtooth', 0.07, -90); },
  alarm() { tone(980, 0.09, 'square', 0.035); },
  word() { tone(1180, 0.1, 'sine', 0.06, 500); },
  win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.2, 'triangle', 0.1, 0, i * 0.11)); },
  fail() { [392, 311, 233].forEach((f, i) => tone(f, 0.35, 'sawtooth', 0.05, 0, i * 0.17)); },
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
  selMission = Math.min(selMission, save.unlocked - 1);
  $('#missions').innerHTML = MISSIONS.map((m, i) => {
    const locked = i >= save.unlocked, st = save.stars[i] || 0;
    return `<li><button type="button" class="mission" data-i="${i}" aria-pressed="${i === selMission}" ${locked ? 'aria-disabled="true"' : ''}>
      <span class="num">${i + 1}</span>
      <span class="mname">${m.name}</span>
      <span class="meta">${locked ? 'Locked' : (st ? '★'.repeat(st) + '☆'.repeat(3 - st) : `${m.reward} coins`)}</span>
      <span class="brief">${locked ? 'Complete the previous mission to unlock.' : m.brief}</span>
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
  const spans = bands.map(([to, col]) => { const w = (to - acc) / max * 100; acc = to; return `<span style="width:${w}%;background:${col}"></span>`; }).join('');
  return `<div class="scale-wrap"><div class="scale">${spans}</div><i class="marker" style="left:${pct}%"></i></div>
    <div class="ticks">${ticks.map((t) => `<span>${t}</span>`).join('')}</div>`;
}
function renderReport() {
  const p = save.profile; const d = classify(p); const cp = cityParams(p);
  const G = 'rgba(143,227,214,.55)', M = 'rgba(246,215,198,.3)', Y = 'rgba(245,197,66,.6)', R = 'rgba(232,35,63,.75)';
  const metric = (title, val, cls, bar, note) => `<div class="metric"><div class="metric-head"><h3>${title}</h3><span><span class="val">${val}</span> <span class="pill ${cls[1]}">${cls[0]}</span></span></div>${bar}<p class="muted small">${note}</p></div>`;
  const tips = [];
  if (d.ldl[1] !== 'good') tips.push('Swap saturated fats (butter, fatty red meat, fried food) for unsaturated ones like olive oil, nuts and oily fish.');
  tips.push('Eat more soluble fibre: oats, beans, lentils, apples. It helps carry LDL out of the body.');
  if (d.hdl[1] !== 'good') tips.push('Regular aerobic exercise is one of the few things that raises HDL. Aim for about 150 minutes a week.');
  tips.push('Don’t smoke. Smoking damages artery walls and lowers HDL.');
  if (d.hyper) tips.push('Ask a doctor whether a statin or other medication makes sense for you. High LDL often needs more than lifestyle changes.');
  if (d.familial) tips.push('Because LDL is 190 or higher, ask about testing for familial hypercholesterolemia. If it’s confirmed, close relatives should get their cholesterol checked too.');
  tips.push('Most adults should get cholesterol checked every 4–6 years, and more often with risk factors.');
  $('#report-body').innerHTML =
    metric('LDL, the “bad” cholesterol', p.ldl, d.ldl, scaleBar(p.ldl, 250, [[100, G], [130, M], [160, Y], [190, R], [250, '#b3112b']], ['0', '100', '130', '160', '190', '250+']),
      `LDL carries cholesterol into artery walls, where it builds plaque. In the game this is ${cp.ldlRate.toFixed(1)} fat cars per second.`) +
    metric('HDL, the “good” cholesterol', p.hdl, d.hdl, scaleBar(p.hdl, 100, [[40, R], [60, M], [100, G]], ['0', '40', '60', '100']),
      `HDL carries cholesterol back to the liver for removal. In the game that’s your ${cp.trucks} tow truck${cp.trucks > 1 ? 's' : ''}.`) +
    metric('Total cholesterol', p.total, d.total, scaleBar(p.total, 320, [[200, G], [240, Y], [320, R]], ['0', '200', '240', '320+']),
      'Everything combined. Above 240 counts as high.') +
    `<h3 style="margin-top:1.2rem">What helps</h3><ul class="tips">${tips.map((t) => `<li>${t}</li>`).join('')}</ul>`;
}

/* ---------------- Mission lifecycle ---------------- */
function toAttract() {
  state = 'attract'; paused = false;
  $('#hud').hidden = true; $('#words').hidden = true;
  clearCards();
  for (const e of edges) e.clots = [];
  queue = [];
  Object.assign(sim, { ldlRate: 0.7, passive: 1, stick: 0.32, cardEvery: 999, statin: 0, exercise: 0, diet: 0, pendingRef: null });
  makeTrucks(3);
}

function startMission(i) {
  const m = MISSIONS[i]; const plan = PLANS.find((p) => p.id === selPlan) || PLANS[0];
  if (plan.price > save.coins) return;
  save.coins -= plan.price; persist();
  const p = save.profile; const cp = cityParams(p);
  Object.assign(run, {
    mission: m, mIndex: i, plan, timeLeft: m.time, cleared: 0, cancelled: 0, missed: 0, coins: 0,
    congSum: 0, congN: 0, peak: 0, stentUsed: false, referralUsed: false, profile: p, alarmT: 0,
  });
  Object.assign(sim, {
    ldlRate: cp.ldlRate * m.ldl, passive: cp.passive, ldlAcc: 0, stick: 0.32,
    cardEvery: m.cardEvery, cardTimer: 2.5, statin: 0, exercise: 0, diet: 0, pendingRef: null,
  });
  for (const e of edges) e.clots = [];
  queue = []; floats = [];
  particles = particles.filter((q) => q.type === 'rbc');
  for (let k = 0; k < cp.seed; k++) { const e = pick(edges); deposit(e, rand(0.2, 0.8), rand(0.3, 0.6)); }
  makeTrucks(cp.trucks);
  clearCards();
  SCREENS.forEach((s) => { $('#s-' + s).hidden = true; });
  $('#hud').hidden = false; $('#words').hidden = false;
  $('#hud-name').textContent = m.name;
  const ins = $('#hud-ins'); ins.textContent = plan.name; ins.className = plan.id;
  $('#btn-referral').disabled = false;
  $('#effects').innerHTML = '';
  state = 'playing';
  useWord('Hypercholesterolemia');
  useWord('Mission');
  if (plan.id !== 'none') useWord('Insurance');
  if (!startMission.tutored) {
    startMission.tutored = true; paused = true; openModal('m-tutorial');
  } else toast(m.name, 'good');
}

function cardiacEvent() {
  if (run.plan.stent && !run.stentUsed) {
    run.stentUsed = true;
    const all = edges.flatMap((e) => e.clots.map((c) => ({ e, c }))).sort((a, b) => b.c.size - a.c.size);
    for (const { e, c } of all) {
      if (totalPlaque() / CAPACITY() <= 0.5) break;
      e.clots = e.clots.filter((x) => x !== c);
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
  const m = run.mission;
  const avg = run.congN ? run.congSum / run.congN : 0;
  let stars = 0;
  if (win) {
    if (m.type === 'clear') stars = run.timeLeft > m.time * 0.35 ? 3 : run.timeLeft > m.time * 0.15 ? 2 : 1;
    else stars = avg < 0.3 ? 3 : avg < 0.5 ? 2 : 1;
    save.stars[run.mIndex] = Math.max(save.stars[run.mIndex] || 0, stars);
    save.unlocked = Math.max(save.unlocked, Math.min(MISSIONS.length, run.mIndex + 2));
  }
  const reward = win ? m.reward + stars * 15 : 0;
  const bill = reason === 'cardiac' ? HOSPITAL_BILL : 0;
  const covered = Math.round(bill * run.plan.cover);
  const paid = Math.min(bill - covered, save.coins + run.coins + reward);
  save.coins = Math.max(0, save.coins + run.coins + reward - (bill - covered));
  persist();
  if (bill && covered) useWord('Insurance');

  (win ? sfx.win : sfx.fail)();
  $('#res-title').textContent = win ? 'Mission complete' : reason === 'cardiac' ? 'Cardiac event' : 'Out of time';
  $('#res-sub').textContent = win ? `${m.name}: the city kept its pulse.`
    : reason === 'cardiac' ? 'Congestion hit 100% and the heart couldn’t keep up. The ambulance is on its way.'
    : `You cleared ${run.cleared} of ${m.goal} jams. Send tow trucks to the biggest blobs first.`;
  $('#res-stars').innerHTML = win ? [0, 1, 2].map((k) => `<span class="${k < stars ? '' : 'off'}">★</span>`).join('') : '';
  $('#res-stars').hidden = !win;
  $('#res-stats').innerHTML = `
    <dt>Plaque jams cleared</dt><dd>${run.cleared}</dd>
    <dt>Cravings cancelled</dt><dd>${run.cancelled} of ${run.cancelled + run.missed}</dd>
    <dt>Average congestion</dt><dd>${Math.round(avg * 100)}%</dd>
    <dt>Peak congestion</dt><dd>${Math.round(run.peak * 100)}%</dd>`;
  $('#res-money').innerHTML = `
    <dt>Coins earned in play</dt><dd class="pos">+${run.coins}</dd>
    ${win ? `<dt>Mission reward</dt><dd class="pos">+${reward}</dd>` : ''}
    ${run.plan.price ? `<dt>${run.plan.name} insurance premium</dt><dd class="neg">−${run.plan.price}</dd>` : ''}
    ${bill ? `<dt>Hospital bill</dt><dd class="neg">−${bill}</dd><dt>Paid by insurance</dt><dd class="pos">+${covered}</dd>` : ''}
    <dt class="total">Coins now</dt><dd class="total">${save.coins}</dd>`;
  void paid;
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

/* ---------------- Craving cards (Cancel) ---------------- */
function spawnCard() {
  const [em, title, effect] = pick(HABITS);
  const id = ++cardId;
  const el = document.createElement('div');
  el.className = 'card'; el.dataset.id = id;
  el.innerHTML = `<span class="em" aria-hidden="true">${em}</span><span class="ct">${title}</span><span class="ce">${effect}</span>
    <button class="btn" type="button">Cancel</button><i class="timer"></i>`;
  el.querySelector('button').addEventListener('click', () => cancelCard(id));
  $('#cards').appendChild(el);
  cards.push({ id, el, left: sim.cardDur, dur: sim.cardDur });
}
function cancelCard(id, quiet = false) {
  const c = cards.find((c) => c.id === id); if (!c) return;
  cards = cards.filter((x) => x !== c);
  c.el.classList.add('gone'); setTimeout(() => c.el.remove(), 320);
  if (quiet) return;
  run.cancelled++; run.coins += 2;
  sfx.cancel(); useWord('Cancel');
  const r = c.el.getBoundingClientRect();
  floatText(r.left + r.width / 2, r.top + r.height / 2, 'Cancelled +2', C.hdl);
}
function missCard(c) {
  cards = cards.filter((x) => x !== c);
  c.el.classList.add('missed'); setTimeout(() => c.el.remove(), 420);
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
    if (s.id === 'diet') { sim.diet = s.dur; cards.slice().forEach((c) => cancelCard(c.id, true)); }
    toast(`${s.label} active`, 'word'); sfx.win();
  }
}

/* ---------------- Update ---------------- */
function update(dt) {
  time += dt;
  const playing = state === 'playing';

  // heartbeat: faster as congestion rises
  const bpm = 60 + cong * 95;
  beat.phase += dt * bpm / 60; beat.since += dt;
  if (beat.phase >= 1) { beat.phase -= 1; beat.since = 0; if (playing) sfx.lub(); }
  beat.pulse = Math.exp(-beat.since * 9) + (beat.since > 0.16 ? 0.6 * Math.exp(-(beat.since - 0.16) * 9) : 0);

  // effects timers
  for (const k of ['statin', 'exercise', 'diet']) sim[k] = Math.max(0, sim[k] - dt);
  tickReferral(dt);

  // LDL inflow
  sim.ldlAcc += dt * sim.ldlRate * (sim.statin > 0 ? 0.35 : 1);
  while (sim.ldlAcc >= 1) { sim.ldlAcc -= 1; spawnParticle('ldl'); }

  // particles
  const flow = 0.72 + 0.55 * beat.pulse;
  for (const p of particles) {
    const m = slowAt(p.e, p.t);
    p.t += p.dir * p.speed * m * flow * dt / p.e.len;
    if (p.t > 1 || p.t < 0) {
      const node = p.t > 1 ? p.e.b : p.e.a;
      const opts = nodes[node].adj.filter((l) => l.e !== p.e);
      const l = opts.length ? pick(opts) : nodes[node].adj[0];
      p.e = l.e;
      if (l.e.a === node) { p.dir = 1; p.t = 0; } else { p.dir = -1; p.t = 1; }
    }
    if (p.type === 'ldl' && Math.random() < dt * sim.stick) { deposit(p.e, p.t); p.dead = true; }
  }
  particles = particles.filter((p) => !p.dead);

  // passive HDL clearance
  const passive = dt * 0.005 * sim.passive * (sim.exercise > 0 ? 4 : 1);
  for (const e of edges) {
    for (const c of e.clots) if (!c.targeted) c.size -= passive;
    e.clots = e.clots.filter((c) => c.targeted || c.size > 0.04);
  }

  // trucks
  const tspeed = 300 * (sim.exercise > 0 ? 2 : 1);
  trucks.forEach((t, idx) => {
    if (t.state === 'idle') {
      t.ang += dt * 1.4;
      t.x = nodes[0].x + Math.cos(t.ang + idx) * 26; t.y = nodes[0].y + Math.sin(t.ang + idx) * 26;
      if (queue.length) nextFromQueue(t);
      else if (state === 'attract') {
        const all = edges.flatMap((e) => e.clots.filter((c) => !c.targeted && c.size > 0.45).map((c) => ({ e, c })));
        if (all.length) { const b = all.sort((a, b) => b.c.size - a.c.size)[0]; dispatch(t, b.e, b.c); }
      }
      return;
    }
    if (t.state === 'clearing') {
      t.timer -= dt;
      if (t.clot) t.clot.size = Math.max(0.05, t.clot.size - dt * 3.5);
      if (t.timer <= 0) {
        if (t.edge.clots.includes(t.clot)) {
          t.edge.clots = t.edge.clots.filter((c) => c !== t.clot);
          if (playing) {
            run.cleared++; run.coins += 3;
            floatText(t.x, t.y - 16, 'Cleared +3', C.hdl);
          }
          sfx.clear();
        }
        t.clot = null; t.state = 'back'; t.path = t.path.slice().reverse(); t.i = 1;
      }
      return;
    }
    // moving along polyline
    let move = tspeed * dt;
    while (move > 0 && t.i < t.path.length) {
      const tg = t.path[t.i]; const dx = tg.x - t.x, dy = tg.y - t.y; const d = Math.hypot(dx, dy);
      if (d <= move) { t.x = tg.x; t.y = tg.y; move -= d; t.i++; }
      else { t.x += dx / d * move; t.y += dy / d * move; move = 0; }
    }
    t.trail.push({ x: t.x, y: t.y }); if (t.trail.length > 10) t.trail.shift();
    if (t.i >= t.path.length) {
      if (t.state === 'out') {
        if (t.edge.clots.includes(t.clot)) { t.state = 'clearing'; t.timer = 0.35; }
        else { t.state = 'back'; t.path = t.path.slice().reverse(); t.i = 1; }
      } else { t.state = 'idle'; t.trail = []; }
    }
  });

  // congestion
  cong = clamp(totalPlaque() / CAPACITY(), 0, 1);

  if (playing) {
    run.timeLeft -= dt;
    run.congSum += cong; run.congN++;
    run.peak = Math.max(run.peak, cong);
    if (cong > 0.5) useWord('Congestion');

    // cravings
    if (sim.diet <= 0) {
      sim.cardTimer -= dt;
      if (sim.cardTimer <= 0 && cards.length < 3) { spawnCard(); sim.cardTimer = sim.cardEvery * rand(0.75, 1.25); }
    }
    for (const c of cards.slice()) {
      c.left -= dt;
      c.el.querySelector('.timer').style.width = (clamp(c.left / c.dur, 0, 1) * 100) + '%';
      c.el.classList.toggle('urgent', c.left < 1.4);
      if (c.left <= 0) missCard(c);
    }

    // alarm
    if (cong > 0.8) { run.alarmT -= dt; if (run.alarmT <= 0) { sfx.alarm(); run.alarmT = 0.6; } }

    // win / lose
    const m = run.mission;
    if (cong >= 1) cardiacEvent();
    else if ((m.type === 'clear') && run.cleared >= m.goal) endMission(true);
    else if (run.timeLeft <= 0) {
      run.timeLeft = 0;
      if (m.type === 'survive') endMission(true);
      else if (m.type === 'both') endMission(run.cleared >= m.goal, 'time');
      else endMission(false, 'time');
    }
    updateHud(bpm);
  }

  // floats
  for (const f of floats) { f.life -= dt; f.y -= dt * 28; }
  floats = floats.filter((f) => f.life > 0);
  shake = Math.max(0, shake - dt);
}

function updateHud(bpm) {
  const m = run.mission;
  const s = Math.ceil(run.timeLeft);
  $('#hud-time').textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  $('#hud-goal').textContent = m.type === 'survive' ? `Survive: ${run.cleared} jams cleared` : `Jams cleared: ${run.cleared} of ${m.goal}`;
  $('#hud-cong').textContent = Math.round(cong * 100) + '%';
  const bar = $('#hud-cong-bar'); bar.style.width = (cong * 100) + '%';
  bar.className = cong > 0.75 ? 'high' : cong > 0.45 ? 'mid' : '';
  const b = $('#hud-bpm'); b.textContent = Math.round(bpm); b.classList.toggle('racing', bpm > 120);
  $('#hud-coins').textContent = save.coins + run.coins;
  $('#alarm').style.opacity = clamp((cong - 0.65) / 0.35, 0, 1) * (0.6 + 0.4 * beat.pulse);

  const fx = [];
  if (sim.pendingRef) fx.push(`<span class="effect pending">${sim.pendingRef.s.name}: ${sim.pendingRef.step === 0 ? 'referral sent' : `accepted by ${sim.pendingRef.s.doc}`}</span>`);
  if (sim.statin > 0) fx.push(`<span class="effect">Statin ${Math.ceil(sim.statin)}s</span>`);
  if (sim.exercise > 0) fx.push(`<span class="effect">Exercise plan ${Math.ceil(sim.exercise)}s</span>`);
  if (sim.diet > 0) fx.push(`<span class="effect">Meal plan ${Math.ceil(sim.diet)}s</span>`);
  if (run.plan.stent) fx.push(`<span class="effect">${run.stentUsed ? 'Stent used' : 'Stent ready'}</span>`);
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
  ctx.drawImage(bgLayer, 0, 0, W, H);

  // clots: plaque narrowing the road
  for (const e of edges) {
    for (const c of e.clots) {
      const p = clotPos(e, c); const s = Math.min(c.size, 1.25);
      const r = 5 + s * 14;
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
    }
  }

  // blood traffic
  ctx.globalCompositeOperation = 'lighter';
  for (const p of particles) {
    const A = nodes[p.e.a], B = nodes[p.e.b];
    const dx = B.x - A.x, dy = B.y - A.y, L = p.e.len || 1;
    const x = A.x + dx * p.t - dy / L * p.lane, y = A.y + dy * p.t + dx / L * p.lane;
    if (p.type === 'rbc') { ctx.fillStyle = 'rgba(255,80,105,.85)'; ctx.beginPath(); ctx.arc(x, y, 2.2, 0, Math.PI * 2); ctx.fill(); }
    else { ctx.fillStyle = 'rgba(245,197,66,.35)'; ctx.beginPath(); ctx.arc(x, y, 6, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = C.plaque; ctx.beginPath(); ctx.arc(x, y, 3.2, 0, Math.PI * 2); ctx.fill(); }
  }
  ctx.globalCompositeOperation = 'source-over';

  // heart, downtown
  const h = nodes[0];
  const hs = 28 * (1 + 0.16 * beat.pulse);
  ctx.save();
  ctx.shadowColor = C.artery; ctx.shadowBlur = 30 + 30 * beat.pulse;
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
  for (const e of edges) for (const c of e.clots) {
    const p = clotPos(e, c); const d = Math.hypot(p.x - x, p.y - y) - c.size * 8;
    if (d < bd) { bd = d; best = { e, c }; }
  }
  if (best) requestClear(best.e, best.c);
});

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
  if (close) {
    const m = close.closest('.modal'); m.hidden = true;
    if (m.id === 'm-referral' || m.id === 'm-tutorial') { paused = false; if (m.id === 'm-tutorial') toast(run.mission.name, 'good'); }
    return;
  }
  const preset = ev.target.closest('.preset');
  if (preset) { draft = { ...PRESETS.find((p) => p.id === preset.dataset.id) }; renderSetup(); sfx.click(); return; }
  const mission = ev.target.closest('.mission');
  if (mission && mission.getAttribute('aria-disabled') !== 'true') { selMission = Number(mission.dataset.i); renderBoard(); sfx.click(); return; }
  const spec = ev.target.closest('.spec'); if (spec) { chooseSpecialist(spec.dataset.id); return; }
  if (ev.target.closest('.btn-mute')) { setMuted(!muted); }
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
$('#btn-pause').addEventListener('click', togglePause);
function togglePause() {
  if (state !== 'playing' || !$('#m-referral').hidden || !$('#m-tutorial').hidden) return;
  paused = !paused;
  $('#btn-pause').textContent = paused ? 'Resume' : 'Pause';
  if (paused) toast('Paused');
}

document.addEventListener('keydown', (ev) => {
  if (ev.target.matches('input')) return;
  const openM = $$('.modal').find((m) => !m.hidden);
  if (ev.key === 'Escape' && openM) {
    openM.hidden = true;
    if (openM.id !== 'm-words') { paused = false; if (openM.id === 'm-tutorial') toast(run.mission.name, 'good'); }
    return;
  }
  if (state !== 'playing' || openM) return;
  if (ev.key === ' ' && cards.length) { ev.preventDefault(); cancelCard(cards[0].id); }
  else if (ev.key === 'r' || ev.key === 'R') openReferral();
  else if (ev.key === 'p' || ev.key === 'P' || ev.key === 'Escape') togglePause();
});

window.addEventListener('resize', () => {
  const old = nodes.map((n) => ({ x: n.x, y: n.y }));
  layout();
  for (const t of trucks) { t.state = 'idle'; t.path = null; t.trail = []; if (t.clot) t.clot.targeted = false; t.clot = null; }
  queue.forEach((q) => { q.clot.targeted = false; }); queue = [];
  void old;
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden && state === 'playing' && !paused) togglePause();
});

/* ---------------- Boot ---------------- */
layout();
populate();
toAttract();
renderWords();
setMuted(false);
if (document.fonts) document.fonts.ready.then(() => drawBackground());
requestAnimationFrame(frame);
