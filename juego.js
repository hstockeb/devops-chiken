/* Juego: etapas, pista en perspectiva y flujo. W y H son pixeles del juego, no de la pantalla. */
'use strict';
const $ = id => document.getElementById(id),
  cv = $('c'),
  X = cv.getContext('2d');
let W = 200,
  H = 380,
  PX = 2;
const key = { l: 0, r: 0, a: 0 };
let vuelve = 0,
  G = {
    yo: { n: '', who: 0, hair: 0, hc: 1, body: 1, skin: 1, coat: 0, ojo: 0, rop: 0, ext: 0 },
    dif: 1,
    con: 0,
    nc: ['', '', '', ''],
    sueldo: 1500000,
    usd: 0,
    dolar: 3000,
    vid: 4,
    ganadas: 0,
    stage: -1,
    min: 375,
    box: 0,
    tot: 0,
    lost: 0,
    hits: 0,
    mon: 0,
    cafe: 0,
    mejor: 0,
    rojos: 0,
    alc: 0,
    mj: {},
  };
try {
  const s = JSON.parse(localStorage.getItem('turno-obs3')),
    v = s ? 0 : JSON.parse(localStorage.getItem('turno-obs2'));
  if (s && s.yo) {
    Object.assign(G, s, { yo: { ...G.yo, ...s.yo } });
    vuelve = 1;
  }
  /* partidas de antes, con dos personajes: queda el elegido, sin el nombre que proponia el juego */
  else if (v && v.looks) {
    const y = v.looks[v.sel] || v.looks[0];
    Object.assign(G, {
      yo: { ...G.yo, ...y, n: ['Beto', 'Toño'].includes(y.n) ? '' : y.n || '', who: y.who | 0 },
      sueldo: v.sueldo,
      usd: v.usd,
      dolar: v.dolar,
      mejor: v.mejor || 0,
    });
  }
} catch (e) {}
const save = () => {
  try {
    localStorage.setItem(
      'turno-obs3',
      JSON.stringify({
        yo: G.yo,
        dif: G.dif,
        con: G.con,
        nc: G.nc,
        sueldo: G.sueldo,
        usd: G.usd,
        dolar: G.dolar,
        mejor: G.mejor,
        alc: G.alc,
        mj: G.mj,
      }),
    );
  } catch (e) {}
};
const me = () => G.yo,
  nom = () => (G.yo.n || '').trim(),
  eq = () => EQUIPO[G.con],
  nomC = () => (eq() ? (G.nc[G.con] || '').trim() : ''),
  sal = () => (G.usd ? G.dolar : G.sueldo),
  /* dificultad elegida: esp separa los obstaculos, vel la velocidad, t el plazo, cur la fuerza de las curvas, toq el ancho de los choques. El sueldo suma encima; en dolares es 2, imposible a proposito */
  niv = () =>
    [
      { esp: 2.1, vel: 0.76, t: 1.5, cur: 0.5, toq: 0.78, v: 8, b: -0.7 },
      { esp: 1.55, vel: 0.86, t: 1.3, cur: 0.72, toq: 0.88, v: 6, b: -0.4 },
      { esp: 1.18, vel: 0.97, t: 1.05, cur: 0.85, toq: 0.94, v: 5, b: 0 },
    ][G.usd ? 2 : G.dif],
  hard = () => (G.usd ? 2 : niv().b + ((G.sueldo - 5e5) / 45e5) * (G.dif === 2 ? 1 : 0.7)),
  vidas = () => (G.usd ? 1 : niv().v - (G.sueldo > 3e6 ? 1 : 0)),
  money = n =>
    (G.usd ? 'US$' : '$') +
    Math.round(n)
      .toString()
      .replace(/\B(?=(\d{3})+$)/g, '.');
let S = null,
  mode = 'create',
  freeze = 0,
  trauma = 0;

/* ---------- sonido ---------- */
let ac,
  eng,
  engG,
  snd = true,
  mudo;
/* iPhone: el interruptor de silencio calla Web Audio salvo que la pagina se declare "playback" (iOS 17+); en los anteriores lo logra un audio en silencio sonando de fondo */
function canal() {
  try {
    if (navigator.audioSession) {
      navigator.audioSession.type = snd ? 'playback' : 'ambient';
      return;
    }
    if (!/iPhone|iPad|iPod/.test(navigator.userAgent) && !(/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1)) return;
    if (!mudo) {
      const n = 8e3,
        v = new DataView(new ArrayBuffer(44 + n)),
        w = (o, t) => [...t].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
      w(0, 'RIFF');
      v.setUint32(4, 36 + n, true);
      w(8, 'WAVEfmt ');
      v.setUint32(16, 16, true);
      v.setUint16(20, 1, true);
      v.setUint16(22, 1, true);
      v.setUint32(24, 8e3, true);
      v.setUint32(28, 8e3, true);
      v.setUint16(32, 1, true);
      v.setUint16(34, 8, true);
      w(36, 'data');
      v.setUint32(40, n, true);
      for (let i = 0; i < n; i++) v.setUint8(44 + i, 128);
      mudo = new Audio(URL.createObjectURL(new Blob([v], { type: 'audio/wav' })));
      mudo.loop = true;
      mudo.setAttribute('playsinline', '');
    }
    if (snd && !document.hidden) {
      if (mudo.paused) mudo.play().catch(() => {});
    } else mudo.pause();
  } catch (e) {}
}
/* el boton muestra lo que de verdad pasa: tachado si esta apagado o si el navegador tiene el audio detenido */
const trabado = () => !!ac && ac.state !== 'running';
function pintaSon() {
  const on = snd && !trabado();
  $('mute').setAttribute('aria-pressed', on);
  $('wav').style.display = on ? '' : 'none';
  $('nowav').style.display = on ? 'none' : '';
}
function audio() {
  canal();
  try {
    if (!ac) {
      ac = new (window.AudioContext || webkitAudioContext)();
      eng = ac.createOscillator();
      eng.type = 'sawtooth';
      const f = ac.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = 240;
      engG = ac.createGain();
      engG.gain.value = 0;
      eng.connect(f);
      f.connect(engG);
      engG.connect(ac.destination);
      eng.start();
      Musica.inicia(ac);
      if (!snd) Musica.volumen(0);
      ac.onstatechange = pintaSon;
    }
    if (ac.state !== 'running') ac.resume().catch(() => {});
  } catch (e) {}
}
function beep(f, d = 0.12, type = 'square', v = 0.06, to = f, w = 0) {
  if (!ac || !snd) return;
  const o = ac.createOscillator(),
    g = ac.createGain(),
    t = ac.currentTime + w;
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(30, to), t + d);
  g.gain.setValueAtTime(v, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + d);
  o.connect(g);
  g.connect(ac.destination);
  o.start(t);
  o.stop(t + d);
}
const motor = v => {
  if (ac) {
    engG.gain.setTargetAtTime(snd && v > 0 ? 0.02 + 0.02 * v : 0, ac.currentTime, 0.1);
    eng.frequency.setTargetAtTime(42 + v * 70, ac.currentTime, 0.1);
  }
};

/* ---------- utilidades de pixel ---------- */
const azar = (a, b) => {
  let h = (Math.imul(a, 374761393) + Math.imul(b, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return h >>> 16;
};
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
const u32 = a => ((255 << 24) | (q5(a[2]) << 16) | (q5(a[1]) << 8) | q5(a[0])) >>> 0,
  cq = a => `rgb(${q5(a[0])},${q5(a[1])},${q5(a[2])})`;
const R_ = (f, x, y, w, h) => {
  X.fillStyle = f;
  X.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
};
const disco = (f, x, y, r) => {
  X.fillStyle = f;
  x = Math.round(x);
  y = Math.round(y);
  r = Math.round(r);
  for (let j = -r; j < r; j++) {
    const a = Math.round(Math.sqrt(r * r - (j + 0.5) ** 2));
    if (a > 0) X.fillRect(x - a, y + j, a * 2, 1);
  }
};
const halo = (x, y, r, c, a) => {
  for (const q of [1, 0.72, 0.45]) {
    X.globalAlpha = a * (1.15 - q);
    disco(c, x, y, r * q);
  }
  X.globalAlpha = 1;
};
const pon = (c, x, y) => X.drawImage(c, Math.round(x), Math.round(y));
const rot = (s, x, y, f = '#fff6ee', z = 1) => {
  X.font = 8 * z + 'px "Press Start 2P",monospace';
  X.textAlign = 'center';
  X.fillStyle = '#1a1030';
  for (const [a, b] of [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
    [1, 1],
  ])
    X.fillText(s, Math.round(x) + a * z, Math.round(y) + b * z);
  X.fillStyle = f;
  X.fillText(s, Math.round(x), Math.round(y));
};
const lk = L => [L.who, L.hair, L.hc, L.body, L.skin, L.coat, L.ojo | 0, L.rop | 0, L.ext | 0].join('');
/* personaje horneado: pies en x,y */
function gente(x, y, s, L, o = {}) {
  const q = { ...o };
  if (o.mv) q.walk = ((Math.round(o.walk / (TAU / 8)) % 8) * TAU) / 8;
  else q.fr = Math.floor(T * 2.6 + (o.ph || 0)) % 2;
  q.bl = Math.floor(T * 7 + (o.ph || 0) * 9) % 26 === 0;
  q.cold = Math.round((o.cold || 0) * 4) / 4;
  q.noShadow = 1;
  const w = Math.ceil(280 * s),
    h = Math.ceil(170 * s),
    an = (ANCHO[L.body] + 16) * s,
    k = 'm' + lk(L) + s.toFixed(2) + JSON.stringify(q);
  const c = pieza(k, () => hornear(w, h, s, 140, 152, g => man(g, 0, 0, 1, L, q), '#1a1030', s > 0.7 ? 2 : 3));
  const sh = o.cold > 0.4 && !calm ? Math.floor(T * 18) % 2 : 0;
  if (!o.noShadow) R_('rgba(16,8,40,.4)', x - an, y - 1, an * 2, 3);
  pon(c, x - 140 * s + sh, y - 152 * s - (o.air || 0));
}
const cara = (x, y, s, L, o = {}) => {
  const q = { ...o, bl: Math.floor(T * 7) % 26 === 0 };
  pon(
    pieza('m!' + lk(L) + s + JSON.stringify(q), () => hornear(Math.ceil(76 * s), Math.ceil(84 * s), s, 38, 46, g => head(g, L, q))),
    x - 38 * s,
    y - 46 * s,
  );
};
const caja = (x, y) =>
  pon(
    pieza('caja', () => hornear(17, 17, 0.5, 17, 17, g => crate(g, 0, 0, 30))),
    x - 8.5,
    y - 8.5,
  );

/* ---------- cielo y fondo ---------- */
const SKY = [
  [0, '#0d0a2c', '#1d1748', '#352a70'],
  [0.3, '#1a1548', '#4a3080', '#8a4d92'],
  [0.55, '#303a80', '#a85c98', '#ff8a72'],
  [0.78, '#4a7cc4', '#f5a090', '#ffd98a'],
  [1, '#3f9be0', '#8fd0f0', '#fff0c4'],
];
function skyC(l) {
  let i = 0;
  while (i < SKY.length - 2 && SKY[i + 1][0] < l) i++;
  const a = SKY[i],
    b = SKY[i + 1],
    t = clamp((l - a[0]) / (b[0] - a[0]));
  return [1, 2, 3].map(j => mixA(rgb(a[j]), rgb(b[j]), t));
}
const STARS = Array.from({ length: 70 }, () => [Math.random(), Math.random(), Math.random() < 0.2 ? 2 : 1, Math.random() * 6]);
function cielo(l, hor) {
  const s = skyC(l),
    n = 26,
    h = Math.ceil(hor / n);
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1),
      c = t < 0.5 ? mixA(s[0], s[1], t * 2) : mixA(s[1], s[2], t * 2 - 1);
    R_(cq(c), 0, i * h, W, h);
  }
  const a = 1 - ease(0.15, 0.55, l);
  if (a > 0.05)
    for (const [x, y, r, p] of STARS)
      if (Math.sin(T * 1.7 + p) > -0.7) {
        X.globalAlpha = a;
        R_(p > 3 ? '#fff' : '#c9d4ff', x * W, y * hor * 0.9, r, r);
      }
  X.globalAlpha = 1;
  return s;
}
/* Q agranda el ruido para que los cerros mantengan su forma en alta resolucion */
const ruido = (x, j) =>
  0.5 +
  0.28 * Math.sin(x * 0.031 * (1 + j * 0.6) + j * 2) +
  0.16 * Math.sin(x * 0.083 + j) +
  0.08 * Math.sin(x * 0.21 + j * 4) +
  0.04 * Math.sin(x * 0.61);
/* la franja de cerros se dibuja una vez, 256 columnas mas ancha que la pantalla, y despues solo se corre */
const franja = {};
function cerros(j, off, hor, h, cols, nieve) {
  off = Math.round(off * Q);
  const k = [W, Q, h, hor | 0, cols, nieve].join(),
    b = Math.floor(off / 256) * 256,
    al = Math.ceil(h) + 3;
  let f = franja[j];
  if (!f || f.k !== k || f.b !== b) {
    const c = f ? f.c : document.createElement('canvas');
    c.width = W + 256;
    c.height = al;
    const g = c.getContext('2d'),
      R = (q, x, y, w, a) => {
        g.fillStyle = q;
        g.fillRect(x, y, w, a);
      };
    f = franja[j] = { k, b, c };
    for (let x = 0; x < W + 256; x++) {
      const v = ruido((x + b) / Q, j) * h,
        v2 = ruido((x + b) / Q - 4, j) * h,
        y = al - 2 - Math.round(v),
        lit = v > v2 - 0.15;
      R(lit ? cols[0] : cols[1], x, y, 1, al - y);
      if (nieve && v > h * 0.6) R(lit ? nieve[0] : nieve[1], x, y, 1, Math.round((v - h * 0.6) * 0.75) + ((x + b) & 1));
      else if ((x + b) % 3 === 0) R(lit ? cols[1] : cols[0], x, y + 3 + ((((x * 7 + b * 7) % 9) + 9) % 9), 1, 2);
    }
  }
  X.drawImage(f.c, b - off, Math.round(hor) - al + 2);
}
const cumbre = (x, hor, sz, l) => {
  const b = Math.round(l * 6) / 6,
    z = Math.round(sz * 12) / 12,
    w = Math.round(170 * z),
    h = Math.round(120 * z);
  pon(
    pieza('cum' + b + z, () =>
      hornear(w, h, z, 85, 118, g => {
        const a = mix('#3b3070', '#b08a96', b),
          d = mix('#2a2158', '#86647e', b),
          sn = mix('#8d86c8', '#fff4ee', b);
        P(g, a, [
          [-84, 2],
          [-60, -26],
          [-46, -40],
          [-30, -66],
          [-18, -74],
          [20, -74],
          [32, -58],
          [48, -44],
          [62, -22],
          [84, 2],
        ]);
        P(g, d, [
          [-84, 2],
          [-60, -26],
          [-46, -40],
          [-30, -66],
          [-18, -74],
          [-4, -74],
          [-10, -52],
          [-24, -36],
          [-18, -18],
          [-34, 2],
        ]);
        P(g, d, [
          [20, -74],
          [28, -50],
          [22, -30],
          [34, -10],
          [30, 2],
          [44, 2],
          [40, -20],
          [34, -44],
        ]);
        P(g, sn, [
          [-30, -66],
          [-18, -74],
          [20, -74],
          [30, -60],
          [18, -64],
          [10, -56],
          [0, -64],
          [-12, -56],
          [-18, -64],
        ]);
        dome(g, 0, -73, 0.56, b);
      }),
    ),
    x - w / 2,
    hor - h + 2,
  );
};

/* ---------- carga ---------- */
function camLado(g) {
  const x = 0;
  RR(g, '#a79cc4', 8, -60, 160, 14);
  P(g, '#e9e4f2', [
    [2, -62],
    [158, -62],
    [158, -112],
    [208, -112],
    [230, -66],
    [264, -58],
    [268, -20],
    [2, -20],
  ]);
  RR(g, '#ff7259', 2, -44, 266, 8);
  RR(g, '#c3b9d8', 2, -34, 266, 14);
  P(g, '#33406b', [
    [168, -103],
    [203, -103],
    [221, -66],
    [168, -66],
  ]);
  P(g, '#7f9fd0', [
    [172, -103],
    [184, -103],
    [176, -66],
    [168, -66],
  ]);
  RR(g, '#ffc93d', 256, -54, 10, 12, 3);
  RR(g, '#e0304a', 0, -58, 8, 16, 2);
  for (const q of [52, 214]) {
    E(g, '#15112a', q, -18, 23);
    E(g, '#a9a3c4', q, -18, 11);
    E(g, '#fff6ee', q - 3, -21, 4);
  }
}
/* ---------- crear y llegada ---------- */
function drCreate() {
  const par = mode === 'equipo',
    m = $(par ? 'par' : 'make').getBoundingClientRect(),
    side = m.left > 10,
    f = H / innerHeight,
    aw = side ? m.left * f : W,
    ah = Math.round(side ? H : m.top * f),
    gy = ah - (side ? Math.round(H * 0.16) : 10),
    dos = par && eq();
  cielo(0.14, gy);
  cerros(0, T * 2, gy, ah * 0.4, ['#3d3274', '#30276a'], ['#7c78c0', '#5d58a0']);
  cumbre(aw * (dos ? 0.5 : 0.2), gy, clamp(ah / 150, 0.6, 1.3), 0.2);
  R_('#4a4082', 0, gy - 3, W, H);
  for (let y = gy - 3; y < ah; y += 2) R_('#574b92', 0, y, W, 1);
  const s = Math.round(clamp(Math.min((ah - 34) / 135, aw / (dos ? 200 : 130)), 0.45, 1.3) * 20) / 20,
    x = aw * (dos ? 0.27 : 0.58);
  halo(dos ? aw * 0.73 : x, gy - 58 * s, 62 * s, '#ffe08a', 0.35);
  if (dos) gente(aw * 0.73, gy + 3, s, eq(), { face: -1, ph: 1, up: T % 5 < 1 ? 1 : 0 });
  {
    const vu = (T - (gente.v || -9)) / 1.1;
    gente(x, gy + 3, s, me(), {
      face: 1,
      ph: 0,
      ...(vu < 1 ? { giro: gr(34) + (Math.round(vu * 12) * TAU) / 12 } : {}),
      up: !par && T % 6 < 1.1 && vu > 1 ? 1 : 0,
    });
  }
  if (!par && nom()) rot(nom(), clamp(x, nom().length * 4 + 3, aw - nom().length * 4 - 3), side ? gy + 17 : Math.max(12, gy - 150 * s), '#ffe08a');
}
function drFin() {
  const r = $('card').firstElementChild.getBoundingClientRect(),
    side = innerWidth > innerHeight,
    h = Math.round(side ? H * 0.82 : Math.max((r.top / innerHeight) * H, H * 0.24)),
    gy = h - 14,
    W0 = W;
  cielo(0.95, gy);
  halo(W * 0.16, gy * 0.42, 40, '#fff2b0', 0.4);
  disco('#fffdf0', W * 0.16, gy * 0.42, 12);
  if (side) W = Math.round((r.left / innerWidth) * W0);
  const W1 = W;
  W = W0;
  cerros(0, 10, gy, h * 0.3, ['#c4a4cc', '#a888b8'], ['#fff4f4', '#e0cce8']);
  R_('#c98f6c', 0, gy - 3, W, H);
  for (let i = 0; i < 30; i++) R_('#ba7f62', (i * 47) % W, gy + ((i * 13) % 14), 4, 1);
  W = W1;
  pon(
    pieza('domoG', () => hornear(134, 92, 1, 68, 86, g => dome(g, 0, 0, 1.02, 1))),
    W * (eq() ? 0.72 : 0.62) - 60,
    gy - 86,
  );
  for (let i = 0; i < Math.min(4, G.box); i++) caja(W * 0.43 + i * 9 - (i > 1 ? 14 : 0), gy - 5 - (i > 1 ? 15 : 0));
  {
    const u = Math.floor(T * 2) % 2;
    if (eq()) gente(W * 0.36, gy + 3, 0.5, eq(), { face: -1, ph: 1, up: u ? 0 : 1 });
    gente(W * (eq() ? 0.15 : 0.22), gy + 6, 0.55, me(), { up: u });
  }
  if (!calm)
    for (let i = 0; i < 24; i++)
      R_(['#ff7259', '#ffc93d', '#7cc8f5', '#8fe08a'][i % 4], (i * 41 + Math.sin(T + i) * 6) % W, (i * 23 + T * 26) % gy, 2, 2);
  W = W0;
}

/* ---------- flujo ---------- */
const ST = [
  {
    t: '¡Vas atrasado!',
    p: 'Son las 6:15 y entras a la oficina a las 6:30. Frena en las rojas y en los lomos de toro, y derrapa en las curvas para ganar turbo. Esquivar y derrapar seguido multiplica las monedas.',
    b: 'Manejar',
    mk: () => drive(false),
    up: upDrive,
    dr: drDrive,
    ka: 'Frenar',
    mu: 'noche',
  },
  {
    t: 'A cargar con frío',
    p: 'Sube la mayor cantidad de cajas. Arrástralas a la camioneta y tócalas para girarlas. Si te da frío, toca el fuego.',
    b: 'Cargar',
    mk: carga,
    up: upCarga,
    dr: drCarga,
    ka: null,
    mu: 'carga',
  },
  {
    t: 'A subir el cerro',
    p: 'Valle, embalse, cuesta y un último tramo de tierra con cabras y camionetas. Llega antes de las 8:45. Cada choque bota una caja, y si el sol encandila, baja la visera.',
    b: 'Subir',
    mk: () => drive(true),
    up: upDrive,
    dr: drDrive,
    ka: null,
    mu: 'ciudad',
  },
];
let viO = -1,
  obT = '',
  sayT = 0,
  ck = null,
  MP = null;
function hud(o, p, al) {
  $('hora').classList.toggle('al', !!al);
  if (o !== obT) $('obj').innerHTML = obT = o;
  $('bar').firstElementChild.style.width = clamp(p) * 100 + '%';
  const m = Math.floor(G.min),
    c = String((m / 60) | 0).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  if ($('hora').textContent !== c) $('hora').textContent = c;
  if (viO !== G.vid) {
    viO = G.vid;
    $('vid').innerHTML = '<i></i>'.repeat(Math.max(0, G.vid));
    $('vid').setAttribute('aria-label', 'Vidas: ' + G.vid);
  }
}
function say(s) {
  $('say').textContent = s;
  $('say').hidden = false;
  sayT = 2.2;
}
const show = (id, v) => {
  $(id).hidden = !v;
};
function card(t, p, nm, rows, tro, btns) {
  $('ct').textContent = t;
  $('cp').textContent = p;
  $('nm').textContent = nm;
  $('cd').innerHTML = rows.map(r => `<dt class="${r[2] || ''}">${r[0]}</dt><dd class="${r[2] || ''}">${r[1]}</dd>`).join('');
  show('cd', rows.length);
  show('tro', tro.length);
  $('tro').innerHTML = tro
    .map(
      r =>
        `<li class="${r[1] ? 'si' : ''}"><svg viewBox="0 0 10 10" shape-rendering="crispEdges"><path d="M2 0h6v1h2v3H9v1H7v1H6v2h2v2H2V8h2V6H3V5H1V4H0V1h2z"/></svg>${r[0]}</li>`,
    )
    .join('');
  $('btns').replaceChildren(
    ...btns.map(b => {
      const e = document.createElement('button');
      e.className = b[2] || 'go';
      e.innerHTML = b[0];
      e.onclick = () => {
        audio();
        beep(520, 0.08);
        b[1]();
      };
      return e;
    }),
  );
  show('card', 1);
  $('btns').firstChild.focus({ preventScroll: true });
}
/* la subida en curso queda guardada al empezar cada etapa: si se cierra la pagina, el titulo ofrece seguir */
const PART = 'turno-partida',
  CAMPOS = [
    'dif',
    'con',
    'usd',
    'dolar',
    'sueldo',
    'min',
    'box',
    'tot',
    'lost',
    'hits',
    'mon',
    'cafe',
    'vid',
    'ganadas',
    'rojos',
    'oficina',
    'falta',
    'extra',
    'sol',
    'mini',
  ];
function guarda(i) {
  try {
    if (i < 1) return localStorage.removeItem(PART);
    localStorage.setItem(PART, JSON.stringify({ i, g: Object.fromEntries(CAMPOS.map(k => [k, G[k]])) }));
  } catch (e) {}
}
function guardada() {
  try {
    const q = JSON.parse(localStorage.getItem(PART));
    return q && q.i > 0 && q.i < 4 && q.g && typeof q.g.min === 'number' ? q : null;
  } catch (e) {
    return null;
  }
}
function sigue() {
  const q = guardada();
  if (!q) return;
  Object.assign(G, q.g);
  if (G.vid < 1) G.vid = vidas();
  form();
  go(q.i);
}
/* ---------- taller ---------- */
/* las monedas de cada subida van tambien a una alcancia, que no se pierde, y ahi se compran mejoras */
const MEJ = {
    mot: ['Motor', 'Más velocidad', '<path d="M4 9h3l2-3h6v3h3v3h2v5h-2v2H9l-3-3H4z"/>'],
    neu: ['Neumáticos', 'Mejor agarre en curvas y tierra', '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.500"/>'],
    par: ['Parachoques', 'Aguanta un choque por nivel en cada pista', '<path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z"/>'],
    ima: ['Imán', 'Atrae monedas desde más lejos', '<path d="M5 4v8a7 7 0 0 0 14 0V4h-4v8a3 3 0 0 1-6 0V4zM5 8h4M15 8h4"/>'],
  },
  PRE = [30, 70, 120];
const mej = k => clamp((G.mj || {})[k] | 0, 0, 3);
function ahorra(n) {
  if (n > 0) {
    G.alc = (G.alc | 0) + n;
    save();
  }
}
function taller() {
  const g = $('tl');
  $('tm').textContent = G.alc | 0;
  g.replaceChildren(
    ...Object.entries(MEJ).map(([k, m]) => {
      const n = mej(k),
        p = PRE[n],
        b = document.createElement('button');
      b.innerHTML = `<em><svg viewBox="0 0 24 24" aria-hidden="true">${m[2]}</svg></em><span><b>${m[0]}</b><small>${m[1]}</small><i class="niv">${[0, 1, 2].map(i => `<s class="${i < n ? 'si' : ''}"></s>`).join('')}</i></span><strong class="${n > 2 ? 'fin' : ''}">${n > 2 ? 'Listo' : p}</strong>`;
      b.disabled = n > 2 || (G.alc | 0) < p;
      b.setAttribute('aria-label', `${m[0]}, nivel ${n} de 3. ${n > 2 ? 'Completo' : 'Cuesta ' + p + ' monedas'}`);
      b.onclick = () => {
        audio();
        if (n > 2 || G.alc < p) return;
        G.alc -= p;
        G.mj = { ...G.mj, [k]: n + 1 };
        save();
        [523, 784, 1047].forEach((f, i) => beep(f, 0.1, 'square', 0.06, f, i * 0.07));
        taller();
      };
      return b;
    }),
  );
  show('taller', 1);
}
$('tx').onclick = () => {
  audio();
  beep(300, 0.08);
  show('taller', 0);
  for (const e of document.querySelectorAll('.alc')) e.textContent = G.alc | 0;
  $('btns').firstChild && $('btns').firstChild.focus({ preventScroll: true });
};
const bTal = () => [`Taller · <span class="alc">${G.alc | 0}</span>`, taller, 'alt tal'];
function clearKeys() {
  key.l = key.r = key.a = 0;
  for (const b of ['kl', 'kr', 'ka']) $(b).classList.remove('on', 'hot');
}
function go(i) {
  clearKeys();
  motor(0);
  G.stage = i;
  show('make', 0);
  show('par', 0);
  show('intro', 0);
  show('mini', 0);
  show('keys', 0);
  show('bcar', 0);
  show('say', 0);
  show('hud', 0);
  guarda(i);
  if (i > 2) return turno();
  ck = { min: G.min, box: G.box, lost: G.lost, hits: G.hits, mon: G.mon, cafe: G.cafe, vid: G.vid, ganadas: G.ganadas, rojos: G.rojos };
  S = null;
  MP = { t: 0 };
  mode = 'card';
  const s = ST[i];
  Musica.toca(s.mu);
  Musica.pide(s.mu).then(() => Musica.pide(['carga', 'ciudad', 'campo'][i]));
  card(
    s.t,
    s.p,
    'Música: ' +
      (i === 2 ? 'Circuito ciudad, Camino de caballos y Cumbre al amanecer' : Musica.TEMAS[s.mu].n) +
      (i !== 1 ? '. Forma de las calles: © OpenStreetMap contributors' : ''),
    [],
    [],
    [
      [
        s.b,
        () => {
          S = s.mk();
          show('card', 0);
          mode = 'play';
          show('hud', 1);
          show('keys', i !== 1);
          show('bcar', i === 1);
          if (i === 1) cuenta(S);
          show('ka', !!s.ka);
          $('ka').textContent = s.ka || '';
        },
      ],
      ...(i !== 1 ? [bTal()] : []),
    ],
  );
}
function next() {
  go(G.stage + 1);
}
function fin() {
  mode = 'fin';
  guarda(0);
  ahorra(G.mon);
  Musica.toca('llegada');
  const late = Math.max(0, Math.round(G.min - 525)),
    s = sal(),
    fa = G.falta || 0,
    ex = G.extra || 0,
    df = s * Math.min(0.3, fa * 0.04),
    de = s * ex * 0.05,
    dl = s * Math.min(0.36, G.lost * 0.06),
    dt = s * Math.min(0.2, late * 0.005),
    bm = s * 0.002 * G.mon,
    es = estre(),
    be = s * es * 0.01,
    tot = s - dl - dt + bm - df + de + be,
    rec = !G.usd && tot > G.mejor && G.mejor > 0;
  if (!G.usd) G.mejor = Math.max(G.mejor, tot);
  save();
  const rows = [['Querías ganar', money(s)]];
  if (G.lost) rows.push([`Cajas perdidas: ${G.lost}`, '−' + money(dl)]);
  if (fa) rows.push([`Cajas que no subieron: ${fa}`, '−' + money(df)]);
  if (ex) rows.push([`Cajas extra: ${ex}`, '+' + money(de)]);
  if (late) rows.push([`Atraso: ${late} min`, '−' + money(dt)]);
  rows.push([`Monedas: ${G.mon}`, '+' + money(bm)]);
  if (es) rows.push([`Estrellas del turno: ${es}`, '+' + money(be)]);
  rows.push(['Te pagaron', money(tot), 'tot']);
  const tr = [
      ['Carga completa', !G.lost && !fa],
      ['Ni un rasguño', !G.hits],
      ['A la hora', !late],
      ['Visera rápida', !!G.sol],
      ['Sin multas', !G.rojos],
      ['Turno completo', hechos() === 5 && JUEGOS.every(([k]) => G.mini[k] > 0)],
    ],
    n = tr.filter(x => x[1]).length;
  card(
    n === 6 ? '¡Subida perfecta!' : nom() ? `¡${nom()} llegó al observatorio!` : '¡Llegaste al observatorio!',
    rec ? '¡Nuevo récord de sueldo!' : n === 6 ? 'Los seis trofeos. Mañana a las 6:15 de nuevo.' : 'Mañana a las 6:15 hay revancha.',
    nomC() ? 'Subiste con ' + nomC() : '',
    rows,
    tr,
    [
      [
        'Otra subida',
        () => {
          fresh();
          go(0);
        },
      ],
      bTal(),
      [
        'Cambiar personaje',
        () => {
          fresh();
          home();
        },
        'alt',
      ],
    ],
  );
}
/* sin vidas: se puede repetir la etapa con las vidas completas */
function muere(p, tt = 'Sin vidas') {
  mode = 'muerto';
  {
    const q = Math.max(0, G.mon - (ck ? ck.mon : 0));
    ahorra(q);
    if (q) p += ` Guardaste ${q} monedas para el taller.`;
  }
  Musica.ritmo(1);
  clearKeys();
  motor(0);
  show('keys', 0);
  show('bcar', 0);
  show('say', 0);
  $('ka').hidden = true;
  [440, 370, 311, 220].forEach((f, i) => beep(f, 0.22, 'square', 0.07, f * 0.94, i * 0.2));
  const i = G.stage;
  card(
    tt,
    p,
    '',
    [],
    [],
    [
      [
        'Repetir etapa',
        () => {
          Object.assign(G, ck, { vid: vidas() });
          go(i);
        },
      ],
      bTal(),
      ...(G.dif && !G.usd
        ? [
            [
              'Repetir más fácil',
              () => {
                G.dif--;
                save();
                Object.assign(G, ck, { vid: vidas() });
                go(i);
              },
              'alt',
            ],
          ]
        : []),
      [
        'Cambiar personaje o sueldo',
        () => {
          fresh();
          home();
        },
        'alt',
      ],
    ],
  );
}
const fresh = () =>
  Object.assign(G, {
    vid: vidas(),
    ganadas: 0,
    rojos: 0,
    oficina: 0,
    min: 375,
    box: 0,
    tot: 0,
    lost: 0,
    hits: 0,
    falta: 0,
    extra: 0,
    mon: 0,
    cafe: 0,
    mini: null,
    sol: false,
  });
function home() {
  mode = 'create';
  enP = vuelve ? PARTES.length - 1 : 0;
  vuelve = 1;
  G.stage = -1;
  for (const i of ['hud', 'keys', 'bcar', 'say', 'card', 'par', 'intro', 'mini']) show(i, 0);
  show('make', 1);
  Musica.toca('crear');
  Musica.pide('crear').then(() => Musica.pide('noche'));
  form();
}
$('emp').onclick = () => tocaIntro();
$('sigue').onclick = () => {
  audio();
  beep(520, 0.08);
  show('intro', 0);
  sigue();
};
$('prac').onclick = () => {
  audio();
  beep(520, 0.08);
  fresh();
  turno(2);
};
$('mx').onclick = () => {
  audio();
  beep(300, 0.08);
  lista();
};
$('listo').onclick = () => {
  audio();
  parte();
};
let eraT = false;
$('mute').onpointerdown = () => {
  eraT = trabado();
};
$('mute').onclick = () => {
  if (!(eraT && snd)) snd = !snd;
  eraT = false;
  audio();
  Musica.volumen(snd ? VOL : 0);
  if (!snd) motor(0);
  pintaSon();
  beep(520, 0.08);
};
/* en iPhone solo soltar el dedo permite sonar, y una llamada o cambiar de app detiene el audio: cada toque lo revive */
for (const t of ['touchend', 'pointerup', 'click', 'keydown'])
  addEventListener(
    t,
    () => {
      if (!ac || trabado() || (mudo && mudo.paused)) audio();
    },
    { capture: true, passive: true },
  );

/* ---------- controles ---------- */
function press(q, v) {
  if (q === 'a' && G.stage === 2) {
    if (v && S && mode === 'play' && !$('ka').hidden) {
      S.visor = S.visor ? 0 : 1;
      beep(260, 0.1);
    }
    return;
  }
  key[q] = v;
  $('k' + q).classList.toggle('on', !!v);
}
for (const q of ['l', 'r', 'a']) {
  const b = $('k' + q);
  b.onpointerdown = e => {
    e.preventDefault();
    audio();
    try {
      b.setPointerCapture(e.pointerId);
    } catch (_) {}
    press(q, 1);
  };
  b.onpointerup = b.onpointercancel = b.onlostpointercapture = () => press(q, 0);
  b.oncontextmenu = e => e.preventDefault();
}
const fing = {};
cv.onpointerdown = e => {
  if (mode === 'intro') return tocaIntro();
  audio();
  if (mode === 'mini') return tocaMini(e);
  if (mode !== 'play') return;
  if (G.stage === 1) {
    e.preventDefault();
    return toma(e);
  }
  const q = e.clientX < innerWidth / 2 ? 'l' : 'r';
  fing[e.pointerId] = q;
  press(q, 1);
};
for (const t of ['pointerup', 'pointercancel'])
  addEventListener(t, e => {
    const q = fing[e.pointerId];
    if (q) {
      delete fing[e.pointerId];
      press(q, 0);
    }
  });
const KM = { ArrowLeft: 'l', a: 'l', ArrowRight: 'r', d: 'r', ' ': 'a', ArrowUp: 'a', w: 'a', ArrowDown: 'a', s: 'a' };
addEventListener('keydown', e => {
  const q = KM[e.key];
  if (q && mode === 'play') {
    e.preventDefault();
    if (!e.repeat) {
      audio();
      press(q, 1);
    }
  }
});
addEventListener('keyup', e => {
  const q = KM[e.key];
  if (q && mode === 'play') press(q, 0);
});
addEventListener('blur', clearKeys);
document.addEventListener('visibilitychange', () => {
  clearKeys();
  if (document.hidden) {
    motor(0);
    ac && ac.suspend().catch(() => {});
    mudo && mudo.pause();
  } else if (ac) audio();
});
addEventListener('pageshow', () => ac && audio());
document.addEventListener('gesturestart', e => e.preventDefault());

/* ---------- ciclo ---------- */
let modoAlto = null,
  ahorro = 0;
const ritmos = [];
/* si el aparato no alcanza a dibujar la pista con soltura, se baja un poco la resolucion (dos pasos como maximo) */
function cuida(ms) {
  if (mode !== 'play' || G.stage === 1 || !S || S.cd > 0 || document.hidden) {
    ritmos.length = 0;
    return;
  }
  ritmos.push(ms);
  if (ritmos.length < 120) return;
  const m = ritmos.sort((a, b) => a - b)[60];
  ritmos.length = 0;
  if (m > 30 && ahorro < 2) {
    ahorro++;
    size();
  }
}
/* la carrera usa pixeles de la mitad del tamaño; el resto del juego mantiene los grandes */
function size() {
  const d = devicePixelRatio || 1,
    w = innerWidth,
    h = innerHeight,
    alto = mode === 'play' || mode === 'muerto' || mode === 'card' || mode === 'mini',
    g = Math.max(1, Math.round(Math.min(w / 190, h / 178) * d)),
    f = Math.max(1, Math.round(g / 2)) + ahorro;
  modoAlto = alto;
  const k0 = w + 'x' + h + 'x' + d + 'x' + ahorro;
  if (size.k !== k0) {
    for (const k in horno) delete horno[k];
    size.k = k0;
  }
  PX = alto ? f : g;
  Q = alto ? g / f : 1;
  QR = g / f;
  W = Math.ceil((w * d) / PX);
  H = Math.ceil((h * d) / PX);
  if (cv.width !== W || cv.height !== H) {
    cv.width = W;
    cv.height = H;
  }
  cv.style.width = (W * PX) / d + 'px';
  cv.style.height = (H * PX) / d + 'px';
  X.imageSmoothingEnabled = false;
  HP = 0.38 * H;
  KX = Math.min(0.42 * W, 0.36 * H);
  BB = KX / R;
  BASE = BB / Q;
  mapa = null;
  img = null;
  $('say').style.top = Math.max(72, h * 0.03) + (40 * g) / d + 6 + 'px';
}
const ajusta = () => {
  if ((mode === 'play' || mode === 'muerto' || mode === 'card' || mode === 'mini') !== modoAlto) size();
};
addEventListener('resize', size);
function tick(dt) {
  T += dt;
  trauma = Math.max(0, trauma - dt * 1.5);
  if (sayT > 0 && (sayT -= dt) <= 0) show('say', 0);
  if (MP) MP.t += dt;
  if (llN) lluvia((S && S.llu) || 0);
  if (mode === 'intro') upIntro(dt);
  if (mode === 'mini') upMini(dt);
  if (freeze > 0) {
    freeze -= dt;
    return;
  }
  if (mode === 'play') ST[G.stage].up(S, dt);
}
function draw() {
  ajusta();
  const q = calm ? 0 : trauma * trauma * 6 * Q;
  X.setTransform(1, 0, 0, 1, Math.round(Math.sin(T * 71) * q), Math.round(Math.sin(T * 57) * q));
  if (mode === 'intro') drIntro();
  else if (mode === 'create' || mode === 'equipo') drCreate();
  else if (mode === 'fin') drFin();
  else if (mode === 'mini') drMini();
  else if (mode === 'card') drMapa(MP);
  else {
    const t0 = performance.now();
    ST[G.stage].dr(S);
    if (mode === 'play' && G.stage !== 1) mide(performance.now() - t0);
    if (mode === 'muerto') {
      X.globalAlpha = 0.55;
      R_('#1a1030', 0, 0, W, H);
      X.globalAlpha = 1;
    }
  }
}
/* mientras se lee la tarjeta se hornean los dibujos de la etapa que viene */
const cola = [];
function adelanta() {
  if (mode !== 'card') return;
  if (!cola.length && !MP.q) {
    MP.q = 1;
    if (G.stage !== 1) for (const t in DEF) for (const b of G.stage === 2 ? [3, 1, 2, 0] : [3, 1]) cola.push([t, b]);
    if (G.stage !== 1) for (let q = -3; q < 4; q++) cola.push([null, q]);
  }
  const t0 = performance.now();
  while (cola.length && performance.now() - t0 < 7) {
    const j = cola.shift();
    j[0] ? spr(j[0], j[1], QR) : yoPieza({ up: G.stage === 2 }, j[1], 1, 0);
  }
}
let last = 0;
function loop(t) {
  const dt = Math.min(0.05, (t - last) / 1000 || 0);
  cuida(t - last);
  last = t;
  tick(dt);
  draw();
  adelanta();
  requestAnimationFrame(loop);
}
function boot(d) {
  d = d || {};
  if (d.G) Object.assign(G, d.G);
  size();
  if (G.stage >= 0) {
    form();
    go(G.stage);
  } else intro();
  requestAnimationFrame(loop);
  if (document.fonts)
    Promise.all([document.fonts.load('8px "Press Start 2P"'), document.fonts.load('700 20px "Pixelify Sans"')])
      .then(() => {
        for (const k in horno) delete horno[k];
        mapa = null;
      })
      .catch(() => {});
}
iniciaCreador();
if ('serviceWorker' in navigator && /github\.io$|^localhost$|^127\./.test(location.hostname))
  addEventListener('load', () => navigator.serviceWorker.register('sw.js' + VER).catch(() => {}));
const hot = window.claude && window.claude.hot;
if (hot && hot.snapshot) hot.snapshot(() => ({ G: { ...G, ...(G.stage >= 0 && G.stage < 3 ? ck : {}) } }));
if (hot && hot.ready) hot.ready(boot);
else boot(hot && hot.data);
