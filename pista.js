/* Pista: rutas, obstaculos, fisica del auto y dibujo en perspectiva. Se dibuja al doble de resolucion que el resto (Q). */
'use strict';
const SL = 200,
  R = 1100,
  ZP = 1500,
  ND = 122,
  VM = 9400,
  INI = 375,
  META = 390; /* 6:15 y 6:30 en minutos */
let Q = 1,
  KX = 80,
  HP = 140,
  BB = 0.07;
/* las curvas y pendientes vienen de trazado.js. k = tipo de suelo: 0 ciudad, 1 campo, 2 montaña con quebrada, 3 cerro seco, 4 barrio, 5 embalse, 6 camino de tierra; c = curva, h = altura de las lomas, s = subida pareja */
const RUTAS = [
  {
    n: 2700,
    tr: [
      { a: 0, nm: 'Parcelas del Cactus', k: 1, c: 1.7, f: 105, h: 0.8 },
      { a: 0.095, nm: 'Av. Curva Loca', k: 3, c: 8, f: 40, h: 1.2, s: 0.004 },
      { a: 0.32, nm: 'Ruta del Cóndor', k: 1, c: 1.3, f: 160, h: 1.1 },
      { a: 0.62, nm: 'Barrio Bravo', k: 4, c: 4.6, f: 50, h: 0.6 },
      { a: 0.82, nm: 'Av. Paltas', k: 0, c: 1.8, f: 90, h: 0.7 },
    ],
  },
  {
    n: 4200,
    tr: [
      { a: 0, nm: 'Ciudad', k: 0, c: 1.7, f: 110, h: 0.7 },
      { a: 0.15, nm: 'Valle Lechuga', k: 1, c: 2.6, f: 95, h: 1.1 },
      { a: 0.34, nm: 'Embalse', k: 5, c: 3.6, f: 75, h: 0.9, s: 0.003 },
      { a: 0.56, nm: 'Cuesta del Zorro', k: 2, c: 6.5, f: 50, h: 1.2, s: 0.012 },
      { a: 0.76, nm: 'Camino de Tierra', k: 6, c: 5, f: 62, h: 1.4, s: 0.009 },
    ],
  },
];
/* pared de cerro a cada lado (izquierda, derecha), en anchos de pista */
const PARED = { 2: [1.5, 0], 3: [0.55, 0.35], 5: [1.05, 0], 6: [1.1, 0.42] };
const PAL = [
    '#625f80',
    '#5b5878',
    '#726e8c',
    '#fff6ee',
    '#ffc93d',
    '#e0463f',
    '#fff6ee',
    '#a7a2c4',
    '#9893b8',
    '#74b04a',
    '#67a545',
    '#ffe98a',
    '#d3a874',
    '#c39660',
    '#c98f6c',
    '#bd8365',
    '#e3b48c',
    '#8a6fa0',
    '#7f679a',
    '#9ac355',
    '#5c9440',
    '#6f6570',
    '#686069',
    '#231c3a',
    '#57526a',
    '#504b62',
    '#8d8496',
    '#81788c',
    '#4a8fd0',
    '#4286c6',
    '#d8f2ff',
    '#d9b890',
    '#c9a078',
    '#bf956d',
    '#a67d5a',
  ].map(rgb),
  NC = PAL.length,
  NF = 20,
  NL = 4,
  LUT = new Uint32Array(NC * NF * NL);
let img,
  buf,
  offA = new Float32Array(ND + 2);
const LETRERO = {
  'Av. Curva Loca': 's5',
  'Ruta del Cóndor': 's6',
  'Av. Paltas': 's7',
  'Barrio Bravo': 's8',
  'Valle Lechuga': 's2',
  Embalse: 's10',
  'Cuesta del Zorro': 's3',
  'Camino de Tierra': 's11',
};
function drive(up) {
  const RT = RUTAS[up ? 1 : 0],
    n = RT.n,
    seg = [],
    tr = RT.tr.map((t, i) => ({ ...t, i0: Math.round(t.a * n) })),
    zi = i => {
      let z = 0;
      while (z < tr.length - 1 && i >= tr[z + 1].i0) z++;
      return z;
    };
  let c = 0,
    e = 0,
    pl = 0,
    wl = 0,
    wr = 0;
  for (let i = 0; i < n + ND + 60; i++) {
    const z = zi(i),
      t = tr[z],
      ob = i > n - 10 ? 0 : (trazo(up, 'c', i) / 10) * clamp((i - 20) / 60) * clamp((n - 20 - i) / 60);
    c += (ob - c) * 0.25;
    /* loma: seno largo; la pendiente cambia de a poco para que los rasantes no tapen lo que viene */
    const quieto = i < 50 || i > n - 70,
      om = TAU / 150;
    pl += ((quieto ? 0 : (t.h || 0) * 0.4 * om * Math.cos(i * om * (1 + 0.35 * Math.sin(i / 410))) + trazo(up, 'p', i) / 1000) - pl) * 0.07;
    e += pl;
    const w = PARED[t.k] || [0, 0],
      q = 0.75 + 0.25 * Math.sin(i * 0.23) + 0.2 * Math.sin(i * 0.071);
    wl += ((i > n - 30 ? 0 : w[0] * q) - wl) * 0.12;
    wr += ((i > n - 30 ? 0 : w[1] * q) - wr) * 0.12;
    seg.push({ c, z, e, pl, wl, wr, sp: [] });
  }
  const D = {
    up,
    n,
    seg,
    tr,
    pos: 0,
    v: 0,
    px: 0.5,
    vx: 0,
    cars: [],
    next: 2.2,
    inv: 0,
    hit: 0,
    bg: 0,
    visor: 0,
    vis: 0,
    gl: 0,
    turbo: 0,
    fly: [],
    pop: [],
    told: {},
    done: 0,
    cd: 2.7,
    air: 0,
    vy: 0,
    der: 0,
    esc: 0,
    flash: 0,
    pol: 0,
    atr: 7,
    llu: 0,
    neb: 0,
    par_: [],
    imp: 9,
    tt: 0,
    rt: 0,
    rn: 0,
    gra: 0,
    par: mej('par'),
    rec: [],
    gh: fantasma(up),
    lim: ((n * SL) / VM / niv().vel) * (1.5 - 0.17 * Math.min(1, hard())) * niv().t,
    tm: 0,
  };
  const put = (i, t, x) => {
      i = Math.round(i);
      seg[i] && seg[i].sp.push({ t, x });
    },
    obj = (i, t, x, m) => {
      i = Math.round(i);
      if (seg[i] && !seg[i].hz && !seg[i].lomo && !seg[i].sem) {
        seg[i].hz = t;
        seg[i].hx = x;
        seg[i].mv = m || 0;
      }
    },
    lado = () => (rnd() < 0.5 ? -1 : 1);
  for (let i = 6; i < seg.length; i++) {
    const k = tr[seg[i].z].k,
      near = i > n - 60,
      c = seg[i].c;
    if (k === 0) {
      if (i % 10 === 0 && !near)
        for (const sd of [-1, 1]) put(i, ['ed1', 'ed2', 'ed3', 'ed4'][(i * 7 + (sd > 0 ? 3 : 0) + (i >> 4)) % 4], sd * rnd(2.75, 2.45));
      if (i % 20 === 4) {
        put(i, 'farol', -1.24);
        put(i, 'farolD', 1.24);
      }
      if (i % 30 === 14) put(i, 'palmera', lado() * 1.55);
    }
    if (k === 1) {
      if (i % 6 === 0) put(i, 'cerca', i % 12 ? 1.6 : -1.6);
      if (i % 8 === 0) put(i, rnd() < 0.55 ? 'alamo' : 'arbol', lado() * rnd(3.8, 1.95));
      if (i % 20 === 0) {
        const q = i / 10,
          T_ = TRAZO[up ? 1 : 0];
        if (rnd() < (+T_.i[q] || 0) / 3.4) put(i, 'casa', -2.6);
        if (rnd() < (+T_.d[q] || 0) / 3.4) put(i + 7, 'casa', 2.6);
      }
      if (i % 34 === 10) put(i, 'farol', -1.24);
      if (i % 90 === 40) put(i, 'fardo', lado() * 2);
    }
    if (k === 2) {
      if (i % 6 === 0 && i < n + 20) put(i, 'baranda', 1.4);
      if (i % 14 === 0) put(i, 'cactus', -rnd(2.1, 1.5));
      if (i % 19 === 3) put(i, 'roca', -rnd(1.8, 1.45));
    }
    if (k === 3) {
      if (i % 9 === 0) put(i, 'cactus', lado() * rnd(3, 1.6));
      if (i % 26 === 0) put(i, 'cerro', lado() * rnd(3.6, 2.7));
      if (i % 15 === 4) put(i, 'roca', lado() * rnd(2.4, 1.5));
      if (i % 30 === 8) put(i, 'farol', -1.24);
    }
    if (k === 5) {
      if (i % 6 === 0) put(i, 'baranda', 1.4);
      if (i % 11 === 0) put(i, 'roca', -rnd(2.1, 1.45));
      if (i % 23 === 7) put(i, 'penasco', rnd(4.6, 2.6));
      if (i % 17 === 3) put(i, 'roca', rnd(1.75, 1.6));
      if (i % 60 === 20) put(i, 'bote', rnd(4.2, 2.8));
      if (i % 40 === 9) put(i, 'cactus', -rnd(2.1, 1.6));
    }
    if (k === 6) {
      if (i % 13 === 0) put(i, 'roca', lado() * rnd(2, 1.4));
      if (i % 19 === 5) put(i, 'cactus', lado() * rnd(2, 1.5));
      if (i % 30 === 11) put(i, 'estaca', 1.2);
      if (i % 30 === 26) put(i, 'estaca', -1.2);
    }
    if (k === 4 && !near) {
      if (i % 9 === 0)
        for (const sd of [-1, 1]) put(i, ['bl1', 'bl2', 'muro1', 'muro2'][(i * 5 + (sd > 0 ? 1 : 0) + (i >> 3)) % 4], sd * rnd(2.2, 1.95));
      if (i % 26 === 6) put(i, 'farol', -1.24);
      if (i % 23 === 5) put(i, 'tambor', lado() * 1.35);
    }
    if (Math.abs(c) > 3 && i % 7 === 0 && i < n) put(i, c > 0 ? 'chevD' : 'chevI', c > 0 ? -1.35 : 1.35);
  }
  tr.forEach((t, j) => {
    if (j) put(t.i0 + 10, LETRERO[t.nm], 1.75);
  });
  /* atajos: una huella de tierra al costado, mas rapida pero con rocas */
  const ataja = (a, b, d) => {
    for (let i = a; i < b; i++) seg[i].at = d;
    for (let i = a - 4; i < b + 4; i++) seg[i].sp = seg[i].sp.filter(o => !(o.x * d > 0 && Math.abs(o.x) < 2.5));
    put(a - 32, 'sAt', d * 1.5);
    put(a - 2, 'sAt', d * 1.95);
    let w = rnd() < 0.5;
    for (let i = a + 34; i < b - 16; i += Math.round(42 * Math.max(1, niv().esp * 0.85))) {
      obj(i, 'roca', d * (w ? 1.1 : 1.6));
      w = !w;
      for (const j of [12, 17, 22]) obj(i + j, 'moneda', d * (w ? 1.55 : 1.15));
    }
  };
  const riv = (a, b, p0, p1, f) => {
      for (let i = a; i < b; i += Math.max(24, (rnd(p0, p1) - hard() * 22) * niv().esp)) f(Math.round(i));
    },
    an = () => (rnd() < 0.62 ? rnd(0.72, 0.3) : -rnd(0.7, 0.3));
  if (up) {
    ataja(tr[1].i0 + 230, tr[1].i0 + 430, -1);
    ataja(tr[4].i0 + 300, tr[4].i0 + 510, 1);
    put(80, 's1', 1.75);
    put(n * 0.9, 's4', 1.75);
    put(n + 16, 'obs', -2.3);
    riv(tr[1].i0 + 40, tr[2].i0, 120, 80, i => {
      const p = rnd() < 0.55,
        x = an();
      obj(i, p ? 'perro' : 'caballo', x, -Math.sign(x) * (p ? 0.3 : 0.1));
    });
    riv(tr[2].i0 + 40, tr[3].i0, 125, 85, i => {
      const z = rnd() < 0.4,
        x = an();
      obj(i, z ? 'zorro' : 'roca', x, z ? -Math.sign(x) * 0.24 : 0);
    });
    riv(tr[3].i0 + 30, tr[4].i0, 120, 82, i => {
      const z = rnd() < 0.55,
        x = an();
      obj(i, z ? 'zorro' : 'roca', x, z ? -Math.sign(x) * 0.24 : 0);
    });
    /* piño de cabras: dejan libre un lado de la pista */
    riv(tr[4].i0 + 40, n * 0.96, 135, 95, i => {
      if (rnd() < 0.3) return obj(i, 'bache', an());
      const s = lado(),
        m = rnd(0.1, 0.04) * lado();
      obj(i, 'cabra', s * 0.72, m);
      obj(i + 3, 'cabra', s * 0.34, m);
      if (rnd() < 0.4 + hard() * 0.3) obj(i + 7, 'cabra', s * 0.6, m);
    });
    if (G.usd) {
      const m = Math.round(n * 0.93);
      seg[m].muro = 1;
      for (let x = -1.3; x <= 1.35; x += 0.33) seg[m].sp.push({ t: 'zorro', x });
    }
  } else {
    const [A, B, C, E, F] = tr.map(t => t.i0);
    put(A + 70, 's0', 1.75);
    put(C + 190, 's9', 1.75);
    put(C + 230, 'torre', -3.1);
    put(n + 14, 'oficina', -2.4);
    const lomo = i => {
        for (let j = 0; j < 3; j++) seg[i + j].lomo = 1;
        seg[i].lomo = 2;
        put(i - 26, 'sLomo', 1.4);
      },
      sema = i => {
        seg[i].sem = 1;
        seg[i].hz = 0;
      };
    [E + 70, E + 230, F + 120, F + 330, B - 60].forEach(lomo);
    [C + 90, C + 420, E + 390, F + 30, F + 230].forEach(sema);
    ataja(C + 480, C + 660, -1);
    ataja(E + 245, E + 378, 1);
    const st = C + 300;
    put(st, 'completos', 1.95);
    put(st - 60, 'sCompl', 1.55);
    seg[st - 4].hz = 'completo';
    seg[st - 4].hx = 0.72;
    put(E + 300, 'completos', -1.95);
    seg[E + 296].hz = 'completo';
    seg[E + 296].hx = -0.72;
    riv(A + 110, B - 20, 115, 75, i => {
      const p = rnd() < 0.6,
        x = an();
      obj(i, p ? 'perro' : 'caballo', x, -Math.sign(x) * (p ? 0.3 : 0.1));
    });
    riv(B + 40, C, 125, 90, i => obj(i, rnd() < 0.6 ? 'roca' : 'bache', an()));
    riv(E + 30, F - 20, 62, 42, i => {
      if (rnd() < 0.45) {
        const s = lado();
        obj(i, 'ladron', s * 1.15, 1);
      } else obj(i, rnd() < 0.75 ? 'bache' : 'perro', an(), 0);
    });
    riv(F + 50, n - 60, 150, 110, i => obj(i, 'bache', an()));
  }
  for (let i = 70; i < n - 60; i += rnd(150, 95)) {
    const x = an(),
      x2 = clamp(x + rnd(0.5, -0.5), -0.75, 0.75);
    for (let j = 0; j < 5; j++) {
      obj(i + j * 5, 'moneda', lerp(x, x2, j / 4));
      D.tm++;
    }
  }
  for (let i = 230; i < n - 120; i += rnd(420, 300) + hard() * 110) obj(i + 3, rnd() < 0.5 ? 'cafe' : 'flecha', rnd(0.6, -0.6));
  return D;
}
const pop = (D, s, c) => D.pop.push({ s, c, t: 0 });
/* monedas: cada 50 dan una vida */
function gana(n) {
  G.mon += n;
  if (!G.usd && Math.floor(G.mon / 50) > G.ganadas) {
    G.ganadas++;
    if (G.vid < Math.max(5, niv().v)) {
      G.vid++;
      if (S && S.pop) pop(S, '+1 VIDA', '#ff9ab0');
      beep(660, 0.3, 'square', 0.06, 1320, 0.1);
    }
  }
}
/* racha: esquivar, derrapar y pasar en verde seguido multiplica el premio hasta x5; un choque la corta */
function racha(D, n, s, c) {
  D.rn = Math.min(5, (D.rt > 0 ? D.rn : 0) + 1);
  D.rt = 5;
  D.rm = Math.max(D.rm || 0, D.rn);
  gana(n * D.rn);
  pop(D, `${s} +${n * D.rn}`, c);
  const m = 2 ** (((D.rn - 1) * 2) / 12);
  beep(700 * m, 0.08, 'square', 0.05, 1100 * m);
  if (D.rn === 5 && !D.told.r5) {
    D.told.r5 = 1;
    say('¡Racha máxima!');
  }
}
function golpe(D, bump, muro) {
  if (D.inv > 0 && !muro) return;
  if (D.esc > 0 && !muro) {
    D.inv = 0.5;
    D.imp = 0;
    salta(D, 14, ['#ffc93d', '#e0463f', '#7cc04a', '#fff6ee'], 230);
    pop(D, '¡PUM!', '#ffe08a');
    trauma = 0.4;
    beep(180, 0.15, 'square', 0.08, 90);
    return;
  }
  D.rn = D.rt = 0;
  if (D.par > 0 && !muro) {
    D.par--;
    D.inv = 1.6;
    D.hit = 0.4;
    D.v *= 0.6;
    D.turbo = 0;
    D.der = 0;
    trauma = 0.5;
    freeze = 0.05;
    D.imp = 0;
    salta(D, 12, ['#8fd8ff', '#e9f8ff', '#a9a3c4'], 210);
    pop(D, '¡PARACHOQUES!', '#8fd8ff');
    beep(210, 0.25, 'square', 0.1, 90);
    return;
  }
  D.inv = 2;
  D.hit = 0.7;
  D.v *= 0.35;
  D.turbo = 0;
  D.der = 0;
  if (D.up) G.min += 4;
  G.hits++;
  G.vid--;
  freeze = 0.1;
  D.imp = 0;
  salta(D, 22, ['#ff7259', '#ffc93d', '#a9a3c4', '#fff6ee', '#4a4365'], 280, 0.8, 520, -20, 3);
  trauma = 0.8;
  beep(130, 0.35, 'sawtooth', 0.12, 45);
  if (D.up && G.box > 0 && !bump) {
    G.box--;
    G.lost++;
    D.fly.push({ t: 0, s: lado_() });
    say('¡Se cayó una caja!');
  } else say(G.vid === 1 ? '¡Te queda una vida!' : '¡Cuidado!');
  if (G.vid <= 0) muere(muro ? 'Una manada de zorros cortó el camino. En este cerro nadie gana en dólares.' : 'Demasiados choques por hoy.');
}
const lado_ = () => (rnd() < 0.5 ? -1 : 1);
function pierde(D, n, s) {
  const q = Math.min(G.mon, n);
  G.mon -= q;
  pop(D, s + (q ? ' −' + q : ''), '#ff9ab0');
  for (let i = 0; i < Math.min(6, q); i++) D.fly.push({ t: -i * 0.04, s: lado_() * rnd(1.3, 0.5), m: 1 });
}
function salto(D, v) {
  if (D.air <= 0) {
    D.vy = v;
    D.air = 0.01;
  }
}
function toca(D, s, i) {
  const ax = Math.abs(s.hx - D.px),
    t = s.hz,
    cx = D.air > 14;
  if (t === 'moneda') {
    if (ax < 0.34 + 0.13 * mej('ima')) {
      s.used = 1;
      gana(1);
      salta(D, 5, ['#ffe98a', '#ffc93d', '#fff6ee'], 120, 0.35, 200, -30, 1.6);
      D.combo = T - (D.lc || 0) < 0.7 ? (D.combo || 0) + 1 : 0;
      D.lc = T;
      const m = 2 ** (Math.min(D.combo, 5) / 12);
      beep(988 * m, 0.05);
      beep(1319 * m, 0.16, 'square', 0.06, 1319 * m, 0.05);
    }
  } else if (t === 'cafe' || t === 'flecha') {
    if (ax < 0.38) {
      s.used = t === 'cafe' ? 1 : 2;
      D.turbo = t === 'cafe' ? 2.2 : 1.1;
      if (t === 'cafe') G.cafe++;
      pop(D, t === 'cafe' ? '¡CAFÉ!' : '¡TURBO!', '#ffe08a');
      beep(300, 0.4, 'square', 0.07, 1200);
      trauma = Math.max(trauma, 0.3);
    }
  } else if (t === 'completo') {
    if (ax < 0.42) {
      s.used = 1;
      D.esc = 6;
      pop(D, '¡COMPLETO!', '#ffe08a');
      say('Con un completo nada te para');
      [523, 659, 784, 1047].forEach((f, q) => beep(f, 0.12, 'square', 0.06, f, q * 0.07));
    }
  } else if (t === 'bache') {
    if (ax < 0.36 && !cx) {
      s.used = 2;
      if (D.esc > 0) return;
      D.v *= 0.62;
      D.der = 0;
      trauma = Math.max(trauma, 0.6);
      salto(D, 150);
      salta(D, 10, ['#6e6a8a', '#4a4365', '#8d86a8'], 170, 0.5, 480, 0);
      pop(D, '¡BACHE!', '#ffe08a');
      beep(110, 0.2, 'square', 0.1, 55);
    }
  } else if (t === 'ladron') {
    if (ax < 0.36 && !cx) {
      s.used = 1;
      if (D.esc > 0) {
        pop(D, '¡CHAO!', '#8fe08a');
        return;
      }
      beep(420, 0.3, 'square', 0.07, 110);
      trauma = Math.max(trauma, 0.4);
      if (G.mon > 0) {
        pierde(D, 10, '¡ASALTO!');
      } else {
        pop(D, '¡ASALTO!', '#ff9ab0');
        golpe(D);
      }
    }
  } else if (ax < 0.38 * niv().toq && !cx) {
    s.used = 1;
    golpe(D);
  } else if (ax < 0.64 && !s.uf && i <= Math.floor((D.pos + ZP) / SL) && D.v > VM * 0.5 && D.inv <= 0) {
    s.uf = 1;
    racha(D, 1, '¡UF!', '#8fe08a');
  }
}
function upDrive(D, dt) {
  if (mode !== 'play') return;
  const len = D.n * SL,
    p = clamp(D.pos / len);
  let ip = Math.floor((D.pos + ZP) / SL);
  const pl = D.seg[ip],
    rs = D.v / VM,
    tz = D.tr[pl.z];
  if (D.cd > 0) {
    const a = Math.ceil(D.cd / 0.9);
    D.cd -= dt;
    const b = Math.ceil(D.cd / 0.9);
    if (a !== b || !D.told.cd) {
      D.told.cd = 1;
      beep(D.cd <= 0 ? 880 : 440, D.cd <= 0 ? 0.5 : 0.18, 'square', 0.07);
    }
    motor(0.2);
    tablero(D, p, tz);
    return;
  }
  D.pop.forEach(o => (o.t += dt));
  D.imp += dt;
  for (const o of D.par_) {
    o.t += dt;
    o.x += o.vx * dt;
    o.y += o.vy * dt;
    o.vy += o.g * dt;
  }
  D.par_ = D.par_.filter(o => o.t < o.l);
  {
    const c = CLIMA[+D.up][pl.z] || [0, 0];
    D.llu += (c[0] - D.llu) * dt * 0.45;
    D.neb += (c[1] - D.neb) * dt * 0.45;
    lluvia(D.llu);
  }
  D.pop = D.pop.filter(o => o.t < 1);
  D.fly.forEach(f => (f.t += dt));
  D.fly = D.fly.filter(f => f.t < 1.2);
  if (D.done) {
    D.v *= Math.pow(0.1, dt);
    D.pos += D.v * dt;
    D.px += (0.35 - D.px) * dt;
    D.vis *= 0.9;
    D.gl = 0;
    D.air = Math.max(0, D.air - 90 * dt);
    D.done += dt;
    if (D.done > 2) {
      Musica.ritmo(1);
      next();
    }
    return;
  }
  const st = key.r - key.l,
    fr = !D.up && key.a;
  D.turbo -= dt;
  D.esc -= dt;
  if (D.rt > 0 && (D.rt -= dt) <= 0) D.rn = 0;
  D.tt += dt;
  graba(D);
  D.flash -= dt;
  if (fr) {
    D.v = Math.max(0, D.v - 13000 * dt);
    D.turbo = 0;
  } else {
    if (pl.at && D.px * pl.at > 1) D.gra = 0.9;
    else D.gra -= dt;
    const enAt = D.gra > 0 && Math.abs(D.px) > 1,
      top =
        (enAt ? 1.27 : Math.abs(D.px) > 1.08 && D.esc <= 0 ? 0.42 + 0.1 * mej('neu') : tz.k === 2 || tz.k === 6 ? 0.93 : 1) *
        (D.turbo > 0 ? 1.35 : 1) *
        VM *
        niv().vel *
        (1 + 0.025 * mej('mot')) *
        (1 + clamp(hard()) * 0.14) *
        (1 - clamp(pl.pl * 2.2, -0.07, 0.09));
    D.v += (top - D.v) * dt * (D.turbo > 0 ? 2.4 : 1.15);
  }
  /* derrape: tomar una curva cerrada carga un mini turbo */
  if (st && st === Math.sign(pl.c) && Math.abs(pl.c) > 1.5 && rs > 0.55 && D.air <= 0) D.der += dt;
  else {
    if (D.der > 0.55) {
      D.turbo = Math.max(D.turbo, D.der > 1.1 ? 1.1 : 0.6);
      racha(D, 1, '¡DERRAPE!', '#8fd8ff');
    }
    D.der = 0;
  }
  D.vx += (st * 1.75 - D.vx) * Math.min(1, dt * 10);
  D.px += D.vx * dt * (0.35 + 0.65 * Math.min(1, rs)) * Math.min(1, rs * 3) - pl.c * rs * rs * dt * 0.125 * niv().cur * (1 - 0.09 * mej('neu'));
  {
    const at = pl.at || (D.gra > 0 ? Math.sign(D.px) : 0);
    D.px = clamp(D.px, at < 0 ? -1.66 : -1.4, at > 0 ? 1.66 : 1.3);
  }
  if (pl.at && !D.told.at) {
    D.told.at = 1;
    say('Atajo: más rápido, pero con rocas');
  }
  if (D.px > 1.27 && (tz.k === 2 || tz.k === 5) && rs > 0.5) golpe(D, 1);
  if (D.air > 0) {
    D.air += D.vy * dt;
    D.vy -= 620 * dt;
    if (D.air <= 0) {
      D.air = 0;
      D.vy = 0;
      salta(D, 10, ['#cfc9e4', '#a9a3c4'], 120, 0.4, 120, 0, 3);
      trauma = Math.max(trauma, 0.35);
      beep(90, 0.12, 'square', 0.07, 50);
    }
  }
  const i0 = ip;
  D.pos += D.v * dt;
  ip = Math.floor((D.pos + ZP) / SL);
  D.bg += pl.c * rs * dt * 24;
  D.inv -= dt;
  D.hit -= dt;
  G.min += D.up ? ((D.v * dt) / len) * 100 : (dt * (META - INI)) / D.lim;
  D.next -= dt;
  if (D.next <= 0 && p < 0.95) {
    const k = tz.k,
      op = rnd() < 0.45,
      v = op ? (k === 6 ? -4200 : -1500) : VM * rnd(0.52, 0.42),
      z0 = D.pos + ND * SL * 0.97,
      te = (a, b) => (a - D.pos - ZP) / (VM * 0.95 - b),
      t0 = te(z0, v);
    if (D.cars.some(c => Math.abs(te(c.z, c.v) - t0) < 0.95)) D.next = 0.3;
    else {
      D.cars.push({
        z: z0,
        x: op ? -0.5 : 0.5,
        v,
        op,
        t:
          k === 6
            ? op
              ? 'ofc'
              : 'cabrera'
            : op
              ? rnd() < 0.5
                ? 'of1'
                : 'of2'
              : k === 1 && rnd() < 0.4
                ? 'tractor'
                : (k === 0 || k === 4) && rnd() < 0.4
                  ? 'micro'
                  : rnd() < 0.5
                    ? 'auto1'
                    : 'auto2',
      });
      D.next = rnd(2.7, 1.6) * (D.up ? (k === 2 ? 1.4 : 1) : k === 0 ? 1.2 : k === 4 ? 2.1 : 1.7) * (1 - hard() * 0.36) * niv().esp;
    }
  }
  /* en la tierra te adelantan camionetas a toda velocidad: avisan con bocina y dejan polvo */
  if (tz.k === 6 && p < 0.95) {
    D.atr -= dt;
    if (D.atr <= 0) {
      D.atr = (rnd(8, 5.5) - hard() * 1.2) * niv().esp;
      D.cars.push({ z: D.pos - 7500, x: rnd() < 0.5 ? 0.55 : -0.5, v: VM * (niv().vel * 1.14 + 0.28), t: 'cabrera', ad: 1, ok: 1 });
      beep(392, 0.12, 'square', 0.08);
      beep(392, 0.3, 'square', 0.08, 392, 0.17);
      if (!D.told.ad) {
        D.told.ad = 1;
        say('¡Te adelantan! Hazte a un lado');
      }
    }
  }
  D.pol = Math.max(0, D.pol - dt * 0.42);
  for (const c of D.cars) {
    c.z += c.v * dt;
    if (tz.k === 6 && !c.po && (c.ad ? c.z > D.pos + ZP + 900 : c.z < D.pos + ZP + 500)) {
      c.po = 1;
      D.pol = Math.min(1, D.pol + 0.75);
    }
    const dz = c.z - D.pos - ZP,
      ax = Math.abs(c.x - D.px);
    if (Math.abs(dz) < 230 && ax < (c.t === 'micro' ? 0.5 : 0.42) * niv().toq && D.air < 20) {
      golpe(D);
      c.no = 1;
    }
    if (dz < -230 && !c.ok) {
      c.ok = 1;
      if (!c.no && ax < 0.66 && D.inv <= 0) racha(D, 2, '¡UF!', '#8fe08a');
    }
  }
  D.cars = D.cars.filter(c => (c.ad ? c.z < D.pos + ND * SL : c.z > D.pos + 250));
  if (mode !== 'play') return;
  /* animales y asaltantes se mueven cuando te acercas; semaforos parten su ciclo al verse */
  for (let j = ip; j < ip + 114; j++) {
    const s = D.seg[j];
    if (!s) break;
    if (s.sem && s.rojo === undefined) s.rojo = rnd() < 0.72 ? rnd(4.4, 3.4) / niv().vel : 0;
    if (s.rojo > 0) s.rojo -= dt;
    if (s.mv && !s.used && j < ip + 44) {
      if (s.hz === 'ladron') s.hx += clamp(D.px - s.hx, -1, 1) * dt * (0.75 + 0.35 * Math.min(1, hard())) * niv().vel;
      else {
        s.hx += s.mv * dt;
        if (Math.abs(s.hx) > 0.95) s.mv = -s.mv;
      }
    }
  }
  for (let j = i0 - 1; j <= ip + 1; j++) {
    const s = D.seg[j];
    if (!s) continue;
    if (j <= ip && j > i0 - 1) {
      if (s.muro) {
        golpe(D, 0, 1);
        return;
      }
      if (s.lomo === 2 && !s.ya) {
        s.ya = 1;
        if (D.v > VM * 0.5) {
          salto(D, 260);
          pop(D, '¡LOMO!', '#ffe08a');
          if (D.esc <= 0) {
            D.v *= 0.72;
            pierde(D, 3, '¡AY!');
          }
          beep(160, 0.3, 'square', 0.08, 420);
        }
      }
      if (s.sem && !s.ya) {
        s.ya = 1;
        if (s.rojo > 0) {
          pierde(D, 10, '¡MULTA!');
          D.flash = 0.3;
          G.rojos = (G.rojos || 0) + 1;
          say('Te pasaste la roja');
          beep(1500, 0.08, 'square', 0.07);
          beep(1500, 0.12, 'square', 0.07, 1500, 0.14);
        } else if (D.v > 0) racha(D, 2, 'VERDE', '#8fe08a');
      }
    }
    if (s.hz && !s.used) toca(D, s, j);
    if (mode !== 'play') return;
  }
  if (D.told.z !== pl.z) {
    if (D.told.z !== undefined) parcial(D);
    D.told.z = pl.z;
    if (D.up) {
      const z = pl.z;
      Musica.toca(['ciudad', 'campo', 'campo', 'montana', 'montana'][z]);
      if (z < 3) Musica.pide(['campo', 'montana', 'montana'][z]);
      if (z)
        say(
          [
            '',
            '¡Campo! Ojo con perros y caballos',
            'El embalse: rocas a un lado, agua al otro',
            '¡La cuesta! Curvas cerradas y zorros',
            '¡Tierra! Cabras, polvo y camionetas',
          ][z],
        );
    } else
      say(
        [
          'Parcelas: ojo con perros y caballos',
          '¡Curvas cerradas! Derrapa para el turbo',
          'Ruta del Cóndor: respeta los semáforos',
          'Barrio Bravo: baches y asaltantes',
          'Último tramo: Av. Paltas',
        ][pl.z],
      );
  }
  if (D.up) {
    const g = ease(0.59, 0.62, p) * (1 - ease(0.73, 0.76, p));
    D.gl = g * (0.8 + 0.2 * Math.sin(D.pos / 9000));
    D.vis += (D.visor - D.vis) * Math.min(1, dt * 12);
    if (g > 0.25 && !D.told.g) {
      D.told.g = 1;
      D.tg = 0;
      say('¡El sol encandila! Baja la visera');
      beep(900, 0.4, 'sine', 0.1, 1400);
    }
    if (D.told.g && !D.visor && !D.told.v) D.tg += dt;
    if (D.visor) D.told.v = 1;
    G.sol = !!D.told.v && D.tg < 3;
    if (D.told.g && g < 0.1 && !D.told.e) {
      D.told.e = 1;
      if (D.visor) say('Ya pasó el sol: sube la visera');
    }
    $('ka').hidden = !(g > 0.05 || D.visor);
    const tx = D.visor ? 'Subir visera' : 'Bajar visera';
    if ($('ka').textContent !== tx) $('ka').textContent = tx;
    $('ka').classList.toggle('hot', g > 0.05 && !D.visor);
  } else {
    const q = D.seg.slice(ip, ip + 70).some(s => s.sem && s.rojo > 0 && !s.ya);
    $('ka').classList.toggle('hot', q);
    if (G.min > META - 4 && !D.told.ap) {
      D.told.ap = 1;
      say('¡Quedan 4 minutos!');
      Musica.ritmo(1.14);
    }
    if (G.min >= META && p < 1) {
      G.min = META;
      tablero(D, p, tz);
      return muere('Son las 6:30 y todavía vas en camino. El jefe ya preguntó por ti.', '¡Llegaste tarde!');
    }
  }
  tablero(D, p, tz);
  motor(fr ? 0.1 : 0.25 + rs);
  if (p >= 1) {
    D.done = 0.01;
    guardaF(D);
    motor(0);
    $('ka').hidden = true;
    $('keys').hidden = true;
    beep(520, 0.12);
    beep(660, 0.12, 'square', 0.06, 660, 0.12);
    beep(880, 0.3, 'square', 0.06, 880, 0.24);
    if (!D.up) {
      G.oficina = G.min;
      const f = Math.floor(META - G.min);
      say(f > 0 ? `¡Llegaste con ${f} min de sobra!` : '¡Llegaste justo a la hora!');
    } else say('¡Llegaste al observatorio!');
  }
}
const tablero = (D, p, t) =>
  hud(`<span>${t.nm}</span>` + (D.up ? `<b class="cj">${G.box}</b>` : '') + `<b>${G.mon}</b>`, p, !D.up && G.min > META - 4);

/* ---------- clima y particulas ---------- */
/* por ruta y tramo: [lluvia, neblina]. Es solo ambiente, no cambia el manejo */
const CLIMA = [
  [
    [0, 0],
    [0, 0.15],
    [0.55, 0.2],
    [1, 0.25],
    [0.45, 0.1],
  ],
  [
    [0, 0],
    [0, 0.95],
    [0, 0.3],
    [0, 0],
    [0, 0],
  ],
];
/* chispas y restos, en pixeles de juego desde las ruedas del auto */
function salta(D, n, cs, v, l = 0.6, g = 420, y = -20, z = 2) {
  if (calm) n >>= 1;
  for (let i = 0; i < n; i++) {
    const a = -Math.PI * rnd(0.95, 0.05),
      q = v * rnd(1, 0.35);
    D.par_.push({ x: rnd(18, -18), y, vx: Math.cos(a) * q, vy: Math.sin(a) * q, g, t: 0, l: l * rnd(1, 0.6), c: cs[i % cs.length], z: rnd(z, 1) });
  }
}
function drPart(D, x, y) {
  for (const o of D.par_) {
    const q = 1 - o.t / o.l,
      z = Math.max(1, o.z * Q * (q > 0.4 ? 1 : q * 2.5));
    R_(o.c, x + o.x * Q - z / 2, y + o.y * Q - z / 2, z, z);
  }
  /* destello del choque: estrella de dos colores que se abre y desaparece */
  if (D.imp < 0.26) {
    const t = D.imp / 0.26,
      r = (16 + t * 34) * Q,
      cy = y - 26 * Q;
    for (const [k, f] of [
      [1, '#ffc93d'],
      [0.66, '#fff6ee'],
    ]) {
      X.fillStyle = f;
      X.globalAlpha = 1 - t * t;
      X.beginPath();
      for (let i = 0; i < 20; i++) {
        const a = (i * TAU) / 20 + 0.2,
          e = r * k * (i & 1 ? 0.42 + t * 0.3 : 1);
        X.lineTo(x + Math.cos(a) * e, cy + Math.sin(a) * e * 0.8);
      }
      X.fill();
    }
    X.globalAlpha = 1;
  }
}
function drLluvia(D, hor) {
  const k = D.llu;
  if (k < 0.03) return;
  const rs = D.v / VM,
    n = Math.round((calm ? 30 : 84) * k),
    cx = W / 2,
    cy = hor * 0.6;
  X.fillStyle = '#bcd0ff';
  for (let i = 0; i < n; i++) {
    const p = (i * 0.6180339) % 1,
      q = (T * (1.5 + (i % 5) * 0.16) + i * 0.3719) % 1,
      pr = 0.45 + (i % 3) * 0.35,
      x0 = p * W * 1.3 - W * 0.15,
      x = x0 + (x0 - cx) * q * rs * 0.5,
      y = -20 * Q + q * (H * 1.05),
      L = (7 + pr * 9) * Q,
      dx = ((x0 - cx) / W) * rs * L * 0.9;
    X.globalAlpha = (0.16 + 0.3 * pr) * k;
    for (let j = 0; j < 4; j++)
      X.fillRect(Math.round(x + (dx * j) / 4), Math.round(y + (L * j) / 4), Math.max(1, Math.round(Q * 0.5 * pr)), Math.ceil(L / 4) + 1);
  }
  for (let i = 0; i < 22 * k; i++) {
    const s = Math.floor(T * 9 + i * 0.37),
      a = azar(i, s) / 65536,
      b = azar(s, i + 9) / 65536,
      q = (T * 9 + i * 0.37) % 1,
      y = hor + b * b * (H - hor),
      z = (y - hor) / (H - hor);
    X.globalAlpha = 0.5 * (1 - q) * k;
    const r = (1 + z * 5) * q * Q + 1;
    R_('#d8e6ff', a * W - r, y, r * 2, Math.max(1, z * Q));
  }
  X.globalAlpha = 1;
}
/* ruido suave de lluvia, hecho aqui mismo */
let llN = null;
function lluvia(k) {
  if (!ac || (k < 0.02 && !llN)) return;
  if (!llN) {
    const n = ac.sampleRate * 2,
      b = ac.createBuffer(1, n, ac.sampleRate),
      d = b.getChannelData(0);
    let p = 0;
    for (let i = 0; i < n; i++) {
      p = p * 0.6 + (Math.random() * 2 - 1) * 0.4;
      d[i] = p;
    }
    const s = ac.createBufferSource(),
      f = ac.createBiquadFilter();
    s.buffer = b;
    s.loop = true;
    f.type = 'highpass';
    f.frequency.value = 1200;
    llN = ac.createGain();
    llN.gain.value = 0;
    s.connect(f);
    f.connect(llN);
    llN.connect(ac.destination);
    s.start();
  }
  llN.gain.setTargetAtTime(snd && mode === 'play' ? k * 0.09 : 0, ac.currentTime, 0.25);
}
/* luces que caen sobre el camino: faroles, semaforos, fuego y autos. Las dibuja gpu.js, hasta 16, primero las cercanas */
function luces(D, n, b, fr, sxz, syz) {
  const L = [];
  if (n < 0.1 || GPU.quieto || motorS === 'c' || !GPU.hay()) return L;
  const ad = (u, z, r, c, k, s) => {
    if (z > 300 && z < ND * SL * 0.72)
      L.push({ u: u * R, v: D.pos + z, r, c: rgb(c).map(q => (q / 255) * k * n), x: sxz(u, z), y: syz(z), s, z, an: ((KX * ZP) / z) * 0.16 });
  };
  for (let i = 0; i < 88; i++) {
    const s = D.seg[b + i],
      z = (i - fr + 0.5) * SL;
    for (const o of s.sp) {
      if (o.t === 'farol') ad(-0.86, z, 1250, '#ffc870', 1.1, 0.8);
      else if (o.t === 'farolD') ad(0.86, z, 1250, '#ffc870', 1.1, 0.8);
      else if (o.t === 'tambor') ad(o.x * 0.9, z, 900 + Math.sin(T * 13 + i) * 90, '#ff7a30', 1.1, 1);
      else if (o.t === 'completos') ad(o.x * 0.72, z, 1000, '#ff9a50', 1, 0.8);
    }
    if (s.sem) {
      const r = s.rojo > 0 || s.rojo === undefined;
      for (const u of [-1, 1]) ad(u, z, 1050, r ? '#ff2a3a' : '#3aff8a', 0.7, 1.2);
    }
    if (s.hz === 'flecha' && s.used !== 1) ad(s.hx, z, 520, '#4ac8ff', 0.8, 0.5);
  }
  for (const c of D.cars) {
    const z = c.z - D.pos;
    if (c.op) ad(c.x, z - 500, 1000, '#ffe6a8', 1, 1.2);
    else ad(c.x, z - 260, 560, '#ff3a50', 0.8, 1);
  }
  if ((key.a && !D.up) || D.hit > 0) ad(D.px, ZP - 420, 760, '#ff3048', 0.9, 0);
  if (D.turbo > 0) ad(D.px, ZP - 420, 900, '#ff9a40', 1, 0);
  return L.sort((a, b) => a.z - b.z).slice(0, 16);
}

/* ---------- fantasma ---------- */
/* la mejor pasada de cada ruta y dificultad queda guardada: posicion y carril cada .2 s */
const FANT = 'turno-fant';
let fants = null;
const clave = up => (up ? 's' : 'o') + G.dif,
  leeF = () => {
    if (!fants)
      try {
        fants = JSON.parse(localStorage.getItem(FANT)) || {};
      } catch (e) {
        fants = {};
      }
    return fants;
  };
const fantasma = up => {
  const f = G.usd ? null : leeF()[clave(up)];
  return f && f.d && f.d.length > 9 ? f : null;
};
function graba(D) {
  if (!D.done && D.rec.length <= D.tt * 5 * 2) D.rec.push(Math.round(D.pos / 10), Math.round(D.px * 100));
}
function dondeF(f, t) {
  const q = t * 5,
    i = Math.floor(q),
    n = f.d.length / 2;
  if (i >= n - 1) return [f.d[n * 2 - 2] * 10, f.d[n * 2 - 1] / 100];
  const a = q - i;
  return [lerp(f.d[i * 2], f.d[i * 2 + 2], a) * 10, lerp(f.d[i * 2 + 1], f.d[i * 2 + 3], a) / 100];
}
/* a que tiempo paso el fantasma por aqui */
function parcial(D) {
  if (!D.gh) return;
  const d = D.gh.d,
    p = D.pos / 10;
  let i = 0;
  while (i < d.length / 2 - 1 && d[i * 2] < p) i++;
  const a = i / 5 - D.tt,
    s = Math.abs(a).toFixed(1).replace('.', ',');
  pop(D, a >= 0 ? `¡GANAS POR ${s}!` : `TE GANA POR ${s}`, a >= 0 ? '#8fe08a' : '#ffb0a0');
}
function guardaF(D) {
  if (G.usd) return;
  const f = leeF(),
    k = clave(D.up),
    v = f[k];
  D.gano = v ? v.t - D.tt : 0;
  if (v && v.t <= D.tt) return;
  f[k] = { t: +D.tt.toFixed(2), d: D.rec };
  try {
    localStorage.setItem(FANT, JSON.stringify(f));
  } catch (e) {}
  if (v) setTimeout(() => mode === 'play' && say('¡Le ganaste a tu fantasma!'), 900);
}

/* ---------- dibujo ---------- */
const nivel = n => Math.round(clamp(n) * 3);
const lisa = a => `rgb(${a[0] | 0},${a[1] | 0},${a[2] | 0})`,
  full = a => ((255 << 24) | (a[2] << 16) | (a[1] << 8) | a[0]) >>> 0;
/* luces suaves: una mancha por color, sumada sobre la escena */
const mancha = {};
function luz(x, y, r, c, a, ry) {
  let m = mancha[c];
  if (!m) {
    m = mancha[c] = document.createElement('canvas');
    m.width = m.height = 64;
    const g = m.getContext('2d'),
      v = rgb(c),
      q = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    q.addColorStop(0, `rgba(${v},1)`);
    q.addColorStop(0.25, `rgba(${v},.5)`);
    q.addColorStop(0.6, `rgba(${v},.13)`);
    q.addColorStop(1, `rgba(${v},0)`);
    g.fillStyle = q;
    g.fillRect(0, 0, 64, 64);
  }
  if (x + r < 0 || x - r > W || r < 1) return;
  X.globalCompositeOperation = 'lighter';
  X.globalAlpha = clamp(a);
  X.imageSmoothingEnabled = true;
  X.drawImage(m, x - r, y - (ry || r), r * 2, (ry || r) * 2);
  X.imageSmoothingEnabled = false;
  X.globalAlpha = 1;
  X.globalCompositeOperation = 'source-over';
}
let BASE = 0.07,
  QR = 2;
function spr(t, b, q = 1) {
  return pieza('s' + t + b + (q === 1 ? '' : 'h'), () => {
    const bb = BASE * q,
      d = DEF[t],
      z = d.k || 240 / 560,
      big = d.w > 1200 || d.h > 1400 ? 0.8 : 1,
      w = d.w * z,
      h = d.h * z,
      s = (bb * big) / z,
      cw = Math.ceil((w + 20) * s) + 2,
      ch = Math.ceil((h + 12) * s) + 2,
      o = hornear(
        cw,
        ch,
        s,
        10 + 1 / s,
        12,
        g => {
          d.d(g, w, h);
          g.globalCompositeOperation = 'source-atop';
          g.fillStyle = `rgba(20,14,72,${(b / 3) * 0.62})`;
          g.fillRect(-50, -50, w + 100, h + 100);
          if (q > 1 && !d.pl) {
            g.fillStyle = GR(g, 0, 0, 0, h, 'rgba(150,170,255,.16)', 'rgba(0,0,0,0)', 'rgba(10,4,40,.3)');
            g.fillRect(-50, -50, w + 100, h + 100);
          }
          g.globalCompositeOperation = 'source-over';
          d.l && d.l(g, b / 3, w, h);
        },
        '#1a1030',
        cw * ch > 14000 ? 2 : 3,
      );
    return { c: o, k: 1 / (bb * big) };
  });
}
/* relieve: a cada fila de pantalla le toca la distancia del primer pedazo de suelo que se ve ahi */
let filaZ,
  filaY = 0;
const tapa = new Float32Array(ND + 3);
function relieve(D, b, fr, hor, yz) {
  if (!filaZ || filaZ.length !== H) filaZ = new Float32Array(H);
  filaZ.fill(0);
  let my = H,
    z0 = ((HP * ZP) / (H - hor)) * 0.5,
    y0 = 1e4;
  const e0 = D.eC;
  for (let i = 0; i <= ND; i++) {
    const z = (i - fr) * SL;
    tapa[i] = my;
    if (z <= z0) continue;
    const y = yz(z);
    if (i === 0 || y0 === 1e4) {
      y0 = yz(z0);
    }
    if (y < my) {
      const a = Math.max(0, Math.ceil(y)),
        q = Math.min(my, H) - 1;
      for (let r = Math.floor(q); r >= a; r--) {
        const t = clamp((y0 - r) / (y0 - y || 1));
        filaZ[r] = 1 / lerp(1 / z0, 1 / z, t);
      }
      my = Math.min(my, a);
    }
    z0 = z;
    y0 = y;
  }
  tapa[ND + 1] = tapa[ND + 2] = my;
  const he = 1 - (D.seg[b + ND].e - e0);
  for (let r = my - 1; r > hor; r--) filaZ[r] = (HP * he * ZP) / (r - hor);
  filaY = clamp(Math.min(my, he > 0 ? hor + 1 : my), 0, H - 1) | 0;
}
let lutK = '',
  lutB = null,
  lutN = 0,
  filas = null,
  motorS = ''; /* motorS: 'g' tarjeta grafica, 'c' procesador; se elige midiendo en la cuenta regresiva */
function paleta(l, n) {
  l = Math.round(l * 160) / 160;
  n = Math.round(n * 160) / 160;
  const k = l + '_' + n;
  if (k === lutK) return;
  lutK = k;
  lutN++;
  const far = mixA(rgb('#33286c'), rgb('#f4c3aa'), l),
    nt = rgb('#110b3a'),
    lz = rgb('#ffe2a0');
  for (let v = 0; v < NL; v++)
    for (let f = 0; f < NF; f++) {
      const fg = (f / (NF - 1)) ** 1.5 * 0.88,
        a = v / (NL - 1);
      for (let c = 0; c < NC; c++)
        LUT[(v * NF + f) * NC + c] = full(mixA(mixA(mixA(PAL[c], nt, n * lerp(0.64, 0.12, a)), lz, n * 0.16 * a), far, fg * (1 - 0.35 * a)));
    }
}
function suelo(D, l, n, pX, pY, L) {
  paleta(l, n);
  if (motorS !== 'c' && GPU.hay()) return sueloG(D, pX, pY, L);
  const w = W,
    h = H;
  if (!img || img.width !== w || img.height !== h) {
    img = X.createImageData(w, h);
    buf = new Uint32Array(img.data.buffer);
  }
  const tr = D.tr,
    kd = q => {
      let z = 0;
      while (z < tr.length - 1 && q >= tr[z + 1].i0) z++;
      return tr[z].k;
    },
    cx = D.px * R * 0.8,
    hor = H * 0.42,
    ry = pY,
    m = D.pos / SL,
    mf = m % 1,
    agua = Math.floor(T * 3);
  let o = filaY * w;
  for (let y = filaY; y < h; y++) {
    const z = filaZ[y] || ND * SL,
      si = m + Math.min(ND, z / SL),
      ii = Math.min(ND, z / SL + mf),
      i0 = ii | 0,
      of = lerp(offA[i0], offA[Math.min(ND + 1, i0 + 1)], ii - i0),
      kx = (KX * ZP) / z / R,
      V = D.pos + z,
      fq = Math.min(NF - 1.01, (z / (ND * SL)) * NF * (1 + D.neb * 1.3)),
      fi = fq | 0,
      ff = fq - fi;
    const s = D.seg[Math.min(D.seg.length - 1, si | 0)],
      lomo = s.lomo && z < ND * SL,
      paso = s.sem && z < ND * SL,
      ka = kd(si - 12),
      kb = kd(si + 12),
      dif = ka !== kb,
      at = (z < ND * SL && s.at) || 0,
      v4 = Math.floor(V / 400) & 1,
      v3 = Math.floor(V / 300) & 1,
      v2 = Math.floor(V / 200) & 1,
      v1 = Math.floor(V / 60),
      fin = z < 7000,
      gap = V % 1200 < 640,
      cl = clamp((9000 - z) / 5000),
      cw = y < ry && cl > 0 ? H * 0.03 + ((ry - y) / (ry - hor)) * H * 0.15 : 0,
      dU = 1 / kx;
    let U = -w / 2 / kx + cx - of;
    const yb = (y & 3) * 4;
    for (let x = 0; x < w; x++, U += dU) {
      const u = U / R,
        au = u < 0 ? -u : u,
        by = BAY[yb + (x & 3)],
        k = dif ? (si + by * 24 - 12 < 0 ? ka : kd(si + by * 24 - 12)) : ka;
      let c;
      if (at && u * at > 1 && u * at < 1.7) {
        const q = u * at;
        c = q < 1.04 || q > 1.66 ? 13 : (q > 1.2 && q < 1.28) || (q > 1.44 && q < 1.52) ? 34 : 32 + ((Math.floor(U / 330) & 1) ^ v4);
      } else if (k === 6 && au < 1.12) {
        const q = fin ? azar(Math.floor(U / 60), v1) & 127 : 99;
        c =
          au > 1
            ? 14 + v2
            : (au > 0.24 && au < 0.4) || (au > 0.62 && au < 0.74)
              ? 34
              : q < 5
                ? 31
                : q < 9
                  ? 34
                  : 32 + ((Math.floor(U / 330) & 1) ^ v4);
      } else if (au < 1) {
        if (lomo) c = Math.floor((U + V * 0.6) / 170) & 1 ? 4 : 23;
        else if (paso && Math.floor(U / 150) & 1) c = 3;
        else if (au < 0.018 && gap) c = 4;
        else if (au > 0.915 && au < 0.945) c = 3;
        else {
          c = (k === 2 || k === 3 || k === 5 ? 21 : k === 4 ? 24 : 0) + ((Math.floor(U / 366) & 1) ^ v4);
          if (fin) {
            const q = azar(Math.floor(U / 60), v1) & 127;
            if (q < 3) c = 2;
            else if (k === 4 && q > 125) c = 23;
          }
        }
      } else if (au < 1.12) c = k === 0 || k === 2 || k === 5 ? 5 + v2 : 12 + v2;
      else if (k === 0) c = 7 + ((Math.floor(U / 300) & 1) ^ v3);
      else if (k === 1) {
        if (au > 3.4) c = 19 + (Math.floor(U / 260) & 1);
        else {
          c = 9 + ((Math.floor(U / 420) & 1) ^ v4);
          if (fin) {
            const q = azar(Math.floor(U / 60), v1) & 127;
            if (q === 0) c = 11;
            else if (q < 14) c = 19 - c + (c === 9 ? 1 : 0);
          }
        }
      } else if (k === 4) {
        c = 26 + ((Math.floor(U / 340) & 1) ^ v3);
        if (fin && (azar(Math.floor(U / 60), v1) & 63) < 4) c = 13;
      } else if (k === 5 && u > 1.8) {
        const f = Math.floor(V / 170),
          g = azar(Math.floor(U / 240), f + agua) & 31;
        c = u < 1.9 ? 3 : g === 0 ? 30 : 28 + ((f + Math.floor(U / 900)) & 1);
      } else if (k === 5 && u > 0) c = 31;
      else if (k === 2 && u > 1.75) c = 17 + (((y >> 1) + (x >> 3)) & 1);
      else {
        c = 14 + ((Math.floor(U / 380) & 1) ^ v4);
        if (fin) {
          const q = azar(Math.floor(U / 60), v1) & 63;
          if (q < 3) c = 16;
          else if (q < 9) c = 29 - c;
        }
      }
      let li = fi + (ff > by ? 1 : 0);
      if (cw) {
        const dx = x - pX,
          a = (dx < 0 ? -dx : dx) / cw;
        if (a < 1.25) {
          const g = (1.25 - a) * 3.2 * cl;
          li += NF * Math.min(3, ((g > 3 ? 3 : g) + by) | 0);
        }
      }
      buf[o++] = LUT[li * NC + c];
    }
  }
  X.putImageData(img, 0, 0, 0, filaY, w, h - filaY);
}
/* lo que cambia por fila se calcula aqui; lo que cambia por pixel lo hace gpu.js */
function sueloG(D, pX, pY, L) {
  const w = W,
    h = H,
    tr = D.tr,
    cx = D.px * R * 0.8,
    hor = H * 0.42,
    ry = pY,
    m = D.pos / SL,
    mf = m % 1,
    zk = q => {
      let z = 0;
      while (z < tr.length - 1 && q >= tr[z + 1].i0) z++;
      return z;
    };
  if (!filas || filas.length !== h * 12) filas = new Float32Array(h * 12);
  for (let y = filaY, o = filaY * 12; y < h; y++, o += 12) {
    const z = filaZ[y] || ND * SL,
      si = m + Math.min(ND, z / SL),
      ii = Math.min(ND, z / SL + mf),
      i0 = ii | 0,
      of = lerp(offA[i0], offA[Math.min(ND + 1, i0 + 1)], ii - i0),
      kx = (KX * ZP) / z / R,
      s = D.seg[Math.min(D.seg.length - 1, si | 0)],
      lej = z >= ND * SL,
      a = zk(si - 12),
      b = zk(si + 12),
      cl = clamp((9000 - z) / 5000);
    filas[o] = -w / 2 / kx + cx - of;
    filas[o + 1] = 1 / kx;
    filas[o + 2] = D.pos + z;
    filas[o + 3] = Math.min(NF - 1.01, (z / (ND * SL)) * NF * (1 + D.neb * 1.3));
    filas[o + 4] = tr[a].k;
    filas[o + 5] = tr[b].k;
    filas[o + 6] = a === b ? 99 : tr[b].i0 - si;
    filas[o + 7] = (z < 7000 ? 1 : 0) + (s.lomo && !lej ? 2 : 0) + (s.sem && !lej ? 4 : 0);
    filas[o + 8] = y < ry && cl > 0 ? H * 0.03 + ((ry - y) / (ry - hor)) * H * 0.15 : 0;
    filas[o + 9] = cl;
    filas[o + 10] = lej ? 0 : s.at || 0;
  }
  if (!lutB) lutB = new Uint8Array(LUT.buffer);
  const c = GPU.dibuja(filas, w, h, filaY, lutB, NC, NF * NL, sueloG.n !== lutN, NF, Math.floor(T * 3), pX, L, D.llu);
  sueloG.n = lutN;
  X.drawImage(c, 0, filaY, w, h - filaY, 0, filaY, w, h - filaY);
}
/* los primeros cuadros de la cuenta regresiva prueban los dos caminos y queda el mas rapido en este aparato */
const prueba = { n: 0, g: [], c: [] };
function mide(ms) {
  if (motorS && prueba.n >= 48) return;
  const p = prueba,
    k = p.n < 24 ? 'g' : 'c';
  if (p.n % 24 > 7) p[k].push(ms);
  p.n++;
  if (p.n < 48) {
    motorS = p.n < 24 ? 'g' : 'c';
    return;
  }
  const md = a => a.sort((x, y) => x - y)[a.length >> 1];
  motorS = GPU.hay() && md(p.g) <= md(p.c) ? 'g' : 'c';
}
function fondo(l, hor) {
  const s = skyC(l),
    g = X.createLinearGradient(0, 0, 0, hor);
  s.forEach((c, i) => g.addColorStop(i / 2, lisa(c)));
  X.fillStyle = g;
  X.fillRect(0, 0, W, H);
  const a = 1 - ease(0.15, 0.55, l);
  if (a > 0.05) {
    for (const [x, y, r, p] of STARS) {
      X.globalAlpha = a * (0.55 + 0.45 * Math.sin(T * 1.7 + p));
      R_(p > 3 ? '#fff' : '#c9d4ff', x * W, y * hor * 0.9, r, r);
      if (r === 2) luz(x * W + 1, y * hor * 0.9 + 1, 7, '#c9d4ff', a * 0.5);
    }
    X.globalAlpha = 1;
  }
  for (let j = 0; j < 3; j++) {
    const yy = hor * (0.5 + j * 0.16),
      v = ((T * (2 + j) + j * 170) % (W + 260)) - 130;
    X.globalAlpha = 0.1 + 0.18 * l;
    R_(lisa(s[2]), v - 70, yy, 140, (3 * Q) / 2);
    R_(lisa(s[2]), v - 40, yy - 3, 86, 3);
    X.globalAlpha = 1;
  }
}
function drDrive(D) {
  const p = clamp(D.pos / (D.n * SL)),
    l = D.up ? ease(0.05, 0.95, p) : 0.05 + 0.1 * p,
    n = 1 - ease(0.2, 0.8, l),
    nb = nivel(n),
    hor = Math.round(H * 0.42),
    tz = D.tr[D.seg[Math.floor((D.pos + ZP) / SL)].z];
  fondo(l, hor);
  const A = 1 - l / 0.4;
  if (A > 0) {
    const mx = W * 0.82,
      my = hor * 0.46;
    X.globalAlpha = clamp(A * 2);
    disco('#fff3d6', mx, my, 9 * Q);
    disco(lisa(mixA(skyC(l)[0], skyC(l)[1], 0.7)), mx - 4 * Q, my - 3 * Q, 8 * Q);
    X.globalAlpha = 1;
    luz(mx, my, 46 * Q, '#fff3d6', 0.35 * A);
  }
  const sx = W * 0.5 - clamp(D.seg[Math.floor(D.pos / SL) + 30].c * 9, -34, 34) * Q,
    sy = hor + 8 * Q - ease(0.58, 0.8, p) * H * 0.13;
  if (D.up && p > 0.52) {
    luz(sx, sy, H * 0.42, '#ffc27a', 0.8);
    disco('#fff2b0', sx, sy, 17 * Q);
    disco('#fffdf0', sx, sy, 14 * Q);
  }
  const lc = Math.round(l * 48) / 48;
  if (D.llu > 0.02) {
    X.globalAlpha = D.llu * 0.86;
    X.fillStyle = GR(X, 0, 0, 0, hor, '#171238', '#2c2658', '#4a3f7c');
    X.fillRect(0, 0, W, hor);
    X.globalAlpha = 1;
  }
  cerros(
    0,
    D.bg * 0.4 + 90,
    hor,
    H * 0.13,
    [mix('#3d3274', '#b49ac8', lc), mix('#30276a', '#9a80b4', lc)],
    [mix('#7c78c0', '#fff4f4', lc), mix('#5d58a0', '#d9c4e4', lc)],
  );
  cumbre(W * 0.25 - clamp((D.bg * 0.1) % 60, -24, 24) * Q, hor, (D.up ? lerp(0.45, 1.35, p) : 0.42) * Q, l);
  cerros(1, D.bg * 0.8 + 40, hor, H * 0.05, [mix('#2c2358', '#94748c', lc), mix('#221a4a', '#7c5f7c', lc)]);
  const ca = D.up ? 1 - ease(0.2, 0.32, p) : lerp(0.35, 1, ease(0.3, 0.85, p));
  if (ca > 0) {
    const cw = Math.round(13 * Q),
      o0 = Math.floor((D.bg * 1.2 * Q) / cw),
      sh = (((D.bg * 1.2 * Q) % cw) + cw) % cw;
    for (let i = -1; i < W / cw + 2; i++) {
      const o = o0 + i,
        x = i * cw - sh,
        h = (10 + ((((o * 37) % 11) + 11) % 11) * 2.6) * ca * Q;
      R_(mix('#1d1544', '#6d5f92', l), x, hor - h, cw - 1, h + 1);
      R_(mix('#33276a', '#9486b6', l), x, hor - h, 2, h + 1);
      for (let j = 0; j < 8; j++)
        if ((((o * 5 + j * 3) % 4) + 4) % 4 < 2 && (3 + (j >> 1) * 5) * Q < h)
          R_(j % 3 ? '#ffd98a' : '#a9d8ee', x + (3 + (j & 1) * 5) * Q, hor - h + (2 + (j >> 1) * 5) * Q, 1.5 * Q, 2 * Q);
    }
    luz(W / 2, hor, W * 0.7, '#ff9a5a', 0.16 * n * ca, H * 0.12);
  }
  const b = Math.floor(D.pos / SL),
    fr = D.pos / SL - b;
  let dx = -D.seg[b].c * fr,
    of = 0;
  for (let i = 0; i <= ND + 1; i++) {
    offA[i] = of;
    of += dx;
    dx += D.seg[b + i].c;
  }
  const offz = z => {
      const q = z / SL + fr,
        i = Math.min(ND, Math.floor(q));
      return lerp(offA[i], offA[i + 1], Math.min(1, q - i));
    },
    cx = D.px * R * 0.8,
    sxz = (u, z) => W / 2 + ((u * R + offz(z) - cx) * KX * ZP) / z / R,
    elev = z => {
      const q = z / SL + fr,
        i = Math.min(ND, Math.max(0, Math.floor(q)));
      return lerp(D.seg[b + i].e, D.seg[b + i + 1].e, Math.min(1, q - i));
    },
    eC = (D.eC = elev(ZP)),
    syz = z => hor + (HP * (1 - (elev(z) - eC)) * ZP) / z,
    tap = z => tapa[clamp(Math.floor(z / SL + fr), 0, ND + 1)];
  const pX = sxz(D.px, ZP),
    pY = syz(ZP);
  relieve(D, b, fr, hor, syz);
  const LU = luces(D, n, b, fr, sxz, syz);
  suelo(D, l, n, pX, pY, LU);
  const lej = mixA(rgb('#33286c'), rgb('#f4c3aa'), l),
    noc = rgb('#110b3a');
  X.globalAlpha = 0.5;
  X.fillStyle = GR(X, 0, hor - 10 * Q, 0, hor + 16 * Q, 'rgba(0,0,0,0)', lisa(mixA(rgb('#4a3a8a'), rgb('#ffd9b8'), l)), 'rgba(0,0,0,0)');
  X.fillRect(0, hor - 10 * Q, W, filaY < hor - 3 * Q ? 0 : 26 * Q);
  X.globalAlpha = 1;
  const put = (t, u, z, bob = 0) => {
    if (z < 420) return;
    const lit = n > 0.3 && z > ZP && z < 9500 && Math.abs(u - D.px) < 0.9,
      m = spr(t, lit ? Math.max(0, nb - 2) : nb, QR),
      k = ((BB * ZP) / z) * m.k,
      w = m.c.width * k,
      h = m.c.height * k,
      x = sxz(u, z) - w / 2,
      y = syz(z) - h + (bob * k * Q) / 2;
    if (x > W || x + w < 0 || w < 1) return;
    const fa = z / (ND * SL),
      v = clamp((tap(z) + 2 - y) / h);
    if (v < 0.04) return;
    X.globalAlpha = fa > 0.8 ? clamp((1 - fa) * 5) : 1;
    X.drawImage(m.c, 0, 0, m.c.width, m.c.height * v, Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h * v)));
    X.globalAlpha = 1;
    return [x, y, w, h];
  };
  const som = (u, z, a) => {
    const w = (a * KX * ZP) / z;
    if (w < 3 || z < 420 || syz(z) > tap(z) + 3) return;
    X.globalAlpha = 0.34;
    E(X, '#0c0628', sxz(u, z), syz(z), w, w * 0.16);
    X.globalAlpha = 1;
  };
  /* paredes de cerro: tres capas de roca por tramo y una meseta arriba */
  const CP = {
    2: ['#a8705f', '#bd8468', '#d09a78', '#c48b70'],
    3: ['#8f6a66', '#a87a6a', '#bd8f76', '#b08470'],
    5: ['#7d6f86', '#94849a', '#b0a0ae', '#a0909c'],
    6: ['#a87858', '#bf8c66', '#d6a67c', '#cf9d74'],
  };
  const pared = (i, s, s2) => {
    const z0 = Math.max(330, (i - fr) * SL),
      z1 = (i - fr + 1) * SL;
    if (z1 <= z0) return;
    const tp = tapa[i] + 1,
      cl = CP[D.tr[s.z].k] || CP[3],
      fa = (i / ND) ** 1.5 * 0.88,
      f0 = (KX * ZP) / z0,
      f1 = (KX * ZP) / z1,
      y0 = syz(z0),
      y1 = syz(z1),
      j = azar(b + i, 7) & 3,
      cor = q => lisa(mixA(mixA(rgb(cl[q]), noc, n * 0.62 + (j === 0 ? 0.09 : j === 1 ? 0.04 : 0)), lej, fa));
    for (const d of [-1, 1]) {
      const h0 = d < 0 ? s.wl : s.wr,
        h1 = d < 0 ? s2.wl : s2.wr;
      if (h0 < 0.03 && h1 < 0.03) continue;
      const u = d * 2.25,
        px = (z, v) => sxz(u + d * v * 0.32, z),
        bx = d < 0 ? -9 : W + 9;
      X.fillStyle = cor(3);
      X.beginPath();
      X.moveTo(px(z0, h0), Math.min(tp, y0 - h0 * f0));
      X.lineTo(px(z1, h1), Math.min(tp, y1 - h1 * f1));
      X.lineTo(d < 0 ? Math.min(bx, px(z1, h1)) : Math.max(bx, px(z1, h1)), Math.min(tp, y1 - h1 * f1));
      X.lineTo(d < 0 ? Math.min(bx, px(z0, h0)) : Math.max(bx, px(z0, h0)), Math.min(tp, y0 - h0 * f0));
      X.fill();
      for (let q = 0; q < 3; q++) {
        const a = [0, 0.34, 0.7][q],
          c = [0.36, 0.72, 1][q];
        X.fillStyle = cor(q);
        X.beginPath();
        X.moveTo(px(z0, h0 * a), Math.min(tp, y0 - h0 * a * f0));
        X.lineTo(px(z1, h1 * a), Math.min(tp, y1 - h1 * a * f1));
        X.lineTo(px(z1, h1 * c) + 0.6, Math.min(tp, y1 - h1 * c * f1));
        X.lineTo(px(z0, h0 * c) + 0.6, Math.min(tp, y0 - h0 * c * f0));
        X.fill();
      }
    }
  };
  /* polvo que levanta un auto */
  const polvo = (u, z, f) => {
    const e = (KX * ZP) / z;
    if (e < 2 || z < 420 || syz(z) > tap(z) + 3) return;
    const c1 = lisa(mixA(rgb('#b98f66'), noc, n * 0.5)),
      c2 = lisa(mixA(rgb('#f0d2a8'), noc, n * 0.5));
    for (let q = 0; q < 9; q++) {
      const t = (T * 1.9 + q * 0.111) % 1,
        x = sxz(u, z) + Math.sin(q * 2.4 + T * 0.7) * e * (0.22 + t * 0.3),
        y = syz(z) - e * (0.03 + t * 0.5),
        r = e * (0.08 + t * 0.3);
      X.globalAlpha = 0.55 * (1 - t) * f;
      disco(c1, x, y, r);
      X.globalAlpha = 0.5 * (1 - t) * f;
      disco(c2, x - r * 0.18, y - r * 0.22, r * 0.68);
    }
    X.globalAlpha = 1;
  };
  const gF = D.gh && D.cd <= 0 && !D.done ? dondeF(D.gh, D.tt) : null,
    cs = [...D.cars, ...(gF ? [{ gh: 1, z: gF[0] + ZP, x: gF[1] }] : [])].filter(c => c.z > D.pos + 300).sort((a, c) => c.z - a.z);
  let ci = 0,
    yo = 0;
  for (let i = ND - 1; i >= 0; i--) {
    const s = D.seg[b + i],
      z = (i - fr + 0.5) * SL,
      e = (KX * ZP) / z;
    /* bancos de neblina a distintas distancias: lo lejano se pierde de a poco */
    if (D.neb > 0.04 && (i === 84 || i === 60 || i === 42 || i === 29 || i === 20)) {
      const y = Math.min(tapa[i] + 2, syz(z)),
        a = (i === 84 ? 34 : i === 60 ? 26 : i === 42 ? 20 : i === 29 ? 15 : 10) * Q,
        f = lisa(mixA(rgb('#6a62a8'), rgb('#ffe6d2'), l)).slice(4, -1);
      X.globalAlpha = D.neb * (i > 50 ? 0.5 : 0.34);
      X.fillStyle = GR(X, 0, y - a, 0, y + a * 0.35, `rgba(${f},0)`, `rgba(${f},.9)`, `rgba(${f},0)`);
      X.fillRect(0, y - a, W, a * 1.35);
      X.globalAlpha = 1;
    }
    if (i) pared(i, s, D.seg[b + i + 1]);
    while (ci < cs.length && cs[ci].z - D.pos > z) {
      const c = cs[ci++],
        cz = c.z - D.pos;
      if (c.gh) {
        const sp = yoFant(D),
          e = ZP / cz,
          w = sp.width * e,
          h = sp.height * e,
          s = ((BB * 560 * 1.18) / 216) * e,
          y = syz(cz);
        if (y < tap(cz) + 4 && w > 3 && cz < ND * SL * 0.9) {
          X.globalAlpha = 0.55 * clamp(Math.abs(cz - ZP) / 700, 0.3, 1);
          X.drawImage(sp, Math.round(sxz(c.x, cz) - 135 * s), Math.round(y - 218 * s), Math.round(w), Math.round(h));
          X.globalAlpha = 1;
        }
        continue;
      }
      const tie = D.tr[D.seg[Math.min(D.seg.length - 1, Math.floor(c.z / SL))].z].k === 6;
      if (tie && c.op) polvo(c.x, cz + 300, 0.8);
      som(c.x, cz, 0.32);
      const q = put(c.t, c.x, cz);
      if (q && n > 0.2) {
        for (const o of [0.17, 0.83]) {
          luz(q[0] + q[2] * o, q[1] + q[3] * 0.62, q[2] * (c.op ? 0.42 : 0.2), c.op ? '#ffe6a8' : '#ff3a50', 0.75 * n);
          if (c.op && !LU.length) luz(q[0] + q[2] * o, q[1] + q[3] * 1.12, q[2] * 0.5, '#ffe0a0', 0.3 * n, q[2] * 0.12);
        }
      }
      if (tie && !c.op) polvo(c.x, cz - 120, 1);
    }
    if (!yo && z < ZP) {
      yo = 1;
      yoDraw(D, pX, pY, n);
    }
    if (z < 420) continue;
    for (const o of s.sp) {
      const q = put(o.t, o.x, z);
      if (q && n > 0.2) {
        if (o.t === 'farol' || o.t === 'farolD') {
          const sd = o.t === 'farol' ? 1 : -1,
            x = q[0] + q[2] * (sd > 0 ? 0.47 : 0.53);
          luz(x, q[1] + q[3] * 0.05, q[2] * 0.55, '#ffd890', 0.8 * n);
          if (!LU.length) luz(x + sd * q[2] * 0.2, q[1] + q[3], q[2] * 1.5, '#ffc870', 0.42 * n, q[2] * 0.34);
        } else if (o.t === 'completos') luz(q[0] + q[2] * 0.5, q[1] + q[3] * 0.55, q[2] * 0.8, '#ff9a50', 0.5 * n);
        else if (o.t === 'tambor') luz(q[0] + q[2] * 0.5, q[1] + q[3] * 0.2, q[2] * (1.7 + Math.sin(T * 13 + i) * 0.2), '#ff7a30', 0.7 * n);
      }
    }
    if (s.sem) {
      const r = s.rojo > 0 || s.rojo === undefined;
      for (const u of [-1.28, 1.28]) {
        const q = put(r ? 'semR' : 'semV', u, z);
        if (q) {
          const x = q[0] + q[2] * 0.5,
            y = q[1] + q[3] * (r ? 0.07 : 0.2);
          luz(x, y, q[2] * 1.5, r ? '#ff2a3a' : '#3aff8a', 0.9);
          if (!LU.length) luz(x - Math.sign(u) * q[2], q[1] + q[3], q[2] * 3, r ? '#ff2a3a' : '#3aff8a', 0.35, q[2] * 0.6);
        }
      }
    }
    if (s.hz && !(s.used === 1)) {
      const t = s.hz,
        it = t === 'moneda' || t === 'cafe' || t === 'completo',
        fl = t === 'bache' || t === 'flecha';
      if (!fl) som(s.hx, z, it ? 0.09 : 0.2);
      let nm = t;
      if (t === 'ladron' || t === 'perro' || t === 'zorro' || t === 'caballo' || t === 'cabra')
        nm = t + (Math.floor(T * (s.mv ? 8 : 3) + i) & 1) + (t !== 'ladron' && s.mv < 0 ? '' : t === 'ladron' ? '' : 'd');
      const q = put(nm, s.hx, z, it ? -7 - Math.sin(T * 6 + i) * 3 : 0);
      if (q && n > 0.2 && (it || t === 'flecha')) luz(q[0] + q[2] / 2, q[1] + q[3] / 2, q[2] * 1.1, t === 'flecha' ? '#4ac8ff' : '#ffc93d', 0.45);
    }
  }
  if (D.turbo > 0 && !calm) {
    X.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 26; i++) {
      const a = ((i * 137.5 + Math.floor(T * 24) * 47) % 360) / 57.3,
        r = W * 0.3 + (i % 5) * 12 * Q,
        q = (18 + (i % 3) * 12) * Q,
        x = W / 2 + Math.cos(a) * r,
        y = hor + 20 * Q + Math.sin(a) * r * 1.1;
      X.globalAlpha = 0.4;
      LN(X, '#ffe9c0', Q * 0.8, [
        [x, y],
        [x + Math.cos(a) * q, y + Math.sin(a) * q],
      ]);
    }
    X.globalAlpha = 1;
    X.globalCompositeOperation = 'source-over';
  }
  /* nube de polvo que tapa la vista y aviso de adelantamiento */
  if (D.pol > 0.02) {
    X.globalAlpha = D.pol * 0.42;
    R_('#e0bd92', 0, hor * 0.7, W, H);
    for (let i = 0; i < 12; i++) {
      const t = (T * 0.5 + i * 0.083) % 1;
      X.globalAlpha = D.pol * 0.5 * (1 - t);
      disco('#ecd0aa', ((((i * 97) % W) + T * 40 * Q) % (W + 60)) - 30, hor + ((i * 61) % Math.round(H * 0.5)) - t * 20 * Q, (10 + t * 26) * Q);
    }
    X.globalAlpha = 1;
  }
  for (const c of D.cars)
    if (c.ad && c.z < D.pos + ZP && Math.floor(T * 7) % 2) rot('¡!', clamp(sxz(c.x, ZP), 12 * Q, W - 12 * Q), pY + 16 * Q, '#ffe08a', Q * 2);
  drPart(D, pX, pY);
  drLluvia(D, hor);
  {
    X.fillStyle = RGv(X);
    X.fillRect(0, 0, W, H);
  }
  D.pop.forEach((o, i) =>
    rot(o.s, clamp(pX, o.s.length * 4 * Q + 4, W - o.s.length * 4 * Q - 4), pY - (50 + o.t * 26 + (D.pop.length - 1 - i) * 11) * Q, o.c, Q),
  );
  if (D.rn > 1 && D.rt > 0) {
    const z = Math.max(1, Math.round(Q * (D.rt > 4.8 ? 2 : 1.5))),
      x = W - 24 * Q,
      y = Math.round(Math.max((72 * H) / innerHeight, H * 0.03)) + 22 * Q,
      c = ['#fff6ee', '#fff6ee', '#8fe08a', '#8fd8ff', '#ffe08a', '#ff9a5a'][D.rn];
    rot('x' + D.rn, x, y, c, z);
    R_('#1a1030', x - 15 * Q, y + 4 * Q, 30 * Q, 4 * Q);
    R_(c, x - 14 * Q, y + 5 * Q, 28 * Q * clamp(D.rt / 5), 2 * Q);
  }
  if (D.flash > 0) {
    X.globalAlpha = D.flash * 2;
    R_('#fff', 0, 0, W, H);
    X.globalAlpha = 1;
  }
  if (D.up) brillo(D, sx, sy);
  retro(D, n);
  if (D.cd > 0 || (D.v < VM * 0.35 && D.pos < 9000 && D.cd > -1 && !D.hit && D.pos > 0)) {
    const s = D.cd > 0 ? String(Math.ceil(D.cd / 0.9)) : '¡YA!';
    rot(s, W / 2, H * 0.56, D.cd > 0 ? '#ffe08a' : '#8fe08a', Q * (D.cd > 0 ? 5 : 4));
  }
}
let vin;
const RGv = c =>
  vin && vin.w === W && vin.h === H
    ? vin.g
    : (vin = {
        w: W,
        h: H,
        g: (() => {
          const g = c.createRadialGradient(W / 2, H * 0.52, Math.min(W, H) * 0.35, W / 2, H * 0.52, Math.max(W, H) * 0.72);
          g.addColorStop(0, 'rgba(12,4,40,0)');
          g.addColorStop(1, 'rgba(12,4,40,.42)');
          return g;
        })(),
      }).g;
/* auto y camioneta vistos desde atras */
function atras(c, up, nb, L, br, C) {
  for (const q of [-1, 1]) {
    RR(c, '#15112a', q > 0 ? 56 : -108, -52, 52, 54, 12);
    RR(c, '#2b2444', q > 0 ? 60 : -104, -48, 44, 8, 4);
    RR(c, '#4a4365', q > 0 ? 68 : -96, -40, 28, 30, 6);
    for (let j = 0; j < 3; j++) RR(c, '#15112a', q > 0 ? 68 : -96, -36 + j * 9, 28, 3);
  }
  /* la nuca es la misma escultura, girada */
  const hd = (y, l = L) => {
      c.save();
      c.translate(0, y + 3);
      c.scale(1.12, 1.12);
      head(c, l, { giro: Math.PI + (l === L ? 0.12 : -0.12) });
      c.restore();
    },
    an = Math.min(50, ANCHO[L.body] * 1.15);
  if (up) {
    P(c, '#e9e4f2', [
      [-86, -84],
      [-68, -176],
      [68, -176],
      [86, -84],
    ]);
    RR(c, '#fff', -68, -180, 136, 8, 4);
    RR(c, '#ff9a50', -22, -184, 12, 5, 2);
    RR(c, '#ff9a50', 10, -184, 12, 5, 2);
    P(c, '#33406b', [
      [-70, -90],
      [-56, -166],
      [56, -166],
      [70, -90],
    ]);
    if (C)
      for (const [q, l] of [
        [31, C],
        [-31, L],
      ]) {
        const a = Math.min(36, ANCHO[l.body] * 0.85);
        c.save();
        c.beginPath();
        c.rect(-64, -190, 128, 120);
        c.clip();
        RR(c, CO[l.coat], q - a, -110, a * 2, 40, 12);
        c.translate(q, -24);
        c.scale(0.8, 0.8);
        hd(-126, l);
        c.restore();
      }
    else {
      RR(c, CO[L.coat], -an, -112, an * 2, 40, 14);
      hd(-128);
    }
    P(c, 'rgba(160,190,240,.55)', [
      [36, -166],
      [50, -166],
      [60, -110],
      [48, -110],
    ]);
    for (let i = 0; i < Math.min(8, nb); i++) crate(c, -57 + (i % 4) * 38, -86 - (i > 3 ? 33 : 0), 35);
    RR(c, '#f1edf8', -112, -82, 224, 56, 8);
    RR(c, '#c3b9d8', -112, -46, 224, 20, [0, 0, 8, 8]);
    RR(c, '#d6cee8', -72, -74, 144, 24, 4);
    RR(c, '#fff', -108, -81, 216, 4, 2);
    RR(c, '#ff7259', -112, -60, 224, 7);
    RR(c, '#8f86ac', -14, -72, 28, 6, 3);
    RR(c, '#4a4365', -106, -28, 212, 13, 5);
    RR(c, '#6e668c', -100, -27, 200, 3, 1);
    RR(c, '#fff', -24, -46, 48, 15, 3);
    RR(c, '#33406b', -18, -41, 36, 4, 1);
    RR(c, '#8a8f9f', 62, -18, 18, 7, 3);
  } else {
    RR(c, '#ff7259', -108, -92, 216, 66, 24);
    P(c, '#ff7259', [
      [-80, -84],
      [-62, -160],
      [62, -160],
      [80, -84],
    ]);
    RR(c, '#ff9a80', -60, -164, 120, 8, 5);
    P(c, '#33406b', [
      [-64, -88],
      [-50, -150],
      [50, -150],
      [64, -88],
    ]);
    RR(c, CO[L.coat], -an * 0.95, -104, an * 1.9, 24, 12);
    hd(-116);
    P(c, 'rgba(160,190,240,.55)', [
      [32, -150],
      [45, -150],
      [54, -104],
      [43, -104],
    ]);
    RR(c, '#ff7259', -108, -84, 216, 40, 14);
    RR(c, '#ffb09a', -96, -84, 192, 5, 3);
    RR(c, '#e85f4a', -62, -76, 124, 22, 6);
    RR(c, '#c9483f', -108, -52, 216, 26, [0, 0, 16, 16]);
    RR(c, '#8f2f34', -100, -34, 200, 7, 3);
    RR(c, '#fff', -26, -50, 52, 17, 3);
    RR(c, '#33406b', -20, -44, 40, 4, 1);
    RR(c, '#8a8f9f', 58, -22, 20, 8, 3);
    LN(c, '#8a8f9f', 2, [
      [70, -160],
      [78, -190],
    ]);
  }
  for (const q of [-1, 1]) {
    RR(c, br ? '#ffb0a8' : '#c42040', q * 94 - 14, -76, 28, 22, 5);
    RR(c, br ? '#fff' : '#ff6a78', q * 94 - 10, -73, 20, 7, 3);
  }
}
const yoPieza = (D, tl, nn, br) => {
  const L = me(),
    C = D.up ? eq() : 0,
    s = (BASE * QR * 560 * 1.18) / 216,
    w = Math.ceil(270 * s),
    h = Math.ceil(236 * s);
  return pieza('mv' + (D.up ? 1 : 0) + G.box + lk(L) + (C ? lk(C) : '') + '_' + tl + nn + br, () =>
    hornear(
      w,
      h,
      s,
      135,
      218,
      g => {
        g.rotate(tl * 0.038);
        atras(g, D.up, G.box, L, br, C);
        g.globalCompositeOperation = 'source-atop';
        g.fillStyle = GR(g, 0, -190, 0, 0, 'rgba(190,200,255,.16)', 'rgba(0,0,0,0)', 'rgba(16,8,50,.32)');
        g.fillRect(-200, -300, 400, 400);
        if (nn) {
          g.fillStyle = 'rgba(24,16,72,.2)';
          g.fillRect(-200, -300, 400, 400);
        }
      },
      '#1a1030',
      2,
    ),
  );
};
/* el fantasma es tu mismo auto, azulado */
function yoFant(D) {
  return pieza('yof' + D.up + lk(me()) + (D.up ? G.con : '') + Q + W, () => {
    const o = yoPieza(D, 0, 0, 0),
      c = document.createElement('canvas');
    c.width = o.width;
    c.height = o.height;
    const g = c.getContext('2d');
    g.drawImage(o, 0, 0);
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = 'rgba(120,200,255,.55)';
    g.fillRect(0, 0, c.width, c.height);
    return c;
  });
}
function yoDraw(D, x, y, n) {
  const tl = D.hit > 0 && !calm ? Math.round(Math.sin(T * 26) * 2) : clamp(Math.round((D.vx / 1.75) * 3), -3, 3),
    nn = n > 0.45 ? 1 : 0,
    s = (BB * 560 * 1.18) / 216,
    br = D.hit > 0 || D.done > 0 || (key.a && !D.up && mode === 'play') ? 1 : 0,
    c = yoPieza(D, tl, nn, br),
    h = D.air * Q * 0.42;
  X.globalAlpha = 0.42;
  E(X, '#0c0628', x, y, 112 * s * (1 - h / (H * 0.6)), 11 * s);
  X.globalAlpha = 1;
  const bn = !calm && D.v > 1500 && !h ? (Math.sin(T * 42) * 0.6 * Q) / 2 : 0,
    yy = y - h - bn;
  if (D.esc > 0 && (D.esc > 1.2 || Math.floor(T * 10) % 2))
    luz(x, yy - 90 * s, 190 * s, ['#ff5a6a', '#ffc93d', '#5affa0', '#5ac8ff'][Math.floor(T * 9) % 4], 0.75);
  if (D.inv > 0 && !D.done && Math.floor(T * 12) % 2) X.globalAlpha = 0.5;
  pon(c, x - 135 * s, yy - 218 * s);
  X.globalAlpha = 1;
  if (n > 0.2 || br)
    for (const q of [-1, 1]) {
      luz(x + q * 94 * s, yy - 64 * s, (br ? 46 : 28) * s, '#ff3048', br ? 1 : 0.7);
      luz(x + q * 94 * s, y + 3 * s, 52 * s, '#ff3048', 0.35, 10 * s);
    }
  const pa = (col, dx, q, r) => {
      X.globalAlpha = 0.75 * (1 - q);
      disco(col, dx, y - Q - q * 9 * Q, r);
      X.globalAlpha = 1;
    },
    fuera = Math.abs(D.px) > 1.05 || D.tr[D.seg[Math.floor((D.pos + ZP) / SL)].z].k === 6;
  if (D.v > 3000 && !D.done && !h) {
    if (D.turbo > 0)
      for (let i = 0; i < 8; i++) {
        const q = (T * 4 + i * 0.13) % 1,
          sd = i % 2 ? 1 : -1;
        luz(x + sd * 70 * s, yy - 14 * s + q * 6 * Q, (26 - q * 16) * s * 1.6, i % 3 ? '#ffb040' : '#ff5a30', 0.9 * (1 - q));
      }
    if (fuera || Math.abs(D.vx) > 1.3)
      for (let i = 0; i < 8; i++) {
        const q = (T * 3.2 + i * 0.29) % 1,
          sd = i % 2 ? 1 : -1;
        pa(fuera ? '#d3a874' : '#cfc9e4', x + sd * (80 * s + q * 12 * Q), q, (1.5 + q * 4.5) * Q);
      }
    if (D.der > 0.25)
      for (let i = 0; i < 10; i++) {
        const q = (T * 5 + i * 0.23) % 1,
          sd = i % 2 ? 1 : -1,
          cl = D.der > 1.1 ? '#ffa040' : '#5ac8ff';
        luz(x + sd * (84 * s + q * 13 * Q), y - 2 * Q - Math.sin(q * 3) * 8 * Q, 3.4 * Q, cl, 1 - q);
        R_('#fff', x + sd * (84 * s + q * 13 * Q), y - 2 * Q - Math.sin(q * 3) * 8 * Q, Q * 0.7, Q * 0.7);
      }
  }
  for (const f of D.fly)
    if (f.t > 0) {
      const fx = x + f.s * (16 + f.t * 70) * Q,
        fy = y - (34 + f.t * 70 - f.t * f.t * 110) * Q;
      if (f.m) disco('#ffc93d', fx, fy, 2.4 * Q);
      else
        X.drawImage(
          pieza('cajaG', () => hornear(34, 34, 1, 17, 17, g => crate(g, 0, 0, 30))),
          Math.round(fx - 8 * Q),
          Math.round(fy - 8 * Q),
          Math.round(17 * Q),
          Math.round(17 * Q),
        );
    }
}
function brillo(D, sx, sy) {
  const v = D.vis,
    g = D.gl * (1 - v * 0.82);
  if (g > 0.01) {
    R_(`rgba(255,247,222,${g * 0.62})`, 0, 0, W, H);
    luz(sx, sy, H * 0.62, '#fff0c0', g);
    luz(sx, sy, H * 0.3, '#ffffff', g);
    for (let i = 1; i < 6; i++) {
      X.globalAlpha = g * 0.3;
      disco(
        ['#ffb0a0', '#ffe08a', '#a9e0ff', '#ffc0e0', '#c0ffd0'][i - 1],
        lerp(sx, W * 0.7, i * 0.26),
        lerp(sy, H * 0.86, i * 0.22),
        (3 + i * 3) * Q,
      );
      X.globalAlpha = 1;
    }
  }
  if (v > 0.02) {
    const h = Math.round(H * 0.36 * v);
    R_('#1a1030', 0, 0, W, h + Q);
    X.fillStyle = GR(X, 0, 0, 0, h, '#6a5a98', '#54467e');
    X.fillRect(0, 0, W, h);
    R_('#8575b0', 0, h - 4 * Q, W, 2 * Q);
    R_('#4a3d6e', W / 2 - 24 * Q, h - 14 * Q, 48 * Q, 6 * Q);
    for (let x = 6 * Q; x < W; x += 8 * Q) R_('#6f5f9c', x, 0, 1, h - 6 * Q);
  }
}
function retro(D, n) {
  const C = D.up ? eq() : 0,
    w = (C ? 60 : 34) * Q,
    h = 23 * Q,
    x = 7 * Q,
    top = Math.round(Math.max((72 * H) / innerHeight, H * 0.03)) + 2 * Q,
    z = 0.36 * Q;
  R_('#1a1030', x - 3 * Q, top - 3 * Q, w + 6 * Q, h + 6 * Q);
  R_('#77679f', x - 2 * Q, top - 2 * Q, w + 4 * Q, h + 4 * Q);
  X.fillStyle = GR(X, 0, top, 0, top + h, lisa(mixA(rgb('#8fc4ea'), rgb('#2b2458'), n)), lisa(mixA(rgb('#c9e4f4'), rgb('#4a3a80'), n)));
  X.fillRect(x, top, w, h);
  X.save();
  X.beginPath();
  X.rect(x, top, w, h);
  X.clip();
  const gl = D.gl * (1 - D.vis) > 0.25,
    ge = { eyes: D.hit > 0 || D.air > 8 ? 'ouch' : gl ? 'sq' : 0, mouth: D.hit > 0 || D.air > 8 ? 'o' : gl ? 'grr' : 0 },
    p1 = x + 16 * Q;
  R_(CO[me().coat], p1 - 12 * Q, top + 20 * Q, 25 * Q, 8 * Q);
  cara(p1, top + 13 * Q, z, me(), ge);
  if (C) {
    R_(CO[C.coat], x + 32 * Q, top + 20 * Q, 25 * Q, 8 * Q);
    cara(x + 44 * Q, top + 13 * Q, z, C, ge);
  }
  X.restore();
  for (let i = 0; i < (D.par || 0); i++) {
    const y = top + h + 6 * Q,
      q = x + i * 9 * Q;
    R_('#1a1030', q - Q, y - Q, 8 * Q, 6 * Q);
    R_('#8fd8ff', q, y, 6 * Q, 4 * Q);
    R_('#e9f8ff', q, y, 6 * Q, Q);
  }
}
