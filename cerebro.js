/* CEREBRO — red de neuronas con picos hecha desde cero (sin librerias).
 *  - Neuronas de Izhikevich (excitadoras e inhibidoras), paso de 1 ms
 *  - Conectividad dispersa con sesgo espacial
 *  - Plasticidad STDP con traza de elegibilidad modulada por dopamina (R-STDP)
 *  - Homeostasis (ganancia por neurona hacia una frecuencia objetivo)
 *  - Cuerpo minimo: ojos, olfato, hambre, gusto -> dos ruedas
 * Funciona en el navegador y en node (para pruebas).
 */
(function (root) {
'use strict';

function mulberry32(a) {
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

/* ---------- parametros ---------- */
const NS = 21;          // sensoriales
const NC = 960;         // corteza (80% E / 20% I)
const NM = 32;          // motoras (16 izq + 16 der)
const N = NS + NC + NM;
const CS = NS, CE = NS + NC;          // rango de corteza
const MS = CE;                        // inicio motoras

const P = {
  K: 40,                // sinapsis salientes por neurona cortical
  lambda: 0.55,         // alcance espacial de las conexiones
  wE: 5.5, wI: 9.0,     // escala de pesos
  wS: 6.0,              // sensorial -> corteza
  wM: 3.2,              // corteza -> motora
  decay: 0.8,           // decaimiento de la corriente sinaptica por ms
  Ap: 1.0, Am: 1.05,    // STDP
  tauTrace: 20,         // ms
  lr: 0.002,           // aprendizaje por dopamina
  wMaxE: 12,
  targetE: 4, targetI: 7,
  noiseE: 3.2, noiseI: 2.2,
  drive: 3.0, driveHunger: 5.0,   // impulso motor basal
  wWallReflex: 11.0, wFoodReflex: 1.2,  // reflejos innatos
  floorFrac: 0.7,                     // las sinapsis no bajan de este % de su valor innato
  scaling: 0.5,                       // fuerza del escalado sinaptico
  wander: 1.1,                        // ruido de rumbo (rad/s^0.5)
  pushPull: 0,                        // 0 = sin inhibicion cruzada (cerebro.html)
  turn: 5.0,                          // rad/s de giro con diferencia motora maxima
  shape: 0.08                     // dopamina por acercarse a la comida
};

class Brain {
  constructor(seed) {
    this.seed = (seed || 20241202) >>> 0;
    const r = mulberry32(this.seed);
    this.rnd = mulberry32(this.seed ^ 0x9e3779b9);
    this.N = N; this.NS = NS; this.NC = NC; this.NM = NM;
    this.t = 0;                              // ms de vida
    this.dop = 0;                            // dopamina
    this.lrScale = 1;                        // 0 = sin aprendizaje

    // tipos
    const inh = this.inh = new Uint8Array(N);
    for (let i = CS; i < CE; i++) if (r() < 0.2) inh[i] = 1;

    // posiciones 3D (para dibujar y para el sesgo espacial)
    const pos = this.pos = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      let x, y, z;
      if (i < CS) { x = -1.3 + (r() - 0.5) * 0.25; y = (r() - 0.5) * 1.1; z = (r() - 0.5) * 0.8; }
      else if (i >= MS) { x = 1.3 + (r() - 0.5) * 0.25; y = (r() - 0.5) * 0.7; z = (r() - 0.5) * 0.6; }
      else {
        do { x = (r() * 2 - 1); y = (r() * 2 - 1); z = (r() * 2 - 1); }
        while (x * x + y * y + z * z > 1);
        x *= 1.05; y *= 0.8; z *= 0.65;
      }
      pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z;
    }

    // parametros de Izhikevich
    const a = this.a = new Float32Array(N), b = this.b = new Float32Array(N),
          c = this.c = new Float32Array(N), d = this.d = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      const q = r();
      if (inh[i]) { a[i] = 0.02 + 0.08 * q; b[i] = 0.25 - 0.05 * q; c[i] = -65; d[i] = 2; }
      else { a[i] = 0.02; b[i] = 0.2; c[i] = -65 + 15 * q * q; d[i] = 8 - 6 * q * q; }
    }
    this.v = new Float32Array(N).fill(-65);
    this.u = new Float32Array(N);
    for (let i = 0; i < N; i++) this.u[i] = b[i] * this.v[i];
    this.Isy = new Float32Array(N);
    this.ext = new Float32Array(N);          // corriente externa (sentidos)
    this.gain = new Float32Array(N).fill(1); // homeostasis
    this.xtr = new Float32Array(N);          // traza de picos
    this.cnt = new Float32Array(N);          // picos en la ventana actual
    this.flash = new Float32Array(N);        // para dibujar
    this.rate = new Float32Array(N);         // Hz (ultimo segundo)

    this._buildConnectome(r);

    // salida motora
    this.mL = 0; this.mR = 0; this._hot = 0; this.dopBase = 0; this.resets = 0; this.meanE = 0;
    this.outL = 0; this.outR = 0; this.hzL = 0; this.hzR = 0;
    this.spikesPerSec = 0; this._spk = 0;

    // registro de picos para el raster (anillo)
    this.RB = 24000;
    this.rbT = new Int32Array(this.RB); this.rbN = new Int16Array(this.RB);
    this.rbHead = 0;
    this.stepCount = 0;
  }

  _buildConnectome(r) {
    const pos = this.pos, inh = this.inh;
    const extras = new Array(N); for (let i = 0; i < N; i++) extras[i] = null;
    // cada neurona motora recibe 40 excitadoras + 10 inhibidoras de la corteza
    const excIdx = [], inhIdx = [];
    for (let i = CS; i < CE; i++) (inh[i] ? inhIdx : excIdx).push(i);
    for (let m = MS; m < N; m++) {
      for (let k = 0; k < 40; k++) { const p = excIdx[(r() * excIdx.length) | 0]; (extras[p] || (extras[p] = [])).push([m, 1]); }
      for (let k = 0; k < 10; k++) { const p = inhIdx[(r() * inhIdx.length) | 0]; (extras[p] || (extras[p] = [])).push([m, -1]); }
    }
    const pre = [], post = [], w = [], plastic = [];
    const outPtr = new Int32Array(N + 1);
    const lam = P.lambda;
    const near = (i) => {                 // objetivo cortical con sesgo espacial
      for (let tries = 0; tries < 60; tries++) {
        const j = CS + ((r() * NC) | 0);
        const dx = pos[i * 3] - pos[j * 3], dy = pos[i * 3 + 1] - pos[j * 3 + 1], dz = pos[i * 3 + 2] - pos[j * 3 + 2];
        const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
        if (r() < Math.exp(-dist / lam)) return j;
      }
      return CS + ((r() * NC) | 0);
    };
    for (let i = 0; i < N; i++) {
      outPtr[i] = pre.length;
      if (i < CS) {                       // sensorial -> corteza
        for (let k = 0; k < 40; k++) {
          const j = CS + ((r() * NC) | 0);
          pre.push(i); post.push(j);
          w.push(inh[j] ? P.wS * 0.5 * (0.4 + 0.6 * r()) : P.wS * (0.3 + 0.7 * r()));
          plastic.push(inh[j] ? 0 : 1);
        }
        // reflejos innatos sensor -> motor (arco reflejo directo)
        // grupo L = girar a la izquierda, grupo R = girar a la derecha
        let grp = -1, wr = 0, pl = 0;
        if (i < 7) { const sd = i - 3; grp = sd > 0 ? 1 : sd < 0 ? 0 : (r() < 0.5 ? 0 : 1); wr = P.wFoodReflex; pl = 1; }
        else if (i < 14) { const sd = i - 10; grp = sd > 0 ? 0 : 1; wr = P.wWallReflex; pl = 0; }
        else if (i < 16) { grp = i === 14 ? 0 : 1; wr = P.wFoodReflex; pl = 1; }
        if (grp >= 0) for (let k = 0; k < 12; k++) {
          const m = MS + grp * 16 + ((r() * 16) | 0);
          pre.push(i); post.push(m); w.push(wr * (0.6 + 0.8 * r())); plastic.push(pl);
        }
        // empuje-tirón: el mismo estímulo frena el grupo contrario (evita que las dos ruedas saturen)
        if (grp >= 0 && P.pushPull > 0) for (let k = 0; k < 12; k++) {
          const m = MS + (1 - grp) * 16 + ((r() * 16) | 0);
          pre.push(i); post.push(m); w.push(-wr * P.pushPull * (0.6 + 0.8 * r())); plastic.push(0);
        }
      } else if (i < CE) {
        const isI = inh[i];
        const used = new Set();
        for (let k = 0; k < P.K; k++) {
          const j = near(i);
          if (j === i || used.has(j)) continue;
          used.add(j);
          pre.push(i); post.push(j);
          if (isI) { w.push(-P.wI * (0.4 + 0.6 * r())); plastic.push(0); }
          else { w.push(P.wE * (0.2 + 0.8 * r())); plastic.push(inh[j] ? 0 : 1); }
        }
        if (extras[i]) for (const [m, sg] of extras[i]) {
          pre.push(i); post.push(m);
          if (sg > 0) { w.push(P.wM * (0.3 + 0.7 * r())); plastic.push(1); }
          else { w.push(-P.wI * 0.5 * (0.4 + 0.6 * r())); plastic.push(0); }
        }
      }
    }
    outPtr[N] = pre.length;
    const E = this.E = pre.length;
    this.pre = Int16Array.from(pre); this.post = Int16Array.from(post);
    this.w = Float32Array.from(w); this.plastic = Uint8Array.from(plastic);
    this.w0 = Float32Array.from(w);
    this.outPtr = outPtr;
    this.elig = new Float32Array(E);
    // indice de entrada (solo plasticas) -> ids de arista
    const cntIn = new Int32Array(N + 1);
    for (let e = 0; e < E; e++) if (plastic[e]) cntIn[post[e] + 1]++;
    for (let i = 0; i < N; i++) cntIn[i + 1] += cntIn[i];
    this.inPtr = cntIn;
    this.inEdge = new Int32Array(cntIn[N]);
    const fill = cntIn.slice(0, N);
    for (let e = 0; e < E; e++) if (plastic[e]) this.inEdge[fill[post[e]]++] = e;
    const pl = []; for (let e = 0; e < E; e++) if (plastic[e]) pl.push(e);
    this.plList = Int32Array.from(pl);
    // suma objetivo de pesos de entrada plasticos por neurona (escalado sinaptico)
    this.sumT = new Float32Array(N);
    for (let i = 0; i < N; i++) { let sm = 0; for (let k = this.inPtr[i]; k < this.inPtr[i + 1]; k++) sm += this.w[this.inEdge[k]]; this.sumT[i] = sm; }
  }

  /* un paso de 1 ms */
  step() {
    const v = this.v, u = this.u, a = this.a, b = this.b, c = this.c, d = this.d,
          Isy = this.Isy, ext = this.ext, gain = this.gain, xtr = this.xtr,
          inh = this.inh, outPtr = this.outPtr, post = this.post, pre = this.pre,
          w = this.w, plastic = this.plastic, elig = this.elig,
          inPtr = this.inPtr, inEdge = this.inEdge, cnt = this.cnt, flash = this.flash,
          rnd = this.rnd;
    const dec = P.decay, trd = Math.exp(-1 / P.tauTrace), Ap = P.Ap, Am = P.Am;
    const learn = this.lrScale > 0;
    const t = this.t;
    let mspk = 0, lspk = 0, rspk = 0;

    for (let i = 0; i < N; i++) {
      const g = (i >= CS && i < CE) ? gain[i] : 1;
      const noise = ((rnd() + rnd() + rnd() - 1.5) * 2) * (inh[i] ? P.noiseI : P.noiseE);
      let I = ext[i] + g * Isy[i] + noise;
      if (I > 70) I = 70; else if (I < -70) I = -70;          // evita desbordes numericos
      Isy[i] *= dec;
      if (Isy[i] > 120) Isy[i] = 120; else if (Isy[i] < -120) Isy[i] = -120;
      let vv = v[i], uu = u[i];
      vv += 0.5 * (0.04 * vv * vv + 5 * vv + 140 - uu + I);
      vv += 0.5 * (0.04 * vv * vv + 5 * vv + 140 - uu + I);
      uu += a[i] * (b[i] * vv - uu);
      if (!(vv > -130)) vv = -130;                             // tambien atrapa NaN
      if (!(uu > -80 && uu < 300)) uu = b[i] * vv;
      xtr[i] *= trd;
      flash[i] *= 0.9;
      if (vv >= 30) {
        vv = c[i]; uu += d[i];
        cnt[i]++; flash[i] = 1; mspk++;
        if (i >= MS) { if (i < MS + 16) lspk++; else rspk++; }
        // registro
        const h = this.rbHead; this.rbT[h] = this.stepCount; this.rbN[h] = i;
        this.rbHead = (h + 1) % this.RB;
        // propagacion
        const s0 = outPtr[i], s1 = outPtr[i + 1];
        for (let e = s0; e < s1; e++) {
          const j = post[e];
          Isy[j] += w[e];
          if (learn && plastic[e]) elig[e] -= Am * xtr[j];
        }
        if (learn) {
          const q0 = inPtr[i], q1 = inPtr[i + 1];
          for (let k = q0; k < q1; k++) { const e = inEdge[k]; elig[e] += Ap * xtr[pre[e]]; }
        }
        xtr[i] += 1;
      }
      v[i] = vv; u[i] = uu;
    }
    this.mL = this.mL * 0.99 + lspk;
    this.mR = this.mR * 0.99 + rspk;
    this._spk += mspk;
    this.dop *= 0.995;
    this.dopBase += (this.dop - this.dopBase) * 0.00005;   // linea base lenta (~20 s)
    this.t++; this.stepCount++;

    // cada 10 ms: aprendizaje
    const dEff = this.dop;
    if (learn && (this.stepCount % 10) === 0 && Math.abs(dEff) > 1e-4) {
      const pl = this.plList, k = P.lr * this.lrScale * dEff, wmax = P.wMaxE;
      for (let n = 0; n < pl.length; n++) {
        const e = pl[n];
        const dl = k * elig[e], we = w[e];
        // limites suaves: crecer cuesta mas cuanto mas fuerte es la sinapsis
        let nw = dl > 0 ? we + dl * (1 - we / wmax) : we + dl * (0.15 + we / wmax);
        const fl = this.w0[e] * P.floorFrac;
        if (nw < fl) nw = fl; else if (nw > wmax) nw = wmax;
        w[e] = nw;
      }
    }
    if (learn && (this.stepCount % 10) === 0) {
      const pl = this.plList;
      for (let n = 0; n < pl.length; n++) elig[pl[n]] *= 0.99;
    }
    // cada 1 s: homeostasis y tasas
    if ((this.stepCount % 1000) === 0) {
      for (let i = 0; i < N; i++) {
        this.rate[i] = cnt[i];
        if (i >= CS && i < CE) {
          const tgt = inh[i] ? P.targetI : P.targetE;
          let gg = gain[i] * (1 + 0.12 * (tgt - cnt[i]) / (tgt + cnt[i] + 1));
          gain[i] = gg < 0.1 ? 0.1 : gg > 3 ? 3 : gg;
        }
        cnt[i] = 0;
      }
      this.spikesPerSec = this._spk; this._spk = 0;
      // proteccion anti-crisis: si la corteza se sobreexcita varios segundos seguidos,
      // se reducen los pesos (como el reajuste sinaptico del sueno)
      let se = 0, ne = 0;
      for (let i = CS; i < CE; i++) if (!inh[i]) { se += this.rate[i]; ne++; }
      this.meanE = se / ne;
      if (this.meanE > 13) {
        if (++this._hot >= 2) {
          for (let n = 0; n < this.plList.length; n++) w[this.plList[n]] *= 0.85;
          for (let i = CS; i < CE; i++) gain[i] *= 0.7;
          this.resets++; this._hot = 0;
        }
      } else this._hot = 0;
      if (learn) {  // escalado sinaptico: cada neurona conserva su peso total de entrada
        for (let i = CS; i < N; i++) {
          const q0 = inPtr[i], q1 = inPtr[i + 1];
          if (q1 === q0) continue;
          let sm = 0; for (let k = q0; k < q1; k++) sm += w[inEdge[k]];
          if (sm <= 0) continue;
          const f = 1 + P.scaling * (this.sumT[i] / sm - 1);
          for (let k = q0; k < q1; k++) w[inEdge[k]] *= f;
        }
      }
    }
    // salida motora normalizada (0..1)
    this.hzL = this.mL * 10 / 16; this.hzR = this.mR * 10 / 16;      // frecuencias reales (sin tope)
    this.outL = Math.min(1, this.mL * 10 / 16 / 40);
    this.outR = Math.min(1, this.mR * 10 / 16 / 40);
  }

  /* guardado compacto (1 byte por sinapsis plastica): para apps que guardan en localStorage */
  saveCompact() {
    const enc = (u8) => { let s = ''; for (let i = 0; i < u8.length; i += 8192) s += String.fromCharCode.apply(null, u8.subarray(i, i + 8192)); return btoa(s); };
    const pl = this.plList, a = new Uint8Array(pl.length), g = new Uint8Array(N);
    for (let i = 0; i < pl.length; i++) a[i] = Math.max(0, Math.min(255, Math.round(this.w[pl[i]] / 15 * 255)));
    for (let i = 0; i < N; i++) g[i] = Math.round(Math.min(3, this.gain[i]) / 3 * 255);
    return { seed: this.seed, t: this.t, p: enc(a), g: enc(g) };
  }
  loadCompact(s) {
    if (!s || s.seed !== this.seed || !s.p) return false;
    const dec = (str) => { const bin = atob(str), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u; };
    const a = dec(s.p), g = dec(s.g), pl = this.plList;
    if (a.length !== pl.length || g.length !== N) return false;
    for (let i = 0; i < pl.length; i++) this.w[pl[i]] = a[i] / 255 * 15;
    for (let i = 0; i < N; i++) this.gain[i] = Math.max(0.1, g[i] / 255 * 3);
    this.t = s.t || 0; return true;
  }

  /* serializacion (la topologia se regenera con la semilla) */
  save() {
    const enc = (f) => { const u8 = new Uint8Array(f.buffer, f.byteOffset, f.byteLength); let s = ''; for (let i = 0; i < u8.length; i += 8192) s += String.fromCharCode.apply(null, u8.subarray(i, i + 8192)); return btoa(s); };
    return { seed: this.seed, t: this.t, w: enc(this.w), g: enc(this.gain) };
  }
  load(s) {
    const dec = (str, target) => { const bin = atob(str); const u8 = new Uint8Array(target.buffer, target.byteOffset, target.byteLength); if (bin.length !== u8.length) return false; for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i); return true; };
    if (!s || s.seed !== this.seed) return false;
    const ok = dec(s.w, this.w) && dec(s.g, this.gain);
    this.t = s.t || 0;
    return ok;
  }
}

/* ---------- cuerpo y entorno minimo (una caja con comida) ---------- */
const RAYS = 7, FOV = 120 * Math.PI / 180, RAYLEN = 340, WALLLEN = 170;
class Body {
  constructor(brain, seed) {
    this.brain = brain;
    this.rnd = mulberry32((seed || 1) ^ 0x51ed270b);
    this.size = 600;
    this.foodR = 11;
    this.food = [];
    this.x = 300; this.y = 300; this.ang = this.rnd() * 6.283;
    this.energy = 0.7;
    this.age = 0;            // segundos de vida
    this.eaten = 0;
    this.taste = 0;
    this.lastEatAge = 0;
    this.prevD = null;
    this.maxFood = 7;
    this.state = 'explora';
    this.vNorm = 0; this.tb = 0;
    this.events = [];        // eventos para la interfaz
    this.log = [];
    for (let i = 0; i < this.maxFood; i++) this._spawn();
  }
  _spawn() {
    for (let k = 0; k < 40; k++) {
      const x = 40 + this.rnd() * (this.size - 80), y = 40 + this.rnd() * (this.size - 80);
      if (Math.hypot(x - this.x, y - this.y) > 120) { this.food.push({ x, y }); return; }
    }
    this.food.push({ x: 60, y: 60 });
  }
  addFood(x, y) {
    if (this.food.length >= 12) this.food.shift();
    this.food.push({ x: Math.max(20, Math.min(this.size - 20, x)), y: Math.max(20, Math.min(this.size - 20, y)) });
  }
  _wallDist(ang) {
    const cx = Math.cos(ang), sy = Math.sin(ang);
    let t = 1e9;
    if (cx > 1e-6) t = Math.min(t, (this.size - this.x) / cx); else if (cx < -1e-6) t = Math.min(t, -this.x / cx);
    if (sy > 1e-6) t = Math.min(t, (this.size - this.y) / sy); else if (sy < -1e-6) t = Math.min(t, -this.y / sy);
    return t;
  }
  sense() {
    const ext = this.brain.ext; ext.fill(0);
    const G = 17;
    for (let r = 0; r < RAYS; r++) {
      const off = (r / (RAYS - 1) - 0.5) * FOV;
      const ang = this.ang + off, cx = Math.cos(ang), sy = Math.sin(ang);
      let best = 0;
      for (const f of this.food) {
        const dx = f.x - this.x, dy = f.y - this.y;
        const tt = dx * cx + dy * sy;
        if (tt > 0 && tt < RAYLEN) {
          const perp = Math.abs(-dx * sy + dy * cx);
          if (perp < this.foodR + 0.17 * tt) best = Math.max(best, 1 - tt / RAYLEN);
        }
      }
      ext[r] = G * best;
      const wd = this._wallDist(ang);
      ext[RAYS + r] = G * Math.max(0, 1 - wd / WALLLEN);
    }
    // olfato (dos antenas)
    for (let s = 0; s < 2; s++) {
      const ang = this.ang + (s === 0 ? -0.7 : 0.7);
      const ax = this.x + Math.cos(ang) * 12, ay = this.y + Math.sin(ang) * 12;
      let sum = 0;
      for (const f of this.food) sum += Math.exp(-Math.hypot(f.x - ax, f.y - ay) / 160);
      ext[14 + s] = G * Math.min(1, sum * 0.9);
    }
    const hunger = Math.max(0, 1 - this.energy);
    ext[16] = 14 * hunger; ext[17] = 14 * hunger * hunger;
    ext[18] = 20 * this.taste;
    ext[19] = 4 * this.brain.outL; ext[20] = 4 * this.brain.outR;     // copia eferente
    // impulso locomotor basal (explorar), mayor con hambre
    const drive = P.drive + P.driveHunger * hunger;
    for (let m = MS; m < N; m++) ext[m] = drive;
  }
  /* avanza 10 ms de vida: sentir, 10 pasos de cerebro, mover */
  tick() {
    const br = this.brain, dt = 0.01;
    this.sense();
    for (let k = 0; k < 10; k++) br.step();
    const L = br.outL, R = br.outR;
    const weak = this.energy < 0.05 ? 0.75 : 1;
    const vmax = 75 * weak;
    const v = vmax * (L + R) * 0.5;
    this.tb += ((R - L) - this.tb) * dt / 15;      // adaptacion: se cancela el sesgo de giro sostenido
    this.ang += ((R - L) - this.tb) * P.turn * dt;
    this.ang += ((this.rnd() + this.rnd() + this.rnd() - 1.5) * 2) * P.wander * Math.sqrt(dt);
    let nx = this.x + Math.cos(this.ang) * v * dt, ny = this.y + Math.sin(this.ang) * v * dt;
    let hit = false;
    if (nx < 6) { nx = 6; hit = true; } if (nx > this.size - 6) { nx = this.size - 6; hit = true; }
    if (ny < 6) { ny = 6; hit = true; } if (ny > this.size - 6) { ny = this.size - 6; hit = true; }
    this.x = nx; this.y = ny;
    this.vNorm = v / 75;
    if (hit) {                       // golpe: rebote hacia dentro y un poco de dolor
      br.dop -= 0.015;
      this.ang = Math.atan2(this.size / 2 - this.y, this.size / 2 - this.x) + (this.rnd() - 0.5) * 1.6;
    }
    // energia
    this.energy -= (0.0035 + 0.0045 * this.vNorm) * dt;
    if (this.energy < 0) this.energy = 0;
    this.age += dt;
    this.taste *= 0.98;
    // comida: acercarse da un poco de dopamina; comer da mucha
    let nd = 1e9, ni = -1;
    for (let i = 0; i < this.food.length; i++) {
      const dd = Math.hypot(this.food[i].x - this.x, this.food[i].y - this.y);
      if (dd < nd) { nd = dd; ni = i; }
    }
    if (this.prevD != null && nd < 1e8) {
      const delta = this.prevD - nd;
      if (Math.abs(delta) < 20) br.dop += P.shape * delta;
    }
    this.prevD = nd;
    if (ni >= 0 && nd < this.foodR + 10) {
      this.food.splice(ni, 1);
      this.energy = Math.min(1, this.energy + 0.3);
      this.eaten++; this.taste = 1; br.dop += 1.0;
      this.lastEatAge = this.age; this.prevD = null;
      this.events.push({ type: 'eat', age: this.age });
    }
    while (this.food.length < this.maxFood) this._spawn();
    if (br.dop > 2) br.dop = 2; else if (br.dop < -1) br.dop = -1;
    // estado de animo (descriptivo)
    let fvis = 0; for (let r = 0; r < RAYS; r++) fvis = Math.max(fvis, br.ext[r]);
    this.state = this.energy < 0.15 ? 'muy hambriento' : this.taste > 0.3 ? 'comiendo' :
      fvis > 6 ? 've comida' : this.energy < 0.4 ? 'busca comida' : this.vNorm < 0.08 ? 'quieto' : 'explora';
  }
  save() { return { age: this.age, eaten: this.eaten, energy: this.energy }; }
  load(s) { if (!s) return; this.age = s.age || 0; this.eaten = s.eaten || 0; this.energy = s.energy == null ? 0.7 : Math.max(0.3, s.energy); }
}

const api = { Brain, Body, P, N, NS, NC, NM, CS, CE, MS, RAYS, mulberry32 };
if (typeof module !== 'undefined' && module.exports) module.exports = api;
else root.Cerebro = api;
})(typeof window !== 'undefined' ? window : globalThis);
