/* Arte: todo se dibuja con formas y luego se hornea a pixeles con contorno (hornear). */
'use strict';
let T = 0;
const TAU = Math.PI * 2,
  rnd = (a = 1, b = 0) => b + Math.random() * (a - b),
  clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
  lerp = (a, b, t) => a + (b - a) * t,
  ease = (a, b, v) => {
    v = clamp((v - a) / (b - a));
    return v * v * (3 - 2 * v);
  };
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const hx = {},
  rgb = h => hx[h] || (hx[h] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)));
const mixA = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t),
  css = a => `rgb(${a.map(v => v | 0)})`,
  mix = (a, b, t) => css(mixA(rgb(a), rgb(b), t));
const dark = (h, t) => mix(h, '#160f33', t),
  lite = (h, t) => mix(h, '#ffffff', t);

const HAIR = ['Corto', 'Largo', 'Crespo', 'Tomate', 'Pelado', 'Mohicano', 'Rapado', 'Con entradas'],
  BODY = ['Delgado', 'Medio', 'Sobrepeso', 'XL', 'XXL', 'XXXL'],
  ANCHO = [14, 18, 27, 33, 40, 47],
  HC = ['#2b1d1a', '#7a4322', '#e0a84e', '#c8452f', '#b9bccb', '#3fa7d6', '#a8703f', '#8b5cf6'],
  SK = ['#ffd9bd', '#eab58c', '#c98757', '#8a5636', '#5a3626', '#f8c8a4', '#d9a071', '#a86c44'],
  CO = ['#ff7259', '#ffc93d', '#2fa8a0', '#4d7dff', '#e8579a', '#e9e4f2', '#6a6f95', '#7cc04a'],
  BARBA = ['Bigote', 'Barba', 'Sin barba', 'Chiva', 'Barba larga', 'Patillas', 'Bigote manubrio', 'Barba de tres días'],
  OJOS = ['Café', 'Verdes', 'Celestes', 'Con sueño', 'Con ojeras', 'Cejas gruesas', 'Enojado', 'Sorprendido'],
  ROPA = ['Parka', 'Reflectante', 'Polerón', 'Camisa a cuadros', 'Overol', 'Poncho', 'Chaqueta de cuero', 'Terno y corbata'],
  EXTRA = ['Nada', 'Gorro de lana', 'Jockey', 'Lentes', 'Lentes de sol', 'Audífonos', 'Casco', 'Linterna frontal'];
/* compañeros de turno: se distinguen por su aspecto y no traen nombre */
const EQUIPO = [
  { t: 'Crespo rubio', who: 2, hair: 2, hc: 2, body: 0, skin: 0, coat: 3, ojo: 2, rop: 2, ext: 5 },
  { t: 'Colorín con tomate', who: 1, hair: 3, hc: 3, body: 2, skin: 1, coat: 1, ojo: 1, rop: 3, ext: 0 },
  { t: 'Pelado con bigote', who: 6, hair: 4, hc: 0, body: 4, skin: 3, coat: 5, ojo: 5, rop: 4, ext: 0 },
  { t: 'Canoso con lentes', who: 4, hair: 7, hc: 4, body: 1, skin: 2, coat: 4, ojo: 0, rop: 0, ext: 3 },
];
const TAPA = { 1: 1, 2: 1, 6: 1 },
  pelo = L => (TAPA[L.ext] && (L.hair === 3 || L.hair === 5) ? (L.hair === 3 ? 0 : 6) : L.hair);
/* ---------- dibujo base ---------- */
const P = (c, f, pts, close = 1) => {
  c.beginPath();
  pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
  close && c.closePath();
  c.fillStyle = f;
  c.fill();
};
const E = (c, f, x, y, a, b = a, r = 0) => {
  c.beginPath();
  c.ellipse(x, y, a, b, r, 0, TAU);
  c.fillStyle = f;
  c.fill();
};
const RR = (c, f, x, y, w, h, r = 0) => {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fillStyle = f;
  c.fill();
};
const LN = (c, s, w, pts) => {
  c.beginPath();
  pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
  c.strokeStyle = s;
  c.lineWidth = w;
  c.lineCap = c.lineJoin = 'round';
  c.stroke();
};
const GR = (c, x0, y0, x1, y1, ...st) => {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  st.forEach((s, i) => g.addColorStop(i / (st.length - 1), s));
  return g;
};
const RG = (c, x, y, r, a, b) => {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, a);
  g.addColorStop(1, b);
  return g;
};

const lamp = (c, x, y, r, a = '') => {
  E(c, a.includes('50,70') ? '#ff5a6a' : a.includes('160,40') ? '#ffb84a' : '#fff3c0', x, y, r * 0.42);
};
const carBack = (col, front) => ({
  w: 560,
  h: 430,
  d(c) {
    RR(c, '#1c1830', 22, 150, 40, 46, 8);
    RR(c, '#1c1830', 178, 150, 40, 46, 8);
    RR(c, col, 14, 84, 212, 92, 20);
    P(c, col, [
      [48, 92],
      [66, 28],
      [174, 28],
      [192, 92],
    ]);
    RR(c, dark(col, 0.35), 14, 132, 212, 40, 14);
    P(c, '#33406b', [
      [62, 84],
      [76, 38],
      [164, 38],
      [178, 84],
    ]);
    P(c, '#5d73a8', [
      [62, 84],
      [76, 38],
      [104, 38],
      [82, 84],
    ]);
    RR(c, '#fff', 98, 136, 44, 16, 3);
    if (!front) {
      RR(c, '#b3203a', 22, 98, 36, 18, 5);
      RR(c, '#b3203a', 182, 98, 36, 18, 5);
    } else {
      RR(c, '#ffeec0', 24, 100, 34, 22, 9);
      RR(c, '#ffeec0', 182, 100, 34, 22, 9);
      RR(c, '#1c1830', 80, 102, 80, 18, 6);
    }
  },
  l(c, n) {
    if (n < 0.15) return;
    const a = front ? 'rgba(255,240,190,.95)' : 'rgba(255,50,70,.9)';
    lamp(c, 40, 110, front ? 38 : 26, a);
    lamp(c, 200, 110, front ? 38 : 26, a);
  },
});
const bld = (col, ww, hh, sd) => ({
  w: ww,
  h: hh,
  d(c, w, h) {
    RR(c, col, 0, 8, w, h);
    RR(c, dark(col, 0.3), 0, 8, w * 0.24, h);
    RR(c, lite(col, 0.12), -4, 0, w + 8, 12, 2);
    for (let y = 30, r = 0; y < h - 50; y += 30, r++) for (let x = 14, q = 0; x < w - 20; x += 30, q++) RR(c, dark(col, 0.45), x, y, 16, 18, 2);
    RR(c, '#ff7259', w * 0.3, h - 34, w * 0.55, 9);
    RR(c, '#3b3160', w * 0.3, h - 25, w * 0.55, 25);
  },
  l(c, n, w, h) {
    if (n < 0.3) return;
    for (let y = 30, r = 0; y < h - 50; y += 30, r++)
      for (let x = 14, q = 0; x < w - 20; x += 30, q++)
        if ((r * 7 + q * 5 + sd * 3 + r * q) % 5 < 2) RR(c, (r + q) % 3 ? '#ffd98a' : '#a9d8ee', x, y, 16, 18, 2);
    RR(c, '#ffe3a0', w * 0.34, h - 23, w * 0.47, 20);
  },
});
const sign = tx => ({
  w: 1250,
  h: 950,
  k: 0.26,
  d(c, w, h) {
    RR(c, '#8a8f9f', 50, h * 0.45, 10, h);
    RR(c, '#8a8f9f', w - 60, h * 0.45, 10, h);
    RR(c, '#fff', 4, 4, w - 8, h * 0.5, 12);
    RR(c, '#13704f', 10, 10, w - 20, h * 0.5 - 12, 8);
    c.fillStyle = '#fff';
    c.textAlign = 'center';
    c.font = '700 42px "Pixelify Sans",Arial';
    tx.split('|').forEach((s, i, a) => c.fillText(s, w / 2, h * 0.27 + 15 + (i - (a.length - 1) / 2) * 48, w - 36));
  },
});
/* animales: dos cuadros de carrera, mirando a la izquierda; la version con d mira a la derecha */
const espejo = o => ({
  ...o,
  d(c, w, h) {
    c.save();
    c.translate(w, 0);
    c.scale(-1, 1);
    o.d(c, w, h);
    c.restore();
  },
});
const ventana = (c, x, y, q) => {
  RR(c, '#2c2454', x, y, 34, 30, 2);
  LN(c, '#6e6a8a', 2, [
    [x + 11, y],
    [x + 11, y + 30],
  ]);
  LN(c, '#6e6a8a', 2, [
    [x + 23, y],
    [x + 23, y + 30],
  ]);
};
const bloque = (col, n) => ({
  w: 1500,
  h: n * 620,
  k: 0.17,
  d(c, w, h) {
    RR(c, col, 0, 6, w, h);
    RR(c, dark(col, 0.28), 0, 6, 44, h);
    RR(c, dark(col, 0.4), -4, 0, w + 8, 10, 2);
    for (let y = 26, r = 0; y < h - 60; y += 52, r++) for (let x = 60; x < w - 40; x += 56) ventana(c, x, y);
    RR(c, '#2c2454', w * 0.44, h - 56, 40, 56, 3);
    LN(c, '#6e6a8a', 3, [
      [70, 6],
      [70, -8],
    ]);
    c.fillStyle = '#ff7ac0';
    c.font = '700 34px "Pixelify Sans",Arial';
    c.fillText(n > 2 ? 'BRAVO' : 'ÑAM', 52, h - 14);
  },
  l(c, n2, w, h) {
    if (n2 < 0.3) return;
    for (let y = 26, r = 0; y < h - 60; y += 52, r++)
      for (let x = 60, q = 0; x < w - 40; x += 56, q++)
        if ((r * 5 + q * 3 + n) % 4 === 0) {
          RR(c, '#ffd98a', x, y, 34, 30, 2);
          LN(c, '#6e6a8a', 2, [
            [x + 11, y],
            [x + 11, y + 30],
          ]);
          LN(c, '#6e6a8a', 2, [
            [x + 23, y],
            [x + 23, y + 30],
          ]);
        }
  },
});
const pared = (col, tx, g) => ({
  w: 1500,
  h: 460,
  k: 0.18,
  d(c, w, h) {
    RR(c, col, 0, 10, w, h);
    for (let y = 22; y < h; y += 13) for (let x = (y % 2) * 12; x < w; x += 26) RR(c, dark(col, 0.14), x, y, 24, 2);
    RR(c, dark(col, 0.35), 0, 4, w, 9);
    for (let x = 8; x < w; x += 20)
      LN(c, '#8a8f9f', 2, [
        [x, 5],
        [x + 4, -7],
      ]);
    c.font = '700 44px "Pixelify Sans",Arial';
    c.textAlign = 'center';
    c.fillStyle = '#1a1030';
    c.fillText(tx, w / 2 + 3, h * 0.68 + 3);
    c.fillStyle = g;
    c.fillText(tx, w / 2, h * 0.68);
  },
});
const chev = d => ({
  w: 420,
  h: 420,
  k: 0.3,
  d(c, w, h) {
    RR(c, '#8a8f9f', w / 2 - 5, h * 0.5, 10, h);
    RR(c, '#1a1030', 4, 4, w - 8, h * 0.62, 8);
    RR(c, '#ffc93d', 8, 8, w - 16, h * 0.62 - 8, 6);
    const x = w / 2 - d * 20;
    for (const o of [0, 26])
      LN(c, '#1a1030', 11, [
        [x + d * (o - 6), 20],
        [x + d * (o + 14), h * 0.32],
        [x + d * (o - 6), h * 0.62 - 12],
      ]);
  },
  l(c, n, w, h) {},
});
const aviso = (tx, col = '#ffc93d', f = '#1a1030') => ({
  w: 560,
  h: 620,
  k: 0.3,
  d(c, w, h) {
    RR(c, '#8a8f9f', w / 2 - 5, h * 0.4, 10, h);
    RR(c, '#1a1030', 2, 2, w - 4, h * 0.5, 8);
    RR(c, col, 7, 7, w - 14, h * 0.5 - 10, 6);
    c.fillStyle = f;
    c.textAlign = 'center';
    c.font = '700 30px "Pixelify Sans",Arial';
    tx.split('|').forEach((s, i) => c.fillText(s, w / 2, 40 + i * 30, w - 22));
  },
});
const semaf = r => ({
  w: 240,
  h: 1250,
  k: 0.3,
  d(c, w, h) {
    RR(c, '#4a4365', w / 2 - 6, 90, 12, h);
    RR(c, '#1a1030', 10, 0, w - 20, 112, 12);
    RR(c, '#2b2444', 15, 5, w - 30, 102, 9);
    E(c, r ? '#ff3a4a' : '#5a2436', w / 2, 28, 15);
    E(c, '#5a4a26', w / 2, 56, 11);
    E(c, r ? '#1f4a3a' : '#3aff8a', w / 2, 84, 15);
  },
  l(c, n, w, h) {
    E(c, r ? '#ff5a66' : '#6affaa', w / 2, r ? 28 : 84, 15);
    E(c, '#fff', w / 2 - 4, (r ? 28 : 84) - 4, 4);
  },
});
const CALLE = {
  bl1: bloque('#a8708a', 2),
  bl2: bloque('#6f86a8', 3),
  muro1: pared('#b08878', 'PUROS COMPLETOS', '#8fe08a'),
  muro2: pared('#8f84a8', 'ojo aquí', '#ffc93d'),
  chevD: chev(1),
  chevI: chev(-1),
  sLomo: aviso('LOMO|DE TORO'),
  sAt: aviso('ATAJO|CON ROCAS', '#8fe08a'),
  sCompl: aviso('COMPLETOS|a 100 m', '#e0463f', '#fff6ee'),
  semR: semaf(1),
  semV: semaf(0),
  bache: {
    w: 640,
    h: 170,
    k: 0.4,
    pl: 1,
    d(c, w, h) {
      E(c, '#c3bcd8', w / 2, h / 2, w * 0.49, h * 0.48);
      E(c, '#2a2440', w / 2, h / 2 + 2, w * 0.42, h * 0.36);
      E(c, '#120c28', w / 2 + 6, h / 2 + 5, w * 0.32, h * 0.24);
      E(c, '#4f6fa8', w / 2 - 22, h / 2 + 6, w * 0.12, h * 0.08);
    },
  },
  flecha: {
    w: 720,
    h: 260,
    k: 0.36,
    pl: 1,
    d(c, w, h) {
      for (const o of [0, 34]) {
        P(c, '#4ac8ff', [
          [w * 0.5, o + 2],
          [w * 0.94, o + 40],
          [w * 0.94, o + 58],
          [w * 0.5, o + 22],
          [w * 0.06, o + 58],
          [w * 0.06, o + 40],
        ]);
        P(c, '#d8f6ff', [
          [w * 0.5, o + 2],
          [w * 0.94, o + 40],
          [w * 0.94, o + 45],
          [w * 0.5, o + 8],
          [w * 0.06, o + 45],
          [w * 0.06, o + 40],
        ]);
      }
    },
    l(c, n, w, h) {
      this.d(c, w, h);
    },
  },
  completo: {
    w: 420,
    h: 300,
    k: 0.5,
    d(c, w, h) {
      RR(c, '#b8791e', 10, h * 0.36, w - 20, h * 0.52, 28);
      RR(c, '#e8ae5a', 10, h * 0.3, w - 20, h * 0.46, 28);
      RR(c, '#c23b30', 2, h * 0.26, w - 4, h * 0.26, 18);
      RR(c, '#7cc04a', 22, h * 0.16, w - 44, h * 0.22, 12);
      for (let x = 26; x < w - 26; x += 22) E(c, '#fff6ee', x + 6, h * (x % 4 ? 0.14 : 0.2), 13, 8);
      for (let x = 36; x < w - 30; x += 30) RR(c, '#e0463f', x, h * 0.05, 12, 10, 3);
    },
    l(c, n, w, h) {
      this.d(c, w, h);
    },
  },
  completos: {
    w: 1500,
    h: 1150,
    k: 0.2,
    d(c, w, h) {
      RR(c, '#fff1df', 22, h * 0.34, w - 44, h * 0.66, 6);
      RR(c, '#d9c4b4', 22, h * 0.34, 36, h * 0.66);
      RR(c, '#3a2f63', 54, h * 0.42, w - 108, h * 0.28, 4);
      for (let x = 10, i = 0; x < w - 10; x += (w - 20) / 10, i++)
        P(c, i % 2 ? '#fff6ee' : '#e0463f', [
          [x, h * 0.3],
          [x + (w - 20) / 10, h * 0.3],
          [x + (w - 20) / 10, h * 0.44],
          [x + (w - 20) / 20, h * 0.48],
          [x, h * 0.44],
        ]);
      RR(c, '#1a1030', 18, 8, w - 36, 56, 8);
      RR(c, '#e0463f', 22, 12, w - 44, 48, 6);
      c.fillStyle = '#fff6ee';
      c.textAlign = 'center';
      c.font = '700 42px "Pixelify Sans",Arial';
      c.fillText('COMPLETOS', w / 2, 51);
      RR(c, '#c23b30', 40, h * 0.7, w - 80, 14, 3);
      E(c, '#e8b98c', w * 0.5, h * 0.56, 16, 18);
      RR(c, '#fff', w * 0.5 - 18, h * 0.42, 36, 16, 6);
      RR(c, '#fff', w * 0.5 - 22, h * 0.63, 44, 14, 4);
      RR(c, '#ffc93d', w * 0.7, h * 0.62, 9, 18, 3);
      RR(c, '#e0463f', w * 0.75, h * 0.62, 9, 18, 3);
    },
    l(c, n, w, h) {
      if (n < 0.2) return;
      c.save();
      c.globalAlpha = 0.9;
      c.fillStyle = '#fff';
      c.textAlign = 'center';
      c.font = '700 42px "Pixelify Sans",Arial';
      c.fillText('COMPLETOS', w / 2, 51);
      c.restore();
      for (let x = 60; x < w - 40; x += 36) E(c, '#ffe98a', x, h * 0.45, 5);
    },
  },
  tambor: {
    w: 260,
    h: 380,
    k: 0.4,
    d(c, w, h) {
      RR(c, '#8d4d45', 18, h * 0.36, w - 36, h * 0.64, 6);
      RR(c, '#5b323a', 18, h * 0.52, w - 36, 5);
      RR(c, '#5b323a', 18, h * 0.78, w - 36, 5);
      P(c, '#ff7259', [
        [20, h * 0.38],
        [w * 0.3, h * 0.1],
        [w * 0.46, h * 0.24],
        [w * 0.62, h * 0.02],
        [w - 20, h * 0.38],
      ]);
      P(c, '#ffc93d', [
        [34, h * 0.38],
        [w * 0.42, h * 0.2],
        [w * 0.6, h * 0.14],
        [w - 34, h * 0.38],
      ]);
    },
    l(c, n, w, h) {
      P(c, '#ff7259', [
        [20, h * 0.38],
        [w * 0.3, h * 0.1],
        [w * 0.46, h * 0.24],
        [w * 0.62, h * 0.02],
        [w - 20, h * 0.38],
      ]);
      P(c, '#ffc93d', [
        [34, h * 0.38],
        [w * 0.42, h * 0.2],
        [w * 0.6, h * 0.14],
        [w - 34, h * 0.38],
      ]);
    },
  },
  palmera: {
    w: 1000,
    h: 1700,
    k: 0.2,
    d(c, w, h) {
      LN(c, '#8a5f48', 15, [
        [w / 2, h],
        [w / 2 + 8, h * 0.5],
        [w / 2, h * 0.2],
      ]);
      for (let y = h * 0.24; y < h; y += 16)
        LN(c, '#6b4638', 3, [
          [w / 2 - 6, y],
          [w / 2 + 12, y + 4],
        ]);
      for (const [a, b] of [
        [-96, 30],
        [-84, -10],
        [-46, -46],
        [46, -48],
        [86, -10],
        [96, 32],
        [-60, 56],
        [62, 58],
      ])
        for (const q of [0, 1]) {
          c.beginPath();
          c.moveTo(w / 2, h * 0.2);
          c.quadraticCurveTo(w / 2 + a * 0.6, h * 0.2 + b - 26 + q * 8, w / 2 + a, h * 0.2 + b + q * 7);
          c.strokeStyle = q ? '#2c6e4c' : '#4c9c5a';
          c.lineWidth = q ? 11 : 7;
          c.lineCap = 'round';
          c.stroke();
        }
    },
  },
  penasco: {
    w: 1100,
    h: 900,
    k: 0.2,
    d(c, w, h) {
      P(c, '#7d6f86', [
        [0, h],
        [14, h * 0.6],
        [52, h * 0.3],
        [92, 6],
        [142, h * 0.24],
        [188, h * 0.5],
        [w, h],
      ]);
      P(c, '#b0a0ae', [
        [92, 6],
        [142, h * 0.24],
        [188, h * 0.5],
        [w, h],
        [128, h],
        [112, h * 0.46],
      ]);
      P(c, '#5d5068', [
        [0, h],
        [14, h * 0.6],
        [52, h * 0.3],
        [62, h * 0.62],
        [50, h],
      ]);
      RR(c, '#d8f2ff', -4, h - 7, w + 8, 5, 2);
    },
  },
  bote: {
    w: 1000,
    h: 520,
    k: 0.22,
    d(c, w, h) {
      LN(c, '#8a5f48', 4, [
        [w * 0.46, h * 0.7],
        [w * 0.46, 4],
      ]);
      P(c, '#fff6ee', [
        [w * 0.49, 8],
        [w * 0.86, h * 0.62],
        [w * 0.49, h * 0.62],
      ]);
      P(c, '#ff7259', [
        [w * 0.43, 18],
        [w * 0.43, h * 0.62],
        [w * 0.2, h * 0.62],
      ]);
      P(c, '#a8655a', [
        [w * 0.06, h * 0.68],
        [w * 0.94, h * 0.68],
        [w * 0.8, h],
        [w * 0.2, h],
      ]);
      RR(c, '#d8f2ff', 0, h - 5, w, 5, 2);
    },
  },
  estaca: {
    w: 120,
    h: 420,
    k: 0.3,
    d(c, w, h) {
      RR(c, '#fff6ee', w / 2 - 6, 4, 12, h, 3);
      RR(c, '#e0463f', w / 2 - 6, 18, 12, 18);
      RR(c, '#e0463f', w / 2 - 6, 56, 12, 18);
    },
  },
  fardo: {
    w: 560,
    h: 380,
    k: 0.3,
    d(c, w, h) {
      E(c, '#d9a94a', w / 2, h / 2 + 4, w * 0.46, h * 0.48);
      E(c, '#f0cc72', w / 2 - 6, h / 2, w * 0.36, h * 0.38);
      E(c, '#d9a94a', w / 2 - 6, h / 2, w * 0.22, h * 0.24);
      E(c, '#f0cc72', w / 2 - 6, h / 2, w * 0.1, h * 0.12);
    },
  },
  torre: {
    w: 1500,
    h: 2300,
    k: 0.13,
    d(c, w, h) {
      RR(c, '#c3b9d8', w * 0.4, h * 0.2, w * 0.2, h * 0.8);
      RR(c, '#a79cc4', w * 0.4, h * 0.2, w * 0.07, h * 0.8);
      P(c, '#e9e4f2', [
        [w * 0.2, h * 0.04],
        [w * 0.8, h * 0.04],
        [w * 0.68, h * 0.24],
        [w * 0.32, h * 0.24],
      ]);
      P(c, '#33406b', [
        [w * 0.24, h * 0.07],
        [w * 0.76, h * 0.07],
        [w * 0.68, h * 0.19],
        [w * 0.32, h * 0.19],
      ]);
      LN(c, '#8a8f9f', 4, [
        [w / 2, h * 0.04],
        [w / 2, -6],
      ]);
      RR(c, '#e9e4f2', 0, h * 0.8, w, h * 0.2);
    },
    l(c, n, w, h) {
      if (n < 0.2) return;
      P(c, '#a9e0ff', [
        [w * 0.24, h * 0.07],
        [w * 0.76, h * 0.07],
        [w * 0.68, h * 0.19],
        [w * 0.32, h * 0.19],
      ]);
      E(c, '#ff3a4a', w / 2, 0, 6);
      for (let x = 10; x < w - 20; x += 30) RR(c, '#ffd98a', x, h * 0.85, 18, 14);
    },
  },
};
const DEF = {
  auto1: carBack('#4d7dff', 0),
  auto2: carBack('#e9e4f2', 0),
  of1: carBack('#e8579a', 1),
  of2: carBack('#ffc93d', 1),
  micro: {
    w: 720,
    h: 820,
    d(c, w, h) {
      RR(c, '#1c1830', 24, h - 40, 50, 40, 8);
      RR(c, '#1c1830', w - 74, h - 40, 50, 40, 8);
      RR(c, '#e9e4f2', 6, 6, w - 12, h - 26, 18);
      RR(c, '#ff7259', 6, h * 0.55, w - 12, h * 0.25);
      RR(c, '#33406b', 28, 44, w - 56, h * 0.34, 10);
      RR(c, '#1c1830', 60, 14, w - 120, 22, 4);
      c.fillStyle = '#ffc93d';
      c.font = '700 19px "Pixelify Sans",Arial';
      c.textAlign = 'center';
      c.fillText('CENTRO', w / 2, 32);
      RR(c, '#b3203a', 20, h * 0.68, 32, 16, 4);
      RR(c, '#b3203a', w - 52, h * 0.68, 32, 16, 4);
    },
    l(c, n, w, h) {
      if (n > 0.15) {
        lamp(c, 36, h * 0.7, 28, 'rgba(255,50,70,.9)');
        lamp(c, w - 36, h * 0.7, 28, 'rgba(255,50,70,.9)');
      }
    },
  },
  tractor: {
    w: 640,
    h: 640,
    d(c, w, h) {
      RR(c, '#1c1830', 6, h * 0.42, 58, h * 0.58, 16);
      RR(c, '#1c1830', w - 64, h * 0.42, 58, h * 0.58, 16);
      RR(c, '#c23b30', 56, h * 0.42, w - 112, h * 0.36, 10);
      RR(c, '#33406b', 62, 18, w - 124, h * 0.4, 8);
      RR(c, '#ffc93d', 50, 6, w - 100, 18, 8);
      P(c, '#ffc93d', [
        [w / 2, h * 0.48],
        [w / 2 + 26, h * 0.68],
        [w / 2 - 26, h * 0.68],
      ]);
    },
    l(c, n, w, h) {
      if (n > 0.15) lamp(c, w / 2, 10, 30, 'rgba(255,160,40,.9)');
    },
  },
  roca: {
    w: 430,
    h: 300,
    d(c, w, h) {
      P(c, '#8b6d74', [
        [4, h],
        [24, h * 0.35],
        [80, 8],
        [136, h * 0.2],
        [w - 4, h],
      ]);
      P(c, '#b8959a', [
        [80, 8],
        [136, h * 0.2],
        [w - 4, h],
        [104, h],
        [96, h * 0.4],
      ]);
      P(c, '#6a5060', [
        [4, h],
        [24, h * 0.35],
        [56, h * 0.6],
        [50, h],
      ]);
    },
  },
  farol: {
    w: 420,
    h: 1500,
    k: 0.3,
    d(c, w, h) {
      RR(c, '#6e6a8a', w * 0.12, 24, 9, h);
      RR(c, '#6e6a8a', w * 0.12, 20, 62, 8, 4);
      RR(c, '#e9e4f2', w * 0.12 + 40, 22, 36, 10, 5);
    },
    l(c, n, w) {
      if (n > 0.2) lamp(c, w * 0.12 + 58, 34, 46);
    },
  },
  farolD: {
    w: 420,
    h: 1500,
    k: 0.3,
    d(c, w, h) {
      RR(c, '#6e6a8a', w * 0.88 - 9, 24, 9, h);
      RR(c, '#6e6a8a', w * 0.88 - 62, 20, 62, 8, 4);
      RR(c, '#e9e4f2', w * 0.88 - 76, 22, 36, 10, 5);
    },
    l(c, n, w) {
      if (n > 0.2) lamp(c, w * 0.88 - 58, 34, 46);
    },
  },
  ed1: bld('#7d6bb0', 1500, 2700, 1),
  ed2: bld('#c46a78', 1300, 1700, 2),
  ed3: bld('#4f7fa8', 1500, 3300, 3),
  ed4: bld('#d99a62', 1700, 1300, 4),
  alamo: {
    w: 520,
    h: 1500,
    k: 0.24,
    d(c, w, h) {
      RR(c, '#6b4a3f', w / 2 - 6, h * 0.75, 12, h * 0.25);
      E(c, '#3f8f5a', w / 2, h * 0.42, w * 0.36, h * 0.41);
      E(c, '#2c6e4c', w / 2 - 14, h * 0.46, w * 0.2, h * 0.36);
      E(c, '#6bb86a', w / 2 + 16, h * 0.32, w * 0.1, h * 0.2);
    },
  },
  arbol: {
    w: 1000,
    h: 1000,
    k: 0.22,
    d(c, w, h) {
      RR(c, '#6b4a3f', w / 2 - 10, h * 0.6, 20, h * 0.4);
      E(c, '#2c6e4c', w * 0.4, h * 0.42, w * 0.33, h * 0.33);
      E(c, '#4c9c5a', w * 0.58, h * 0.36, w * 0.33, h * 0.32);
      E(c, '#7cc46c', w * 0.66, h * 0.25, w * 0.16, h * 0.12);
    },
  },
  casa: {
    w: 1500,
    h: 900,
    k: 0.2,
    d(c, w, h) {
      RR(c, '#f2dcc0', 20, h * 0.45, w - 40, h * 0.55);
      RR(c, '#cfae9a', 20, h * 0.45, 70, h * 0.55);
      P(c, '#c24a3a', [
        [0, h * 0.48],
        [56, 12],
        [w - 56, 12],
        [w, h * 0.48],
      ]);
      RR(c, '#7a4322', w * 0.45, h * 0.62, 40, h * 0.38);
      RR(c, '#5d73a8', w * 0.7, h * 0.6, 44, 34);
      RR(c, '#5d73a8', w * 0.18, h * 0.6, 44, 34);
    },
    l(c, n, w, h) {
      if (n > 0.3) RR(c, '#ffd98a', w * 0.7, h * 0.6, 44, 34);
    },
  },
  cerca: {
    w: 900,
    h: 260,
    k: 0.2,
    d(c, w, h) {
      for (let x = 6; x < w; x += 42) RR(c, '#a8785a', x, 2, 9, h);
      RR(c, '#c79873', 0, 12, w, 7);
      RR(c, '#c79873', 0, 30, w, 7);
    },
  },
  cactus: {
    w: 420,
    h: 760,
    k: 0.28,
    d(c, w, h) {
      LN(c, '#3f8f5a', 24, [
        [w / 2, h],
        [w / 2, 20],
      ]);
      LN(c, '#3f8f5a', 16, [
        [w / 2, h * 0.62],
        [w * 0.18, h * 0.55],
        [w * 0.18, h * 0.3],
      ]);
      LN(c, '#3f8f5a', 16, [
        [w / 2, h * 0.5],
        [w * 0.83, h * 0.44],
        [w * 0.83, h * 0.2],
      ]);
      LN(c, '#8fd07c', 4, [
        [w / 2 + 5, h],
        [w / 2 + 5, 22],
      ]);
      E(c, '#ff7259', w / 2, 12, 9, 6);
    },
  },
  cerro: {
    w: 2300,
    h: 1500,
    k: 0.15,
    d(c, w, h) {
      P(c, '#a87a78', [
        [0, h],
        [w * 0.1, h * 0.45],
        [w * 0.3, h * 0.22],
        [w * 0.46, 6],
        [w * 0.66, h * 0.25],
        [w * 0.84, h * 0.5],
        [w, h],
      ]);
      P(c, '#7a566a', [
        [0, h],
        [w * 0.1, h * 0.45],
        [w * 0.3, h * 0.22],
        [w * 0.46, 6],
        [w * 0.4, h * 0.4],
        [w * 0.48, h * 0.7],
        [w * 0.42, h],
      ]);
      P(c, '#fff4ee', [
        [w * 0.36, h * 0.15],
        [w * 0.46, 6],
        [w * 0.58, h * 0.16],
        [w * 0.5, h * 0.2],
        [w * 0.45, h * 0.14],
        [w * 0.4, h * 0.21],
      ]);
    },
  },
  baranda: {
    w: 700,
    h: 220,
    k: 0.25,
    d(c, w, h) {
      for (const x of [14, w / 2 - 5, w - 26]) RR(c, '#6e6a8a', x, 16, 10, h);
      RR(c, '#e9e4f2', 0, 8, w, 18, 4);
      RR(c, '#a9a3c4', 0, 18, w, 5);
    },
  },
  s0: sign('Av. Curva Loca|1 km'),
  s1: sign('Observatorio|subida'),
  s2: sign('Valle Lechuga|animales sueltos'),
  s3: sign('Cuesta del Zorro|curvas cerradas'),
  s4: sign('Observatorio|ya queda poco'),
  s10: sign('Embalse|El Charco'),
  s11: sign('Camino de tierra|cabras'),
  s5: sign('Av. Curva Loca|curvas cerradas'),
  s6: sign('Ruta del Cóndor|centro'),
  s7: sign('Av. Paltas|oficina'),
  s8: sign('Barrio Bravo|suban las ventanas'),
  s9: sign('Aeropuerto|a la derecha'),
  ...CALLE,
  moneda: {
    w: 230,
    h: 260,
    d(c, w, h) {
      E(c, '#ffc93d', w / 2, h / 2, w * 0.42, h * 0.46);
      E(c, '#ffe98a', w * 0.42, h * 0.42, w * 0.24, h * 0.3);
      RR(c, '#b8791e', w * 0.44, h * 0.24, w * 0.13, h * 0.52);
    },
    l(c, n, w, h) {
      E(c, '#ffc93d', w / 2, h / 2, w * 0.42, h * 0.46);
      E(c, '#ffe98a', w * 0.42, h * 0.42, w * 0.24, h * 0.3);
      RR(c, '#b8791e', w * 0.44, h * 0.24, w * 0.13, h * 0.52);
    },
  },
  cafe: {
    w: 330,
    h: 380,
    d(c, w, h) {
      P(c, '#fff6ee', [
        [w * 0.14, h * 0.3],
        [w * 0.86, h * 0.3],
        [w * 0.74, h],
        [w * 0.26, h],
      ]);
      P(c, '#ff7259', [
        [w * 0.18, h * 0.5],
        [w * 0.82, h * 0.5],
        [w * 0.77, h * 0.8],
        [w * 0.23, h * 0.8],
      ]);
      RR(c, '#6b3b2a', w * 0.08, h * 0.18, w * 0.84, h * 0.16, 4);
    },
    l(c, n, w, h) {
      this.d(c, w, h);
    },
  },
  obs: {
    w: 3400,
    h: 2100,
    k: 0.12,
    d(c, w, h) {
      c.save();
      dome(c, w * 0.55, h, h / 70, 1);
      c.restore();
    },
  },
  oficina: {
    w: 2600,
    h: 1500,
    k: 0.14,
    d(c, w, h) {
      RR(c, '#7d6bb0', 0, 24, w, h);
      RR(c, '#5b4c8c', 0, 24, 60, h);
      RR(c, '#1c1830', w * 0.24, 36, w * 0.52, 40, 6);
      for (let i = 0; i < 6; i++) RR(c, '#ffd98a', 24 + i * 56, 96, 38, 44, 3);
    },
    l(c, n, w) {
      c.fillStyle = '#fff';
      c.font = '700 30px "Pixelify Sans",Arial';
      c.textAlign = 'center';
      c.fillText('OFICINA', w / 2, 67);
    },
  },
};

/* ---------- horneado a pixel ---------- */
const q5 = v => {
  v = v < 0 ? 0 : v > 255 ? 255 : v | 0;
  return (v & 248) | (v >> 5);
};
/* dibuja fn a 3x, cada pixel toma el color mas repetido de su celda; contorno de 1 px */
function hornear(w, h, s, ox, oy, fn, line = '#1a1030', A = 3) {
  const c = document.createElement('canvas');
  c.width = w * A;
  c.height = h * A;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.scale(s * A, s * A);
  g.translate(ox, oy);
  hA = A;
  fn(g);
  hA = 1;
  const src = new Uint32Array(g.getImageData(0, 0, w * A, h * A).data.buffer),
    o = document.createElement('canvas');
  o.width = w;
  o.height = h;
  const og = o.getContext('2d'),
    im = og.createImageData(w, h),
    d = new Uint32Array(im.data.buffer),
    W3 = w * A,
    cl = [0, 0, 0, 0, 0, 0, 0, 0, 0];
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      let n = 0;
      for (let j = 0; j < A; j++)
        for (let i = 0; i < A; i++) {
          const p = src[(y * A + j) * W3 + x * A + i];
          if (p >>> 24 > 110) cl[n++] = p;
        }
      if (n < A * A * 0.45) continue;
      let b = cl[0],
        bn = 0;
      for (let i = 0; i < n; i++) {
        let m = 0;
        for (let j = 0; j < n; j++) if (cl[j] === cl[i]) m++;
        if (m > bn) {
          bn = m;
          b = cl[i];
        }
      }
      d[y * w + x] = ((255 << 24) | (q5((b >> 16) & 255) << 16) | (q5((b >> 8) & 255) << 8) | q5(b & 255)) >>> 0;
    }
  if (line) {
    const l = rgb(line),
      L = ((255 << 24) | (l[2] << 16) | (l[1] << 8) | l[0]) >>> 0,
      k = d.slice();
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const i = y * w + x;
        if (!k[i] && ((x && k[i - 1]) || (x < w - 1 && k[i + 1]) || (y && k[i - w]) || (y < h - 1 && k[i + w]))) d[i] = L;
      }
  }
  og.putImageData(im, 0, 0);
  return o;
}
const horno = {};
let hornoN = 0;
function pieza(key, mk) {
  let c = horno[key];
  if (!c) {
    if (++hornoN > 900) {
      for (const k in horno) if (k[0] === 'm') delete horno[k];
      hornoN = 0;
    }
    c = horno[key] = mk();
  }
  return c;
}
