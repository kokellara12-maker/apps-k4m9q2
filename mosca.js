/* MOSCA — la vida de una mosca en una ciudad.
 *  - El CUERPO lo gobierna el cerebro de neuronas (cerebro.js): ve el objetivo, esquiva
 *    edificios, coches y manotazos, y aprende con dopamina al llegar.
 *  - La VIDA son necesidades (hambre, sueno, vicio, aburrimiento, salud, dinero) que
 *    compiten entre si. No hay horario: lo que hace sale de lo que necesita, de sus
 *    habitos aprendidos y del ruido de sus propias neuronas.
 *  - Pasan cosas al azar: tropiezos, atropellos, manotazos, lluvia, monedas...
 *  - Si cierras la pagina su vida sigue (se calcula en modo rapido al volver).
 * Funciona en navegador y en node.
 */
(function (root) {
'use strict';
const C = (typeof module !== 'undefined' && module.exports && typeof require === 'function') ? require('./cerebro.js') : root.Cerebro;
const { Brain, P, MS, CS, N, RAYS, mulberry32 } = C;
/* en la ciudad nace con buena orientacion innata hacia su objetivo; la experiencia la afina */
P.wFoodReflex = 10; P.wWallReflex = 5; P.pushPull = 0.9; P.wS = 2.0; P.wM = 1.1; P.turn = 9; P.drive = 3.6; P.driveHunger = 4.5;

/* ---------- ciudad ---------- */
const COLS = 4, ROWS = 3, BW = 360, BH = 300, RD = 64;
const WW = COLS * BW + (COLS + 1) * RD, WH = ROWS * BH + (ROWS + 1) * RD;
const TYPES = ['casa', 'parque', 'oficina', 'hospital',
               'bar', 'tienda', 'bloque', 'estanco',
               'bloque', 'bloque', 'parque', 'bloque'];
const PLACE_INFO = {
  casa: { name: 'Casa', to: 'a casa', in: 'en casa', icon: '🏠', col: '#c9855a' },
  oficina: { name: 'Oficina', to: 'a la oficina', in: 'en la oficina', icon: '💼', col: '#5b7fa8' },
  hospital: { name: 'Hospital', to: 'al hospital', in: 'en el hospital', icon: '🏥', col: '#d8dde6' },
  bar: { name: 'Bar', to: 'al bar', in: 'en el bar', icon: '🍺', col: '#9a5a8a' },
  tienda: { name: 'Tienda', to: 'a la tienda', in: 'en la tienda', icon: '🛒', col: '#6aa56a' },
  estanco: { name: 'Estanco', to: 'al estanco', in: 'en el estanco', icon: '🚬', col: '#a89a5a' },
  parque: { name: 'Parque', to: 'al parque', in: 'en el parque', icon: '🌳', col: '#2f6b3a' },
  bloque: { name: '', icon: '', col: '#4a5262' }
};
const vx = [], hy = [];
for (let i = 0; i <= COLS; i++) vx.push(RD / 2 + i * (BW + RD));
for (let j = 0; j <= ROWS; j++) hy.push(RD / 2 + j * (BH + RD));
const blocks = [];
for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
  const x0 = RD + c * (BW + RD), y0 = RD + r * (BH + RD), x1 = x0 + BW, y1 = y0 + BH;
  const type = TYPES[r * COLS + c], cx = (x0 + x1) / 2;
  const b = { c, r, x0, y0, x1, y1, type, cx, cy: (y0 + y1) / 2 };
  b.rect = type === 'parque' ? null : { x0: x0 + 12, y0: y0 + 12, x1: x1 - 12, y1: y1 - 12 };
  b.door = type === 'parque' ? { x: cx, y: b.cy } : { x: cx, y: y1 - 6 };
  blocks.push(b);
}
const placeOf = {};
for (const b of blocks) if (b.type !== 'bloque' && !placeOf[b.type]) placeOf[b.type] = b;
const buildings = blocks.filter(b => b.rect).map(b => b.rect);

/* grafo de calles */
const NN = (COLS + 1) * (ROWS + 1);
const nodePt = (i, j) => ({ x: vx[i], y: hy[j] });
const nid = (i, j) => j * (COLS + 1) + i;
const nodes = []; for (let j = 0; j <= ROWS; j++) for (let i = 0; i <= COLS; i++) nodes.push(nodePt(i, j));
const segs = [];
for (let j = 0; j <= ROWS; j++) for (let i = 0; i < COLS; i++) segs.push({ h: true, y: hy[j], a: nid(i, j), b: nid(i + 1, j), lo: vx[i], hi: vx[i + 1] });
for (let i = 0; i <= COLS; i++) for (let j = 0; j < ROWS; j++) segs.push({ h: false, x: vx[i], a: nid(i, j), b: nid(i, j + 1), lo: hy[j], hi: hy[j + 1] });
const adj = nodes.map(() => []);
for (const s of segs) { const d = Math.hypot(nodes[s.a].x - nodes[s.b].x, nodes[s.a].y - nodes[s.b].y); adj[s.a].push([s.b, d]); adj[s.b].push([s.a, d]); }
function project(p) {
  let best = null;
  for (const s of segs) {
    let pt;
    if (s.h) pt = { x: Math.max(s.lo, Math.min(s.hi, p.x)), y: s.y };
    else pt = { x: s.x, y: Math.max(s.lo, Math.min(s.hi, p.y)) };
    const d = Math.hypot(pt.x - p.x, pt.y - p.y);
    if (!best || d < best.d) best = { pt, seg: s, d };
  }
  return best;
}
function route(a, b) {
  const pa = project(a), pb = project(b);
  const pts = [pa.pt];
  if (pa.seg === pb.seg) { pts.push(pb.pt); pts.push({ x: b.x, y: b.y }); return pts; }
  const dist = new Array(NN).fill(Infinity), prev = new Array(NN).fill(-1), done = new Array(NN).fill(false);
  dist[pa.seg.a] = Math.hypot(pa.pt.x - nodes[pa.seg.a].x, pa.pt.y - nodes[pa.seg.a].y);
  dist[pa.seg.b] = Math.hypot(pa.pt.x - nodes[pa.seg.b].x, pa.pt.y - nodes[pa.seg.b].y);
  for (let k = 0; k < NN; k++) {
    let u = -1; for (let i = 0; i < NN; i++) if (!done[i] && (u < 0 || dist[i] < dist[u])) u = i;
    if (u < 0 || dist[u] === Infinity) break; done[u] = true;
    for (const [v, w] of adj[u]) if (dist[u] + w < dist[v]) { dist[v] = dist[u] + w; prev[v] = u; }
  }
  const da = dist[pb.seg.a] + Math.hypot(nodes[pb.seg.a].x - pb.pt.x, nodes[pb.seg.a].y - pb.pt.y);
  const db = dist[pb.seg.b] + Math.hypot(nodes[pb.seg.b].x - pb.pt.x, nodes[pb.seg.b].y - pb.pt.y);
  let end = da <= db ? pb.seg.a : pb.seg.b; const path = [];
  for (let n = end; n >= 0; n = prev[n]) path.push(n);
  path.reverse();
  for (const n of path) pts.push({ x: nodes[n].x, y: nodes[n].y });
  pts.push(pb.pt); pts.push({ x: b.x, y: b.y });
  return pts;
}
const routeLen = (pts) => { let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y); return L; };

/* ---------- geometria de rayos ---------- */
function rayRect(ox, oy, dx, dy, r, maxD) {
  let tmin = 0, tmax = maxD;
  if (Math.abs(dx) < 1e-9) { if (ox < r.x0 || ox > r.x1) return Infinity; }
  else { let t1 = (r.x0 - ox) / dx, t2 = (r.x1 - ox) / dx; if (t1 > t2) { const t = t1; t1 = t2; t2 = t; } if (t1 > tmin) tmin = t1; if (t2 < tmax) tmax = t2; if (tmin > tmax) return Infinity; }
  if (Math.abs(dy) < 1e-9) { if (oy < r.y0 || oy > r.y1) return Infinity; }
  else { let t1 = (r.y0 - oy) / dy, t2 = (r.y1 - oy) / dy; if (t1 > t2) { const t = t1; t1 = t2; t2 = t; } if (t1 > tmin) tmin = t1; if (t2 < tmax) tmax = t2; if (tmin > tmax) return Infinity; }
  return tmin;
}
function rayCircle(ox, oy, dx, dy, cx, cy, rad, maxD) {
  const fx = ox - cx, fy = oy - cy, b = fx * dx + fy * dy, c = fx * fx + fy * fy - rad * rad;
  if (c <= 0) return 0;
  const disc = b * b - c; if (disc < 0) return Infinity;
  const t = -b - Math.sqrt(disc); return t >= 0 && t <= maxD ? t : Infinity;
}
const normAng = (a) => { while (a > Math.PI) a -= 6.283185307; while (a < -Math.PI) a += 6.283185307; return a; };

/* ---------- vida ---------- */
const DAY = 360;                        // segundos de simulacion por dia
const ACTS = {
  dormir:    { place: 'casa',     dur: 50, icon: '💤', label: 'durmiendo',   verb: 'dormir' },
  trabajar:  { place: 'oficina',  dur: 30, icon: '💼', label: 'trabajando',  verb: 'trabajar' },
  comer:     { place: 'tienda',   dur: 8,  icon: '🍎', label: 'comiendo',    verb: 'comer' },
  fumar:     { place: 'estanco',  dur: 6,  icon: '🚬', label: 'fumando',     verb: 'fumar' },
  beber:     { place: 'bar',      dur: 14, icon: '🍺', label: 'bebiendo',    verb: 'beber' },
  pasear:    { place: 'parque',   dur: 16, icon: '🌳', label: 'paseando',    verb: 'pasear' },
  curar:     { place: 'hospital', dur: 16, icon: '🏥', label: 'curándose',   verb: 'curarse' },
  callejear: { place: null,       dur: 0,  icon: '🚶', label: 'callejeando', verb: 'callejear' }
};
const ACT_NAMES = Object.keys(ACTS);
const ITEM_FOR = { comida: 'comer', cigarro: 'fumar', cerveza: 'beber', pastilla: 'curar' };
const ITEM_ICON = { comida: '🍎', cigarro: '🚬', cerveza: '🍺', pastilla: '💊' };

class Life {
  constructor(seed) {
    this.seed = seed || 5;
    this.rnd = mulberry32((this.seed * 7919) ^ 0xabcdef);
    this.brain = new Brain(this.seed);
    this.t = DAY * (6.5 / 24);                         // empieza por la manana
    this.needs = { hambre: 0.3, sueno: 0.2, vicio: 0.3, aburr: 0.3 };
    this.money = 40; this.health = 1; this.drunk = 0;
    this.habit = {}; for (const a of ACT_NAMES) this.habit[a] = 0;
    this.cool = {};
    this.x = placeOf.casa.door.x; this.y = placeOf.casa.door.y; this.ang = -Math.PI / 2;
    this.mode = 'idle';                                // idle | going | doing | pending(abstracto)
    this.cur = null; this.route = []; this.ri = 0; this.timer = 0; this.hidden = false;
    this.stun = 0; this.fall = false; this.tb = 0; this.prevD = null; this.noProg = 0; this.bestD = 1e9;
    this.items = []; this.swats = []; this.rain = 0; this.rainUntil = 0; this.rainForce = false;
    this.cars = []; this._spawnCars();
    this.diary = []; this.stats = { acts: {}, caidas: 0, atropellos: 0, manotazos: 0, monedas: 0, tropiezos: 0 };
    this.lastEval = 0; this.urg = 0; this.vNorm = 0; this.thought = ''; this.pendingEnd = 0; this.pendingTravel = 0;
    this.walkPhase = 0;
  }
  /* ----- reloj ----- */
  hour() { return ((this.t % DAY) / DAY) * 24; }
  day() { return Math.floor(this.t / DAY) + 1; }
  clock() { const h = this.hour(), hh = Math.floor(h), mm = Math.floor((h - hh) * 60); return String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0'); }
  isOpen(p) {
    const h = this.hour();
    switch (p) { case 'oficina': return h >= 8 && h < 18; case 'tienda': return h >= 7 && h < 23; case 'estanco': return h >= 7 && h < 23;
      case 'bar': return h >= 17 || h < 4; default: return true; }
  }
  isNight() { const h = this.hour(); return h >= 22 || h < 6; }
  log(text, kind) {
    this.diary.push({ t: this.t, text, kind: kind || '' });
    if (this.diary.length > 120) this.diary.shift();
    if (this.onLog) this.onLog(this.diary[this.diary.length - 1]);
  }
  /* ----- coches ----- */
  _spawnCars() {
    const cols = ['#e05a4f', '#e8c34a', '#4a90e0', '#d8d8d8', '#6bc46b', '#b05ae0'];
    let k = 0;
    const add = (horizontal, line, dir, pos) => {
      const speed = 55 + this.rnd() * 40;
      this.cars.push({ h: horizontal, lane: line, dir, x: horizontal ? pos : line, y: horizontal ? line : pos, cruise: speed, v: speed, col: cols[k++ % cols.length], seen: false, noticed: true });
    };
    for (let j = 0; j <= ROWS; j++) { add(true, hy[j] + 21, 1, this.rnd() * WW); add(true, hy[j] - 21, -1, this.rnd() * WW); }
    for (let i = 0; i <= COLS; i++) { add(false, vx[i] - 21, 1, this.rnd() * WH); add(false, vx[i] + 21, -1, this.rnd() * WH); }
  }
  carRect(c) { const hw = c.h ? 15 : 8, hh = c.h ? 8 : 15; return { x0: c.x - hw, y0: c.y - hh, x1: c.x + hw, y1: c.y + hh }; }
  _carsStep(dt) {
    for (const c of this.cars) {
      // frena si ve a la mosca delante (a veces no la ve)
      const ahead = c.h ? (this.x - c.x) * c.dir : (this.y - c.y) * c.dir;
      const perp = c.h ? Math.abs(this.y - c.lane) : Math.abs(this.x - c.lane);
      const near = !this.hidden && ahead > 0 && ahead < 95 && perp < 15;
      if (near && !c.seen) { c.seen = true; c.noticed = this.rnd() < 0.965; }
      if (!near && c.seen && (ahead < 0 || ahead > 110)) c.seen = false;
      const target = (near && c.noticed) ? 0 : c.cruise;
      c.v += (target - c.v) * Math.min(1, dt * (target === 0 ? 6 : 1.2));
      if (c.h) { c.x += c.dir * c.v * dt; if (c.x > WW + 40) c.x = -40; if (c.x < -40) c.x = WW + 40; }
      else { c.y += c.dir * c.v * dt; if (c.y > WH + 40) c.y = -40; if (c.y < -40) c.y = WH + 40; }
    }
  }
  /* ----- necesidades ----- */
  _needs(dt, abstractAct) {
    const n = this.needs, sleeping = abstractAct === 'dormir', working = abstractAct === 'trabajar';
    n.hambre = Math.min(1, n.hambre + dt / (DAY * 0.7) * (sleeping ? 0.4 : 1));
    n.sueno = Math.min(1, n.sueno + dt / (DAY * 0.85) * (this.isNight() ? 1.6 : 1) * (working ? 1.3 : 1));
    n.vicio = Math.min(1, n.vicio + dt / (DAY * 0.33) * (sleeping ? 0.3 : 1));
    n.aburr = Math.min(1, n.aburr + dt / (DAY * 0.45) * (working ? 1.4 : 1));
    if (sleeping) n.sueno = Math.max(0, n.sueno - dt / 48);
    this.drunk = Math.max(0, this.drunk - dt / 90);
    this.health = Math.min(1, this.health + dt * 0.0006 * (sleeping ? 3 : 1));
  }
  /* ----- decisiones ----- */
  _brainNoise(i) {
    const r = this.brain.rate, base = CS + (i * 23) % 900; let s = 0;
    for (let k = 0; k < 18; k++) s += r[base + k];
    const z = (s / 18 - 4.5) / 2.5; return Math.max(-1.5, Math.min(1.5, z)) * 0.28;
  }
  _nearestItem(type) {
    let best = null, bd = 1e9;
    for (const it of this.items) if (it.type === type) { const d = Math.hypot(it.x - this.x, it.y - this.y); if (d < bd) { bd = d; best = it; } }
    return best;
  }
  _dest(a) {
    const A = ACTS[a];
    const itType = Object.keys(ITEM_FOR).find(k => ITEM_FOR[k] === a);
    const it = itType ? this._nearestItem(itType) : null;
    if (a === 'callejear') {
      let tx, ty, tries = 0;
      do { tx = 30 + this.rnd() * (WW - 60); ty = 30 + this.rnd() * (WH - 60); tries++; }
      while (tries < 20 && buildings.some(r => tx > r.x0 - 8 && tx < r.x1 + 8 && ty > r.y0 - 8 && ty < r.y1 + 8));
      return { x: tx, y: ty, place: null, item: null };
    }
    const b = placeOf[A.place];
    const pd = Math.hypot(b.door.x - this.x, b.door.y - this.y);
    if (it && Math.hypot(it.x - this.x, it.y - this.y) < pd * 1.4 + 150) return { x: it.x, y: it.y, place: null, item: it };
    return { x: b.door.x, y: b.door.y, place: A.place, item: null };
  }
  evaluate() {
    const n = this.needs, h = this.hour(), night = this.isNight(), rain = this.rain > 0, out = {};
    const hasItem = (t) => this.items.some(i => i.type === t);
    out.comer = 1.6 * Math.pow(n.hambre, 1.4) - (this.money < 8 && !hasItem('comida') ? 1.6 : 0) + (hasItem('comida') ? 0.3 : 0);
    out.dormir = 1.8 * n.sueno * n.sueno + (night ? 0.35 : 0) - (n.sueno < 0.3 ? 0.9 : 0);
    out.trabajar = this.isOpen('oficina') ? 0.55 * (1 - Math.min(1, this.money / 70)) + 0.28 - 0.8 * n.sueno - 0.5 * Math.max(0, n.hambre - 0.6) + (this.money < 15 ? 0.9 * Math.max(n.hambre, n.vicio) + 0.3 : 0) : -9;
    out.fumar = 1.4 * Math.pow(n.vicio, 1.3) + (hasItem('cigarro') ? 0.35 : 0) - (this.money < 4 && !hasItem('cigarro') ? 1.6 : 0) - (this.isOpen('estanco') || hasItem('cigarro') ? 0 : 9);
    out.beber = this.isOpen('bar') || hasItem('cerveza') ? 0.75 * n.aburr + (night || h >= 19 ? 0.28 : 0) - (this.drunk > 0.6 ? 1.6 : 0) - (this.money < 10 && !hasItem('cerveza') ? 1.6 : 0) + (hasItem('cerveza') ? 0.3 : 0) : -9;
    out.pasear = 0.9 * n.aburr + (!night && !rain ? 0.15 : -0.35) - (rain ? 0.7 : 0);
    out.curar = this.health < 0.8 ? 3 * (1 - this.health) + (hasItem('pastilla') ? 0.3 : 0) : (hasItem('pastilla') && this.health < 0.95 ? 0.2 : -9);
    out.callejear = 0.4 * n.aburr + 0.05 - (night ? 0.3 : 0);
    let i = 0;
    for (const a of ACT_NAMES) {
      if (this.cool[a] && this.t < this.cool[a]) out[a] -= 3;
      out[a] += this.habit[a] + this._brainNoise(i++) + (this.rnd() - 0.5) * 0.14;
      if (this.cur && this.cur.act === a) out[a] += 0.22;
    }
    return out;
  }
  _choose() {
    const u = this.evaluate(), T = 0.13; let mx = -1e9;
    for (const a of ACT_NAMES) if (u[a] > mx) mx = u[a];
    let sum = 0; const p = {};
    for (const a of ACT_NAMES) { p[a] = Math.exp((u[a] - mx) / T); sum += p[a]; }
    let r = this.rnd() * sum, pick = ACT_NAMES[0];
    for (const a of ACT_NAMES) { r -= p[a]; if (r <= 0) { pick = a; break; } }
    return { act: pick, u: u[pick], all: u };
  }
  _startAct(a, why) {
    const d = this._dest(a);
    this.cur = { act: a, dest: d };
    this.route = route({ x: this.x, y: this.y }, d); this.ri = 0;
    this.mode = 'going'; this.prevD = null; this.bestD = 1e9; this.noProg = 0; this.hidden = false;
    this.thought = ACTS[a].icon; this.urg = Math.max(0, Math.min(1, this.evaluate()[a] * 0.7 + 0.2));
    if (why !== 'silent') {
      const where = d.item ? 'a por ' + ITEM_ICON[d.item.type] : d.place ? PLACE_INFO[d.place].to : 'a dar una vuelta';
      this.log(ACTS[a].icon + ' Va ' + where + '.');
    }
  }
  _finishAct() {
    const a = this.cur.act, n = this.needs;
    let relief = 0;
    switch (a) {
      case 'comer': relief = Math.min(0.75, n.hambre); n.hambre -= relief; this.money -= 8; break;
      case 'fumar': relief = n.vicio; n.vicio = 0.05; this.health -= 0.02; this.money -= 4; break;
      case 'beber': relief = Math.min(0.6, n.aburr); n.aburr -= relief; this.drunk = Math.min(1.5, this.drunk + 0.5); this.money -= 10; n.vicio = Math.min(1, n.vicio + 0.12); break;
      case 'pasear': relief = Math.min(0.7, n.aburr); n.aburr -= relief; this.health = Math.min(1, this.health + 0.03); break;
      case 'curar': relief = 1 - this.health; this.health = 1; break;
      case 'trabajar': this.money += 45; n.sueno = Math.min(1, n.sueno + 0.12); n.aburr = Math.min(1, n.aburr + 0.25); relief = 0.4; break;
      case 'dormir': relief = 0.6; break;
      case 'callejear': relief = Math.min(0.25, n.aburr); n.aburr -= relief; break;
    }
    if (this.money < 0) this.money = 0;
    this.habit[a] = Math.max(-0.3, Math.min(0.4, this.habit[a] * 0.97 + 0.05 * relief));
    this.stats.acts[a] = (this.stats.acts[a] || 0) + 1;
    this.brain.dop += 0.8 * Math.min(1, relief + 0.3);
    this.log(ACTS[a].icon + ' Termina de ' + ACTS[a].verb + '.');
  }
  _consumeItem(it) {
    const n = this.needs;
    this.items.splice(this.items.indexOf(it), 1);
    switch (it.type) {
      case 'comida': n.hambre = Math.max(0, n.hambre - 0.55); break;
      case 'cigarro': n.vicio = 0.05; this.health -= 0.02; break;
      case 'cerveza': n.aburr = Math.max(0, n.aburr - 0.5); this.drunk = Math.min(1.5, this.drunk + 0.4); break;
      case 'pastilla': this.health = Math.min(1, this.health + 0.5); break;
    }
    this.stats.acts[ITEM_FOR[it.type]] = (this.stats.acts[ITEM_FOR[it.type]] || 0) + 1;
    this.brain.dop += 1;
    this.log(ITEM_ICON[it.type] + ' Se encuentra un regalo en el suelo y se lo ' + (it.type === 'pastilla' ? 'toma' : it.type === 'comida' ? 'come' : it.type === 'cerveza' ? 'bebe' : 'fuma') + '.');
  }
  /* ----- sucesos al azar ----- */
  _hurt(dmg, stun, msg, kind) {
    this.health -= dmg; this.stun = stun; this.fall = true; this.brain.dop -= 1;
    this.log(msg, kind || 'mal');
    if (this.health <= 0) { this._ambulance(); }
  }
  _ambulance() {
    this.health = 0.35; this.money = Math.max(0, this.money - 10); this.stun = 0; this.fall = false;
    const b = placeOf.hospital; this.x = b.door.x; this.y = b.door.y; this.mode = 'idle'; this.cur = null; this.hidden = false;
    this.log('🚑 Se desmaya y una ambulancia la lleva al hospital. Pierde 10 de dinero.', 'mal');
    this.cool.curar = 0;
  }
  _randomEvents(dt, moving) {
    if (moving && this.stun <= 0) {
      if (this.rnd() < dt / 450 * (1 + 5 * this.drunk)) {
        this.stats.tropiezos++; this.stats.caidas++;
        this._hurt(0.08, 3, this.drunk > 0.5 ? '🥴 Va tan borracha que se tropieza y se cae de morros.' : '😵 Se tropieza con una grieta y se cae.');
      }
      if (this.rnd() < dt / 650) {
        this.stats.manotazos++;
        const ax = this.x + Math.cos(this.ang) * 40, ay = this.y + Math.sin(this.ang) * 40;
        this.swats.push({ x: ax, y: ay, age: 0, warn: 1.1, r: 34, done: false });
        this.log('🖐 Una mano gigante aparece de la nada...', 'aviso');
      }
      if (this.rnd() < dt / 800) { this.money += 4; this.stats.monedas++; this.log('🪙 Se encuentra una moneda en la acera. +4 de dinero.', 'bien'); }
    }
    if (!this.rainForce) {
      if (this.rain <= 0 && this.rnd() < dt / 900) { this.rain = 1; this.rainUntil = this.t + 50 + this.rnd() * 50; this.log('🌧 Se pone a llover.', 'aviso'); }
      else if (this.rain > 0 && this.t > this.rainUntil) { this.rain = 0; this.log('☀ Deja de llover.'); }
    }
  }
  _swatStep(dt) {
    for (const s of this.swats) {
      s.age += dt;
      if (!s.done && s.age >= s.warn) {
        s.done = true;
        if (!this.hidden && this.stun <= 0 && Math.hypot(this.x - s.x, this.y - s.y) < s.r) { this.stats.caidas++; this._hurt(0.4, 5, '💥 ¡La aplastan casi del todo con un manotazo!', 'mal'); }
        else if (!this.hidden && Math.hypot(this.x - s.x, this.y - s.y) < s.r + 40) this.log('😅 ¡Se libra del manotazo por los pelos!', 'bien');
      }
    }
    this.swats = this.swats.filter(s => s.age < s.warn + 0.8);
  }
  addItem(type, x, y) {
    if (this.items.length >= 12) this.items.shift();
    this.items.push({ type, x: Math.max(10, Math.min(WW - 10, x)), y: Math.max(10, Math.min(WH - 10, y)) });
  }
  addSwat(x, y) { this.swats.push({ x, y, age: 0, warn: 1.1, r: 34, done: false }); }
  /* ----- sentidos y movimiento (modo detallado) ----- */
  _sense(goal) {
    const br = this.brain, ext = br.ext; ext.fill(0);
    const G = 17, FOV = 120 * Math.PI / 180, OBST = 90;
    const dx = goal.x - this.x, dy = goal.y - this.y, dist = Math.hypot(dx, dy) || 1;
    const bearing = normAng(Math.atan2(dy, dx) - this.ang);
    const ff = 0.5 + 0.5 * Math.min(1, 220 / dist);
    // obstaculos dinamicos
    const rects = buildings.slice();
    for (const c of this.cars) rects.push(this.carRect(c));
    for (let r = 0; r < RAYS; r++) {
      const off = (r / (RAYS - 1) - 0.5) * FOV;
      let v = Math.max(0, 1 - Math.abs(bearing - off) / 0.4);
      if (Math.abs(bearing) > FOV / 2 + 0.2 && ((bearing > 0 && r === RAYS - 1) || (bearing < 0 && r === 0))) v = Math.max(v, 0.6);
      ext[r] = G * v * ff;
      const a = this.ang + off, cx = Math.cos(a), sy = Math.sin(a);
      let d = Infinity;
      for (let k = 0; k < rects.length; k++) { const t = rayRect(this.x, this.y, cx, sy, rects[k], OBST); if (t < d) d = t; }
      for (const s of this.swats) if (!s.done) { const t = rayCircle(this.x, this.y, cx, sy, s.x, s.y, s.r + 14, OBST * 1.2); if (t < d) d = t; }
      ext[RAYS + r] = G * Math.max(0, 1 - d / OBST);
    }
    const sb = Math.sin(bearing);
    ext[14] = G * 0.5 * (1 - sb) * ff; ext[15] = G * 0.5 * (1 + sb) * ff;
    ext[16] = 14 * this.urg; ext[17] = 14 * this.urg * this.urg;
    ext[18] = 20 * (this.brain.dop > 0.6 ? 1 : 0);
    ext[19] = 4 * br.outL; ext[20] = 4 * br.outR;
    const drive = P.drive + P.driveHunger * this.urg;
    for (let m = MS; m < N; m++) ext[m] = drive;
    return { bearing, dist };
  }
  _moveBody(dt, noiseMul) {
    const br = this.brain, hl = br.hzL, hr = br.hzR, tot = hl + hr;
    let vmax = 105; if (this.health < 0.35) vmax *= 0.7; if (this.rain > 0) vmax *= 0.85; if (this.drunk > 0.3) vmax *= 0.85;
    const v = vmax * Math.min(1, tot / 80);                       // 40 Hz de media = velocidad maxima
    const sig = (hr - hl) / (tot + 12) * 2.2;                     // giro: diferencia relativa entre ruedas
    this.tb += (sig - this.tb) * dt / 15;
    this.ang += (sig - this.tb) * P.turn * dt;
    this.ang += ((this.rnd() + this.rnd() + this.rnd() - 1.5) * 2) * (P.wander + 2.2 * this.drunk) * noiseMul * Math.sqrt(dt);
    let nx = this.x + Math.cos(this.ang) * v * dt, ny = this.y + Math.sin(this.ang) * v * dt, hit = false;
    nx = Math.max(4, Math.min(WW - 4, nx)); ny = Math.max(4, Math.min(WH - 4, ny));
    for (const r of buildings) {
      const f = 3.5;
      if (nx > r.x0 - f && nx < r.x1 + f && ny > r.y0 - f && ny < r.y1 + f) {
        const dl = nx - (r.x0 - f), dr = (r.x1 + f) - nx, dtp = ny - (r.y0 - f), db = (r.y1 + f) - ny, m = Math.min(dl, dr, dtp, db);
        if (m === dl) nx = r.x0 - f; else if (m === dr) nx = r.x1 + f; else if (m === dtp) ny = r.y0 - f; else ny = r.y1 + f;
        hit = true;
      }
    }
    if (hit) br.dop -= 0.012;
    this.x = nx; this.y = ny; this.vNorm = v / 105; this.walkPhase += v * dt * 0.35;
  }
  _carHit() {
    for (const c of this.cars) {
      const r = this.carRect(c);
      if (this.x > r.x0 - 1.5 && this.x < r.x1 + 1.5 && this.y > r.y0 - 1.5 && this.y < r.y1 + 1.5 && c.v > 30) {
        this.stats.atropellos++; this.stats.caidas++;
        const px = c.h ? c.dir * 26 : 0, py = c.h ? 0 : c.dir * 26;
        this.x = Math.max(4, Math.min(WW - 4, this.x + px)); this.y = Math.max(4, Math.min(WH - 4, this.y + py));
        this._hurt(0.3 + c.v * 0.002, 6, '🚗 ¡Un coche la atropella! Sale volando.', 'mal');
        c.v *= 0.2; return true;
      }
    }
    return false;
  }
  /* ----- un paso de 10 ms de vida (cerebro incluido) ----- */
  tick() {
    const dt = 0.01, br = this.brain;
    this.t += dt;
    const actNow = this.mode === 'doing' && this.cur ? this.cur.act : '';
    this._needs(dt, actNow);
    this._carsStep(dt); this._swatStep(dt);
    this._randomEvents(dt, this.mode === 'going');
    if (br.dop > 2) br.dop = 2; else if (br.dop < -1) br.dop = -1;

    if (this.stun > 0) {            // tirada en el suelo
      this.stun -= dt; this.vNorm = 0;
      this.brain.ext.fill(0); this.brain.ext[16] = 14;
      for (let k = 0; k < 10; k++) br.step();
      if (this.stun <= 0) { this.fall = false; this.log('🙂 Se levanta, sacudiéndose.'); }
      return;
    }
    if (this.mode === 'idle') {
      const ch = this._choose(); this._startAct(ch.act);
    }
    if (this.mode === 'doing') {
      this.timer -= dt; this.vNorm = 0;
      br.ext.fill(0); for (let m = MS; m < N; m++) br.ext[m] = 0;
      for (let k = 0; k < 10; k++) br.step();
      if (this.timer <= 0) {
        if (this.cur.item) { this.cur = null; this.mode = 'idle'; this.hidden = false; }
        else { this._finishAct(); const b = this.cur.dest.place ? placeOf[this.cur.dest.place] : null; if (b) { this.x = b.door.x; this.y = b.door.y; } this.hidden = false; this.mode = 'idle'; this.cur = null; }
      }
      return;
    }
    // mode === 'going'
    const wp = this.ri < this.route.length ? this.route[this.ri] : this.cur.dest;
    const final = this.ri >= this.route.length - 1;
    const goal = final ? this.cur.dest : wp;
    const info = this._sense(goal);
    for (let k = 0; k < 10; k++) br.step();
    this._moveBody(dt, 1);
    if (this._carHit()) return;
    // recompensa por acercarse
    if (this.prevD != null) { const delta = this.prevD - info.dist; if (Math.abs(delta) < 20) br.dop += P.shape * delta; }
    this.prevD = info.dist;
    // progreso / atasco
    if (info.dist < this.bestD - 0.5) { this.bestD = info.dist; this.noProg = 0; } else this.noProg += dt;
    if (this.noProg > 7 && !this._shook) { this._shook = true; this.ang = Math.atan2(goal.y - this.y, goal.x - this.x) + (this.rnd() - 0.5) * 1.2; this.brain.dop -= 0.3; }
    if (this.noProg < 1) this._shook = false;
    if (this.noProg > 18) { this.stats.atascos = (this.stats.atascos || 0) + 1; this.noProg = 0; this.bestD = 1e9; this.prevD = null; this.route = route({ x: this.x, y: this.y }, this.cur.dest); this.ri = 0; }
    const arrive = final ? (this.cur.dest.item ? 14 : 16) : 24;
    if (info.dist < arrive) {
      br.dop += final ? 1 : 0.25;
      this.bestD = 1e9; this.prevD = null; this.noProg = 0;
      if (!final) { this.ri++; }
      else this._arrive();
      return;
    }
    // cambia de idea a veces
    if (this.t - this.lastEval > 3) {
      this.lastEval = this.t;
      const ch = this._choose();
      if (ch.act !== this.cur.act) {
        const cur = this.evaluate()[this.cur.act];
        if (ch.u > cur + 0.3) { this.log('💭 Cambia de idea.'); this._startAct(ch.act); }
      }
    }
  }
  _arrive() {
    const d = this.cur.dest;
    if (d.item) {
      if (!this.items.includes(d.item)) { this.mode = 'idle'; this.cur = null; return; }
      this._consumeItem(d.item); this.mode = 'doing'; this.timer = 3; this.cur = { act: this.cur.act, dest: d, item: true }; this.hidden = false; return;
    }
    if (d.place && !this.isOpen(d.place)) {
      this.log('🔒 ' + (d.place === 'casa' ? 'La casa' : 'El ' + PLACE_INFO[d.place].name.toLowerCase()).replace('El tienda', 'La tienda').replace('El oficina', 'La oficina') + ' está cerrado. Se queda con las ganas.', 'aviso');
      this.cool[this.cur.act] = this.t + 70; this.habit[this.cur.act] -= 0.05; this.brain.dop -= 0.5;
      this.mode = 'idle'; this.cur = null; return;
    }
    this.mode = 'doing'; this.hidden = !!d.place;
    const A = ACTS[this.cur.act];
    this.timer = this.cur.act === 'dormir' ? Math.max(8, Math.min(52, this.needs.sueno * 55)) : (A.dur || 3);
    if (!d.place) this.timer = 4;
    if (d.place) this.log(A.icon + ' Entra ' + PLACE_INFO[d.place].in + '.');
  }
  /* ----- avance rapido (mientras la pagina estaba cerrada) ----- */
  fastForward(seconds) {
    const summary = { acts: {}, caidas: 0, atropellos: 0, desmayos: 0 };
    const startDay = this.day();
    if (this.mode === 'going' || this.mode === 'doing') { this.mode = 'idle'; this.cur = null; this.hidden = false; }
    this.stun = 0; this.fall = false; this.swats = []; this.items = this.items.filter(() => this.rnd() < 0.5);
    let rem = Math.min(seconds, DAY * 40), pend = null; const n0 = this.diary.length;
    const quiet = this.onLog; this.onLog = null;
    while (rem > 0) {
      const dt = 1; rem -= dt; this.t += dt;
      this._needs(dt, pend && pend.act === 'dormir' && this.t >= pend.start ? 'dormir' : '');
      this.drunk = Math.max(0, this.drunk - dt / 90);
      if (this.rain <= 0 && this.rnd() < dt / 900) { this.rain = 1; this.rainUntil = this.t + 50 + this.rnd() * 50; }
      else if (this.rain > 0 && this.t > this.rainUntil) this.rain = 0;
      if (!pend) {
        const ch = this._choose(), A = ACTS[ch.act], d = this._dest(ch.act);
        this.cur = { act: ch.act, dest: d };
        const trav = routeLen(route({ x: this.x, y: this.y }, d)) / 90;
        const dur = ch.act === 'dormir' ? Math.max(8, Math.min(52, this.needs.sueno * 55)) : (A.dur || 4);
        if (d.place && !this.isOpen(d.place)) { this.cool[ch.act] = this.t + 70; this.habit[ch.act] -= 0.05; pend = null; this.t += trav * 0.5; rem -= trav * 0.5; continue; }
        pend = { act: ch.act, dest: d, start: this.t + trav, end: this.t + trav + dur };
        // sucesos durante el trayecto
        if (this.rnd() < trav / 450 * (1 + 5 * this.drunk)) { this.health -= 0.08; summary.caidas++; }
        if (this.rnd() < trav / 2600) { this.health -= 0.35; summary.atropellos++; summary.caidas++; }
        if (this.rnd() < trav / 800) this.money += 4;
        if (this.health <= 0) { this.health = 0.35; this.money = Math.max(0, this.money - 10); summary.desmayos++; }
      } else if (this.t >= pend.end) {
        this.cur = { act: pend.act, dest: pend.dest };
        if (pend.dest.item) { const it = pend.dest.item; if (this.items.includes(it)) this._consumeItem(it); }
        else this._finishAct();
        summary.acts[pend.act] = (summary.acts[pend.act] || 0) + 1;
        if (pend.dest.place) { const b = placeOf[pend.dest.place]; this.x = b.door.x; this.y = b.door.y; } else { this.x = pend.dest.x; this.y = pend.dest.y; }
        pend = null; this.cur = null;
      }
    }
    this.onLog = quiet;
    this.mode = 'idle'; this.cur = null;
    if (this.health <= 0) this.health = 0.3;
    // el diario del avance rapido se resume
    this.diary.length = n0;
    return Object.assign(summary, { dias: this.day() - startDay });
  }
  /* ----- guardado ----- */
  save() {
    return {
      seed: this.seed, t: this.t, needs: this.needs, money: this.money, health: this.health, drunk: this.drunk, habit: this.habit,
      x: this.x, y: this.y, ang: this.ang, diary: this.diary.slice(-60), stats: this.stats, items: this.items, rain: this.rain, rainUntil: this.rainUntil
    };
  }
  load(s) {
    if (!s) return;
    this.t = s.t; Object.assign(this.needs, s.needs); this.money = s.money; this.health = s.health; this.drunk = s.drunk || 0;
    Object.assign(this.habit, s.habit); this.x = s.x; this.y = s.y; this.ang = s.ang; this.diary = s.diary || []; this.stats = Object.assign(this.stats, s.stats);
    this.items = s.items || []; this.rain = s.rain || 0; this.rainUntil = s.rainUntil || 0; this.mode = 'idle'; this.cur = null;
  }
}

const api = { Life, WW, WH, COLS, ROWS, BW, BH, RD, blocks, buildings, vx, hy, segs, nodes, placeOf, PLACE_INFO, ACTS, ACT_NAMES, ITEM_ICON, DAY, route, routeLen, project };
if (typeof module !== 'undefined' && module.exports) module.exports = api;
else root.Mosca = api;
})(typeof window !== 'undefined' ? window : globalThis);
