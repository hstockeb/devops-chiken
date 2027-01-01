/* Etapa 2: rompecabezas de carga. Las cajas salen de partir la camioneta en pedazos, asi que siempre hay una solucion;
   ademas sobran algunas, para que haya que elegir. */
'use strict';
const PIT = 0.95,
  SP = Math.sin(PIT),
  CP = Math.cos(PIT),
  FORMAS = [
    [[1]],
    [[1, 1]],
    [[1], [1]],
    [[1, 1, 1]],
    [[1], [1], [1]],
    [
      [1, 1],
      [1, 1],
    ],
    [
      [1, 1, 1],
      [1, 1, 1],
    ],
    [
      [1, 1],
      [1, 1],
      [1, 1],
    ],
    [
      [1, 1],
      [1, 0],
    ],
    [
      [1, 1],
      [0, 1],
    ],
    [
      [1, 0],
      [1, 1],
    ],
    [
      [0, 1],
      [1, 1],
    ],
    [
      [1, 1, 1],
      [1, 0, 0],
    ],
    [
      [1, 0],
      [1, 0],
      [1, 1],
    ],
  ],
  TINTE = [
    '#d9a063',
    '#3fa7a0',
    '#d2604a',
    '#f0cb55',
    '#7f8fd6',
    '#8fb860',
    '#e08fb0',
    '#a8764a',
    '#5fb8e0',
    '#a9aec8',
    '#a878cc',
    '#e8e0d0',
    '#4a8a6a',
    '#e09040',
    '#6a78b0',
  ];
const girada = f => f[0].map((_, x) => f.map(r => r[x]).reverse()),
  celdas = f => {
    const o = [];
    f.forEach((r, y) => r.forEach((v, x) => v && o.push([x, y])));
    return o;
  };
function corta(C, R, chico) {
  for (let k = 0; k < 60; k++) {
    const m = Array.from({ length: R }, () => Array(C).fill(0)),
      ps = [];
    let uno = 0;
    for (let y = 0; y < R; y++)
      for (let x = 0; x < C; x++) {
        if (m[y][x]) continue;
        const ok = FORMAS.filter(f => {
          const c = celdas(f),
            x0 = c[0][0];
          return c.every(([a, b]) => y + b < R && x + a - x0 >= 0 && x + a - x0 < C && !m[y + b][x + a - x0]);
        }).map(f => {
          const n = celdas(f).length;
          return [f, n === 1 ? 0.25 : n === 2 ? 1.5 + chico : n === 3 ? 2 : n === 4 ? 2.2 - chico : 1.8 - chico];
        });
        let r = rnd(ok.reduce((a, b) => a + b[1], 0)),
          f = ok[0][0];
        for (const [q, p] of ok) {
          r -= p;
          if (r <= 0) {
            f = q;
            break;
          }
        }
        const c = celdas(f),
          x0 = c[0][0];
        c.forEach(([a, b]) => (m[y + b][x + a - x0] = 1));
        if (c.length === 1) uno++;
        ps.push(f);
      }
    if (uno <= 1) return ps;
  }
  return [];
}
function carga() {
  const d = G.usd ? 2 : G.dif,
    [a, b] = d === 0 ? [4, 5] : [5, 6],
    ac = innerWidth > innerHeight,
    C = ac ? b : a,
    R = ac ? a : b,
    ps = corta(C, R, Math.min(1, 0.2 + hard() * 0.6)),
    sobra = 2 + (d > 0 ? 1 : 0) + (hard() > 0.7 ? 1 : 0);
  G.tot = ps.length - (d < 2 ? 1 : 0);
  for (let i = 0; i < sobra; i++) ps.push(FORMAS[[5, 6, 3, 8, 9, 7, 4, 1][Math.floor(rnd(8))]]);
  const pz = ps.map((f, i) => {
    for (let k = Math.floor(rnd(4)); k--;) f = girada(f);
    return { f, i, x: -1, y: 0, in: 0, ti: TINTE[i % TINTE.length], pop: 0 };
  });
  for (let i = pz.length - 1; i > 0; i--) {
    const j = Math.floor(rnd(i + 1));
    [pz[i], pz[j]] = [pz[j], pz[i]];
  }
  return {
    C,
    R,
    pz,
    ac,
    cold: 0.1,
    fu: 0,
    fz: 0,
    ag: null,
    done: 0,
    ale: 0,
    t: 0,
    sn: Array.from({ length: 46 }, () => [rnd(), rnd(), rnd(1, 0.3)]),
    lay: '',
  };
}
/* reparte la pantalla: camioneta de un lado, cajas en el suelo del otro */
function mideCarga(D) {
  const k = W + 'x' + H;
  if (D.lay === k) return;
  D.lay = k;
  const u = W / innerWidth,
    top = 74 * u,
    ac = W > H,
    by = (ac ? 14 : 76) * u;
  D.u = u * (ac ? clamp(Math.min(W / u / 900, H / u / 480), 1, 1.7) : clamp(W / u / 480, 1, 1.5));
  if (ac) {
    D.c = Math.min((W * 0.5 - 60 * u) / (D.C + 1.9), (H - top - 14 * u) / (D.R * SP + 1.3));
    D.ox = W * 0.29 + D.c * 0.25;
    D.oy = top + (H - top) * 0.52;
    D.zo = [W * 0.6, top, W * 0.385, H - top - 98 * D.u];
  } else {
    const hb = H * 0.52 - top;
    D.c = Math.min((W - 150 * u) / D.C, hb / ((D.R + 1.7) * SP + 0.5));
    D.ox = W / 2;
    D.oy = top + D.c * (1.65 + (D.R / 2) * SP);
    const y0 = D.oy + D.c * ((D.R / 2) * SP + 0.9);
    D.zo = [10 * u, y0, W - 20 * u, H - y0 - by];
  }
  const [x0, y0, w, h] = D.zo;
  for (let c = D.c * (ac ? 0.8 : 0.86); c > 4; c *= 0.94) {
    let x = 0,
      y = 0,
      al = 0,
      ok = 1;
    const fi = [[]];
    for (const p of D.pz) {
      const m = Math.max(p.f.length, p.f[0].length),
        a = m * c + 8 * u,
        b = m * c * SP + c * 0.4 + 7 * u;
      if (x + a > w) {
        fi[fi.length - 1].w = x;
        x = 0;
        y += al;
        al = 0;
        fi.push([]);
      }
      p.sx = x + a / 2;
      p.sy = y;
      p.sb = b;
      fi[fi.length - 1].push(p);
      x += a;
      al = Math.max(al, b);
    }
    fi[fi.length - 1].w = x;
    if (y + al > h) ok = 0;
    if (ok) {
      D.ct = c;
      const dy = (h - y - al) / 2;
      for (const f of fi) {
        const m = Math.max(...f.map(p => p.sb));
        for (const p of f) {
          p.sx += x0 + (w - f.w) / 2;
          p.sy += y0 + dy + m / 2 + c * 0.12;
        }
      }
      break;
    }
  }
}
const aP = (D, x, z) => [D.ox + (x - D.C / 2) * D.c, D.oy + (z - D.R / 2) * D.c * SP],
  aC = (D, px, py) => [(px - D.ox) / D.c + D.C / 2, (py - D.oy) / D.c / SP + D.R / 2];
const cabe = (D, p, x, y, f = p.f) =>
  celdas(f).every(
    ([a, b]) =>
      x + a >= 0 &&
      y + b >= 0 &&
      x + a < D.C &&
      y + b < D.R &&
      !D.pz.some(q => q !== p && q.in && celdas(q.f).some(([c, d]) => q.x + c === x + a && q.y + d === y + b)),
  );
const puestas = D => D.pz.filter(p => p.in).length;
function cuenta(D) {
  const n = puestas(D),
    a = G.box;
  G.box = n;
  $('listo').textContent = n ? (n >= G.tot ? `Partir con ${n}` : `Partir con ${n} de ${G.tot}`) : 'Partir';
  $('listo').disabled = !n;
  $('listo').classList.toggle('hot', n >= G.tot);
  if (n > a) {
    D.ale = 0.9;
    if (n === G.tot) {
      say('¡Carga completa! ¿Cabe otra más?');
      [523, 659, 784, 1047].forEach((f, i) => beep(f, 0.1, 'square', 0.06, f, i * 0.08));
    } else if (n > G.tot) say('¡Una extra! Suma a tu sueldo');
  }
}
/* dedo o mouse: arrastrar mueve, tocar gira */
const sitio = e => [(e.clientX * W) / innerWidth, (e.clientY * H) / innerHeight];
function toma(e) {
  const D = S,
    [x, y] = sitio(e);
  if (D.done || D.fz > 0 || D.ag) return;
  mideCarga(D);
  const f = D.fg;
  if (f && Math.hypot(x - f[0], y - f[1]) < 34 * D.u) {
    if (D.fu <= 0) {
      D.fu = 1.5;
      G.min += 0.5;
      beep(180, 0.4, 'sawtooth', 0.03, 90);
      say('¡Qué rico el fuego!');
    }
    return;
  }
  let p = null;
  const [cx, cy] = aC(D, x, y + D.c * 0.2);
  p = D.pz.find(q => q.in && celdas(q.f).some(([a, b]) => Math.floor(cx) === q.x + a && Math.floor(cy) === q.y + b));
  if (!p) {
    let m = 1e9;
    for (const q of D.pz)
      if (!q.in) {
        const w = (q.f[0].length * D.ct) / 2 + 7 * D.u,
          h = (q.f.length * D.ct * SP) / 2 + 9 * D.u,
          dx = Math.abs(x - q.sx),
          dy = Math.abs(y - q.sy);
        if (dx < w && dy < h && dx + dy < m) {
          m = dx + dy;
          p = q;
        }
      }
  }
  if (!p) return;
  D.ag = { p, id: e.pointerId, x, y, x0: x, y0: y, mv: 0, dedo: e.pointerType !== 'mouse', de: p.in ? [p.x, p.y, p.f] : 0, f0: p.f };
  beep(420, 0.05);
}
function lleva(e) {
  const D = S,
    A = D && D.ag;
  if (!A || A.id !== e.pointerId) return;
  [A.x, A.y] = sitio(e);
  if (!A.mv && Math.hypot(A.x - A.x0, A.y - A.y0) > 7 * D.u) {
    A.mv = 1;
    A.p.in = 0;
  }
}
/* la caja va un poco mas arriba del dedo para poder verla */
const donde = (D, A) => {
  const p = A.p,
    y = A.y - (A.dedo ? 46 * D.u : 0),
    [cx, cy] = aC(D, A.x, y);
  return [A.x, y, Math.round(cx - p.f[0].length / 2), Math.round(cy - p.f.length / 2)];
};
function gira(D, A) {
  const p = A.p,
    f = girada(p.f);
  if (A.mv || !A.de) {
    p.f = f;
    p.pop = 1;
    beep(560, 0.06, 'square', 0.05, 760);
    return;
  }
  for (const [a, b] of [
    [0, 0],
    [-1, 0],
    [0, -1],
    [1, 0],
    [0, 1],
    [-1, -1],
  ])
    if (cabe(D, p, p.x + a, p.y + b, f)) {
      p.x += a;
      p.y += b;
      p.f = f;
      p.pop = 1;
      beep(560, 0.06, 'square', 0.05, 760);
      return;
    }
  p.in = 0;
  p.f = f;
  p.pop = 1;
  beep(260, 0.1, 'square', 0.05, 180);
  cuenta(D);
}
function suelta(e, no) {
  const D = S,
    A = D && D.ag;
  if (!A || A.id !== e.pointerId) return;
  D.ag = null;
  const p = A.p;
  if (!A.mv) {
    if (!no) gira(D, A);
    return;
  }
  const [, , x, y] = donde(D, A);
  if (!no && cabe(D, p, x, y)) {
    p.x = x;
    p.y = y;
    p.in = 1;
    p.pop = 1;
    trauma = Math.max(trauma, 0.16);
    beep(170, 0.1, 'square', 0.08, 110);
    beep(620, 0.1, 'square', 0.045, 740, 0.05);
  } else {
    const b = aC(D, A.x, A.y);
    if (A.de && b[0] > -1 && b[1] > -1 && b[0] < D.C + 1 && b[1] < D.R + 1 && cabe(D, p, A.de[0], A.de[1], A.de[2])) {
      p.f = A.de[2];
      p.x = A.de[0];
      p.y = A.de[1];
      p.in = 1;
      beep(200, 0.12, 'square', 0.05, 140);
    } else beep(300, 0.08, 'square', 0.04, 220);
  }
  cuenta(D);
}
addEventListener('pointermove', e => mode === 'play' && G.stage === 1 && lleva(e));
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, e => mode === 'play' && G.stage === 1 && suelta(e, t === 'pointercancel'));
addEventListener('keydown', e => {
  if (mode === 'play' && G.stage === 1 && S && S.ag && (e.key === ' ' || e.key === 'r' || e.key === 'R')) {
    e.preventDefault();
    S.ag.mv = 1;
    S.ag.p.in = 0;
    gira(S, S.ag);
  }
});
function upCarga(D, dt) {
  D.t += dt;
  D.ale -= dt;
  for (const p of D.pz) p.pop = Math.max(0, p.pop - dt * 5);
  if (D.done) {
    D.done += dt;
    if (D.done > 1.5) next();
    return;
  }
  G.min += dt * 0.24;
  const d = G.usd ? 2 : G.dif;
  D.fu -= dt;
  D.cold = clamp(
    D.cold + (D.fu > 0 ? -0.5 : [0.007, 0.01, 0.014][d] * (1 + 0.3 * Math.min(1, hard())) * [1.15, 1, 0.9, 0.8, 0.7, 0.62][me().body]) * dt,
  );
  if (D.fz > 0) {
    D.fz -= dt;
    if (D.fz <= 0) D.cold = 0.35;
  } else if (D.cold >= 1) {
    D.fz = 1.6;
    if (D.ag) {
      D.ag.p.in = 0;
      D.ag = null;
      cuenta(D);
    }
    G.min += 4;
    beep(1200, 0.5, 'sine', 0.1, 300);
    if (d === 2) {
      G.vid--;
      say('¡Te congelaste! Pierdes una vida');
      if (G.vid <= 0) return muere('Te congelaste cargando cajas. El fuego está para usarlo.');
    } else say('¡Te congelaste! Toca el fuego antes');
  } else if (D.cold > 0.7 && !D.av) {
    D.av = 1;
    say('¡Qué frío! Toca el fuego');
  }
  if (D.cold < 0.5) D.av = 0;
  hud(`Cajas ${puestas(D)} de ${G.tot}`, puestas(D) / G.tot);
}
function parte() {
  const D = S;
  if (mode !== 'play' || G.stage !== 1 || !D || D.done || !puestas(D)) return;
  D.ag = null;
  G.falta = Math.max(0, G.tot - puestas(D));
  G.extra = Math.max(0, puestas(D) - G.tot);
  D.done = 0.01;
  show('bcar', 0);
  say(G.falta ? '¡Listo, vamos!' : '¡Todo cargado! A la camioneta');
  beep(330, 0.3, 'square', 0.06, 660);
}

/* ---- dibujo ---- */
function cajaS(p, c) {
  const r = p.f.length,
    w = p.f[0].length,
    k = 'cj' + p.ti + JSON.stringify(p.f) + c.toFixed(1),
    s = c / 20;
  return pieza(k, () =>
    hornear(
      Math.ceil(w * c) + 6,
      Math.ceil(r * c * SP + c * 0.6) + 6,
      s,
      w * 10 + 3 / s,
      r * 10 * SP + 20 * 0.55 + 3 / s,
      g => {
        const F = FR(-w * 10, 0, -r * 10),
          bs = [],
          lleno = p.f.every(a => a.every(v => v)),
          h = 6.5,
          m = 1.1;
        if (lleno) bs.push(Bx(w * 10, h, r * 10, w * 10 - m, h, r * 10 - m));
        else
          for (const [x, y] of celdas(p.f)) {
            bs.push(Bx(x * 20 + 10, h, y * 20 + 10, 10 - m, h, 10 - m));
            if (p.f[y][x + 1]) bs.push(Bx(x * 20 + 20, h, y * 20 + 10, 4, h, 10 - m));
            if (p.f[y + 1] && p.f[y + 1][x]) bs.push(Bx(x * 20 + 10, h, y * 20 + 20, 10 - m, h, 4));
          }
        const T1 = lite6(p.ti, 0.5),
          T2 = dk(p.ti, 0.18),
          largo = w > r;
        esculpe(
          g,
          [
            Gr(
              F,
              (x, y, z, n) => {
                if (n[1] > 0.6) {
                  const a = largo || (!lleno && w >= r) ? ((z + 100) % 20) - 10 : ((x + 100) % 20) - 10,
                    b = largo || (!lleno && w >= r) ? ((r * 20) % 40 ? a : ((z + 110) % 20) - 10) : (w * 20) % 40 ? a : ((x + 110) % 20) - 10;
                  if (Math.abs(lleno ? b : a) < 2.2) return T1;
                  return p.ti;
                }
                if (n[2] > 0.6) {
                  const q = ((x + 100) % 20) - 10;
                  if (Math.abs(q) < 2.2 && y > h) return T1;
                  if (q > 3 && q < 7 && y > 3 && y < 7) return T2;
                }
                return p.ti;
              },
              bs,
              { id: 1 },
            ),
          ],
          0,
          { pit: PIT },
        );
      },
      '#1a1030',
      2,
    ),
  );
}
const lite6 = (h, t) => mix6(h, '#ffffff', t);
function pintaCaja(p, x, y, c, al = 0) {
  const o = cajaS(p, c),
    z = p.pop ? 1 + Math.sin(p.pop * Math.PI) * 0.1 : 1,
    w = o.width,
    h = o.height,
    cx = x,
    cy = y + c * 0.0;
  X.drawImage(
    o,
    Math.round(cx - (w * z) / 2),
    Math.round(cy - ((p.f.length * c * SP) / 2 + c * 0.55 + 3) * z - al),
    Math.round(w * z),
    Math.round(h * z),
  );
}
const sombra = (p, x, y, c) => {
  for (const [a, b] of celdas(p.f)) {
    const i = Math.round(x + a * c),
      j = Math.round(y + b * c * SP);
    X.fillRect(i, j, Math.round(x + (a + 1) * c) - i, Math.round(y + (b + 1) * c * SP) - j);
  }
};
function camion(D) {
  const s = D.c / 20,
    cw = D.C * 20,
    rd = D.R * 20,
    ac = D.ac,
    ex = ac ? 74 : 24,
    ey = ac ? 26 : 70,
    w = Math.ceil((cw + ex * 2) * s),
    h = Math.ceil((rd * SP + ey * 2) * s);
  return [
    pieza('camT' + D.C + D.R + s.toFixed(2), () =>
      hornear(
        w,
        h,
        s,
        cw / 2 + ex,
        (rd * SP) / 2 + ey,
        g => {
          const b = '#ece8f6',
            a = cw / 2,
            z = rd / 2,
            al = 13,
            gs = [],
            W2 = (...p) => gs.push(Gr(0, (x, y, zz, n) => (y > al - 3.5 && n[1] > 0.6 ? '#fffaff' : y < 4 ? '#ff7a55' : b), [Bx(...p)], { id: 3 }));
          gs.push(
            Gr(
              0,
              (x, y, zz) => {
                const i = Math.floor((x + a) / 20),
                  j = Math.floor((zz + z) / 20),
                  u = (((x + a) % 20) + 20) % 20,
                  v = (((zz + z) % 20) + 20) % 20;
                return u < 1.2 || v < 1.2 ? '#4d4678' : (i + j) & 1 ? '#6f679c' : '#7a72a8';
              },
              [Bx(0, -2, 0, a, 2, z)],
              { id: 1 },
            ),
          );
          const ru = (x, q) => gs.push(Gr(0, '#2a2342', [El(x, -3, q, ac ? 13 : 7, 11, ac ? 6 : 13)], { id: 2 }));
          const porton = (p, l, w, h) =>
            gs.push(
              Gr(
                0,
                (x, y, zz) => {
                  const u = (h ? x : zz) - p,
                    v = h ? zz : x;
                  return Math.abs(u - 6) < 2
                    ? '#ff7a55'
                    : Math.abs(u + 3) < 3.5 && Math.abs(v) < w - 6
                      ? (v + 200) % 12 < 2
                        ? '#a79cc4'
                        : '#c3b9d8'
                      : b;
                },
                [h ? Bx(p, -1.5, 0, l, 1.8, w) : Bx(0, -1.5, p, w, 1.8, l)],
                { id: 3 },
              ),
            );
          if (ac) {
            for (const q of [-1, 1]) {
              ru(a * 0.45, q * (z + 4));
              ru(-a - 34, q * (z + 4));
              W2(0, al / 2 - 2, q * (z + 3.5), a + 3, al / 2 + 2, 3.5);
            }
            W2(-a - 3.5, al / 2 - 2, 0, 3.5, al / 2 + 2, z + 7);
            porton(a + 12, 11, z + 3, 1);
            gs.push(
              Gr(
                0,
                (x, y, zz, n) => (n[2] > 0.6 && y > 13 && y < 25 && x > -a - 52 && x < -a - 14 ? '#4a5a92' : y < 4 ? '#ff7a55' : b),
                [Bx(-a - 34, 12, 0, 27, 15, z + 5)],
                { id: 5 },
              ),
              Gr(
                0,
                (x, y, zz) => (Math.abs(zz) < z - 4 && x < -a - 56 ? '#4a5a92' : (zz + 200) % 16 < 2 ? '#b9b0d2' : '#dcd5ee'),
                [Bx(-a - 36, 27.5, 0, 23, 1.5, z + 2)],
                { id: 6 },
              ),
            );
          } else {
            for (const q of [-1, 1]) {
              ru(q * (a + 5), z * 0.45);
              W2(q * (a + 3.5), al / 2 - 2, 0, 3.5, al / 2 + 2, z + 3);
            }
            W2(0, al / 2 - 2, -z - 3.5, a + 7, al / 2 + 2, 3.5);
            porton(z + 12, 11, a + 3, 0);
            gs.push(
              Gr(
                0,
                (x, y, zz, n) =>
                  n[2] > 0.6 && y > 15 && y < 28 && Math.abs(x) < a - 3
                    ? Math.abs(x + y * 0.6 - 14) < 4
                      ? '#7f93cc'
                      : '#4a5a92'
                    : n[1] > 0.6 && zz < -z - 20 && (x + 200) % 16 < 2
                      ? '#c3b9d8'
                      : b,
                [Bx(0, 14, -z - 29, a + 5, 17, 21)],
                { id: 5 },
              ),
              Gr(0, '#ff9a50', [El(-8, 32, -z - 14, 3, 2, 2), El(8, 32, -z - 14, 3, 2, 2)], { id: 7 }),
            );
            for (const q of [-1, 1]) gs.push(Gr(0, '#d8344a', [Bx(q * (a + 3.5), 4, z + 3.5, 3, 3, 1)], { id: 8, g: 1 }));
          }
          esculpe(g, gs, 0, { pit: PIT });
        },
        '#1a1030',
        2,
      ),
    ),
    (cw / 2 + ex) * s,
    ((rd * SP) / 2 + ey) * s,
  ];
}
function sueloCarga(D) {
  const k = 'sueC' + W + 'x' + H;
  return pieza(k, () => {
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const g = c.getContext('2d'),
      im = g.createImageData(W, H),
      d = new Uint32Array(im.data.buffer),
      P = ['#2b2358', '#332a66', '#3d3376', '#4a3f88', '#5a4e9a', '#6e61ac'].map(x => u32(rgb(x))),
      NV = ['#7f86c4', '#a3add9'].map(x => u32(rgb(x))),
      q = 2;
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        const X_ = (x / q) | 0,
          Y_ = (y / q) | 0,
          dx = (x - D.ox) / (W * 0.62),
          dy = (y - D.oy) / (H * 0.5),
          l = 1 - Math.hypot(dx, dy),
          b = BAY[(Y_ & 3) * 4 + (X_ & 3)],
          n = vr(X_ / 9, Y_ / 6),
          v = clamp(Math.floor(1 + l * 3.4 + n * 1.1 + (b - 0.5) * 0.9), 0, 5),
          nv = vr(X_ / 30 + 7, Y_ / 17) * 0.72 + vr(X_ / 9, Y_ / 6 + 30) * 0.4;
        d[y * W + x] = nv + (b - 0.5) * 0.05 - l * 0.16 > 0.74 ? NV[l > 0.25 && b > 0.35 ? 1 : 0] : P[v];
      }
    g.putImageData(im, 0, 0);
    g.fillStyle = 'rgba(20,12,56,.35)';
    for (const q2 of [-1, 1]) if (!D.ac) g.fillRect(D.ox + q2 * D.c * (D.C / 2 + 0.25) - D.c * 0.2, D.oy + D.c * D.R * SP * 0.3, D.c * 0.4, H);
    return c;
  });
}
function drCarga(D) {
  mideCarga(D);
  const u = D.u,
    c = D.c,
    q = c / 20;
  X.drawImage(sueloCarga(D), 0, 0);
  const [tr, tx, ty] = camion(D),
    sal2 = D.done > 0.7 ? (D.done - 0.7) ** 2 * W * 1.5 : 0,
    sx = D.ac ? -sal2 : 0,
    sy = D.ac ? 0 : -sal2;
  {
    const a = (D.C / 2) * c + c * 0.35;
    X.fillStyle = 'rgba(14,8,44,.42)';
    X.fillRect(
      Math.round(D.ox - a - (D.ac ? c * 3 : 0) + c * 0.25 + sx),
      Math.round(D.oy - (D.R / 2) * c * SP - (D.ac ? 0 : c * 1.9) + c * 0.45 + sy),
      Math.round(a * 2 + (D.ac ? c * 3.5 : 0)),
      Math.round(D.R * c * SP + (D.ac ? c * 0.35 : c * 2.6)),
    );
  }
  X.drawImage(tr, Math.round(D.ox - tx + sx), Math.round(D.oy - ty + sy));
  const A = D.ag,
    ll = A && A.mv ? donde(D, A) : 0;
  if (ll) {
    const p = A.p,
      ok = cabe(D, p, ll[2], ll[3]),
      b = celdas(p.f).some(([a, b]) => ll[2] + a >= 0 && ll[2] + a < D.C && ll[3] + b >= 0 && ll[3] + b < D.R);
    if (b)
      for (const [a, b2] of celdas(p.f)) {
        const x = ll[2] + a,
          z = ll[3] + b2;
        if (x < 0 || z < 0 || x >= D.C || z >= D.R) continue;
        const [i, j] = aP(D, x, z),
          [i2, j2] = aP(D, x + 1, z + 1);
        X.globalAlpha = 0.75;
        R_(ok ? '#8fe08a' : '#ff6b7a', Math.round(i) + 1, Math.round(j) + 1, Math.round(i2 - i) - 1, Math.round(j2 - j) - 1);
        X.globalAlpha = 1;
      }
  }
  for (const p of D.pz.filter(p => p.in).sort((a, b) => a.y + a.f.length - b.y - b.f.length)) {
    const [x, y] = aP(D, p.x + p.f[0].length / 2, p.y + p.f.length / 2);
    pintaCaja(p, x + sx, y + sy, c);
  }
  /* cajas en el suelo */
  for (const p of D.pz)
    if (!p.in && !(ll && A.p === p)) {
      const w = p.f[0].length * D.ct,
        h = p.f.length * D.ct * SP;
      X.fillStyle = 'rgba(14,8,44,.4)';
      sombra(p, p.sx - w / 2 + 2 * u, p.sy - h / 2 + 3 * u, D.ct);
      pintaCaja(p, p.sx, p.sy, D.ct);
    }
  /* gente y fuego a los lados */
  {
    const e = Math.min(1.05 * u, D.ac ? H / 330 : (D.ox - (D.C / 2) * c - c * 0.4) / 66),
      xi = D.ac ? D.ox + (D.C / 2 + 1.55) * c : (D.ox - (D.C / 2) * c - c * 0.4) / 2 + 2 * u,
      xd = D.ac ? xi : W - xi,
      yb = D.ac ? H - 16 * u : D.oy + (D.R / 2) * c * SP;
    const fx = D.ac ? W * 0.6 + 24 * u : xd,
      fy = D.ac ? H - 26 * u : yb - 2 * u;
    D.fg = [fx, fy - 20 * u];
    const fz = D.fz > 0,
      s = Math.round(0.62 * e * 20) / 20;
    if (eq() && !D.ac && sy === 0) {
      gente(xd, yb - 62 * u, s, eq(), { face: -1, ph: 1, up: D.ale > 0 || D.done > 0 ? 1 : 0, noShadow: 0 });
    }
    if (!D.done || D.done < 0.7) {
      const px = D.ac ? fx + 46 * u : xi,
        py = D.ac ? H - 12 * u : yb;
      gente(px, py, s, me(), {
        face: 1,
        cold: D.cold,
        up: D.ale > 0 ? 1 : 0,
        hug: D.ale <= 0 && D.cold > 0.45 && D.fu <= 0 ? 1 : 0,
        push: D.fu > 0 ? 1 : 0,
        eyes: fz ? 'ouch' : 0,
      });
      if (fz) {
        X.globalAlpha = 0.55;
        R_('#bfe6ff', px - 26 * u, py - 88 * u, 52 * u, 90 * u);
        X.globalAlpha = 1;
        R_('#fff', px - 18 * u, py - 80 * u, 4 * u, 34 * u);
      }
      if (eq() && D.ac) gente(px + 42 * u, py - 4 * u, s * 0.96, eq(), { face: -1, ph: 1, up: D.ale > 0 ? 1 : 0 });
      const y = py - (D.ac ? 92 : 94) * u;
      X.font = `700 ${Math.round(12 * u)}px "Pixelify Sans",Arial`;
      X.textAlign = 'center';
      X.fillStyle = '#1a1030';
      X.fillText('Frío', px + u, y - 3 * u);
      X.fillStyle = '#d8f2ff';
      X.fillText('Frío', px, y - 4 * u);
      R_('#1a1030', px - 26 * u, y, 52 * u, 9 * u);
      R_('#443a78', px - 24 * u, y + 2 * u, 48 * u, 5 * u);
      R_(D.cold > 0.7 ? (Math.floor(T * 6) % 2 ? '#fff' : '#ff7259') : '#7cc8f5', px - 24 * u, y + 2 * u, 48 * u * D.cold, 5 * u);
    }
    halo(fx, fy - 24 * u, (D.fu > 0 ? 70 : 46) * u, '#ff8a46', 0.3);
    const o = pieza('bra' + u.toFixed(2), () =>
      hornear(Math.ceil(46 * u), Math.ceil(44 * u), u, 23, 38, g =>
        esculpe(
          g,
          [
            Gr(
              0,
              (x, y) => (y > 23 ? '#3a2030' : Math.abs(y - 8) < 1.5 || Math.abs(y - 17) < 1.5 ? '#6d3a40' : '#a8574c'),
              [Ca([0, 6, 0], [0, 20, 0], 12)],
              { id: 1, k: 0 },
            ),
            Gr(0, '#ff8a3a', [El(0, 28, 0, 9.5, 4, 9)], { id: 2, luz: 1 }),
          ],
          0,
          { pit: 0.4 },
        ),
      ),
    );
    pon(o, fx - 23 * u, fy - 38 * u);
    for (let i = 0; i < 7; i++) {
      const t = ((Math.floor(T * 12) / 12) * 1.5 + i * 0.17) % 1,
        z = Math.round(9 * (1 - t) + 2) * u * (D.fu > 0 ? 1.4 : 1);
      R_(
        t < 0.35 ? '#fff3a0' : t < 0.65 ? '#ffc93d' : '#ff7259',
        fx - 9 * u + i * 3 * u + Math.round(Math.sin(T * 7 + i) * 2 * u) - z / 2,
        fy - (28 + t * (D.fu > 0 ? 46 : 28)) * u,
        z,
        z + u,
      );
    }
    if (D.cold > 0.55 && D.fu <= 0 && Math.floor(T * 3) % 2) {
      X.font = `700 ${Math.round(13 * u)}px "Pixelify Sans",Arial`;
      X.textAlign = 'center';
      X.fillStyle = '#ffe08a';
      X.fillText('¡Toca!', fx, fy - 66 * u);
    }
  }
  if (ll) {
    const p = A.p,
      w = p.f[0].length * c,
      h = p.f.length * c * SP;
    X.fillStyle = 'rgba(14,8,44,.35)';
    sombra(p, ll[0] - w / 2 + 3 * u, ll[1] - h / 2 + 12 * u, c);
    pintaCaja(p, ll[0], ll[1], c, 4 * u);
  }
  if (!calm)
    for (const s of D.sn)
      R_(
        '#fff',
        ((s[0] + Math.sin(T * 0.6 + s[1] * 9) * 0.03 + 1) % 1) * W,
        ((s[1] + T * 0.07 * s[2]) % 1) * H,
        s[2] > 0.7 ? 3 * u : 2 * u,
        s[2] > 0.7 ? 3 * u : 2 * u,
      );
  if (D.cold > 0.5) {
    const a = (D.cold - 0.5) * 2,
      m = Math.round(a * 14);
    X.globalAlpha = 0.75;
    for (let x = 0; x < W; x += 4) {
      const h = Math.round(m * (0.6 + 0.4 * Math.sin(x * 1.7)));
      R_('#d8f2ff', x, 0, 4, h);
      R_('#d8f2ff', x, H - h, 4, h);
    }
    for (let y = 0; y < H; y += 4) {
      const h = Math.round(m * 0.6 * (0.6 + 0.4 * Math.sin(y * 2.1)));
      R_('#d8f2ff', 0, y, h, 4);
      R_('#d8f2ff', W - h, y, h, 4);
    }
    X.globalAlpha = 1;
  }
}
