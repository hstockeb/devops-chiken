/* Minijuegos del turno: clasificar tickets, cerrarlos antes del SLA, seguir fibras, ordenar la bodega y encontrar baño. */
'use strict';
let M = null,
  Pr = 0; /* Pr: practicar desde el inicio, sin sueldo */
const estr = n =>
  [0, 1, 2]
    .map(
      i =>
        `<svg viewBox="0 0 24 24" class="${i < n ? 'si' : ''}"><path d="M12 2l3 7 7 .6-5.400 4.700 1.700 7.200L12 17.600 5.700 21.500l1.700-7.200L2 9.600 9 9z"/></svg>`,
    )
    .join('');
const nivM = () => (G.usd ? 2 : G.dif),
  mez = a => {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rnd(i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
const bien = () => {
    beep(660, 0.08, 'square', 0.06);
    beep(990, 0.12, 'square', 0.05, 990, 0.07);
  },
  mal = () => {
    beep(190, 0.25, 'sawtooth', 0.06, 90);
    trauma = Math.max(trauma, 0.25);
  };
const cel = (t, tx, f, c = '') => {
  const b = document.createElement(t);
  b.className = c;
  if (tx !== undefined) b.textContent = tx;
  if (f)
    b.onclick = () => {
      audio();
      f(b);
    };
  return b;
};

/* ---- 1. clasificar ---- */
const CAT = [
    ['Red', '#3f8fd8'],
    ['Equipos', '#d98a3a'],
    ['Cuentas', '#4aa55a'],
    ['Telescopio', '#9a6ad8'],
  ],
  PEDIDOS = [
    [
      'No hay internet en el casino',
      'El wifi de la sala 2 se corta',
      'Se cayó el enlace con la base',
      'El ping tarda un siglo',
      'Hay un cable de red suelto en el pasillo',
      'La VPN no conecta',
      'El switch parpadea como discoteca',
    ],
    [
      'La impresora imprime todo rosado',
      'El mouse murió de frío',
      'El notebook suena como tractor',
      'La pantalla parpadea verde',
      'El teclado tiene café adentro',
      'El cargador echa humo',
      'El monitor quedó al revés',
    ],
    [
      'Olvidé mi clave otra vez',
      'Mi usuario quedó bloqueado',
      'Necesito permiso para una carpeta',
      'Crear usuario para alguien nuevo',
      'El correo dice que no existo',
      'Se venció mi contraseña',
      'Quiero cambiar mi nombre de usuario',
    ],
    [
      'La cúpula no quiere abrir',
      'La cámara ve todo negro, y es de noche',
      'El espejo está empañado',
      'El telescopio apunta al estacionamiento',
      'La cúpula chirría al girar',
      'Hay un zorro mirando por el ocular',
    ],
  ];
const jTickets = {
  n: 'Clasificar tickets',
  p: 'Lee cada ticket y mándalo al equipo correcto.',
  t: [60, 50, 42],
  ic: '#3f8fd8',
  ini(m) {
    m.k = m.d > 1 ? 4 : 3;
    m.mazo = [];
    const b = cel('div', undefined, 0, 'mbot n' + m.k);
    for (let i = 0; i < m.k; i++) {
      const e = cel('button', CAT[i][0], () => this.elige(m, i, e));
      e.style.background = CAT[i][1];
      b.append(e);
    }
    m.box = cel('div', undefined, 0, 'tk');
    $('mg').replaceChildren(m.box, b);
    this.otro(m);
  },
  otro(m) {
    if (!m.mazo.length) m.mazo = mez(PEDIDOS.slice(0, m.k).flatMap((a, i) => a.map(x => [x, i])));
    m.q = m.mazo.pop();
    m.n = (m.n || 0) + 1;
    m.box.innerHTML = `<small>Ticket ${100 + m.n * 7}</small><b></b>`;
    m.box.lastChild.textContent = m.q[0];
    m.box.classList.remove('va', 'no');
    void m.box.offsetWidth;
    m.box.classList.add('va');
  },
  elige(m, i, e) {
    if (m.fin || m.esp > 0) return;
    if (i === m.q[1]) {
      m.pts++;
      m.ale = 0.5;
      bien();
      this.otro(m);
    } else {
      m.t -= 3;
      m.mal = (m.mal || 0) + 1;
      m.pena = 0.6;
      mal();
      m.box.classList.add('no');
      m.box.firstChild.textContent = 'Era de ' + CAT[m.q[1]][0];
      m.esp = 0.9;
    }
  },
  up(m, dt) {
    if (m.esp > 0 && (m.esp -= dt) <= 0) this.otro(m);
  },
  txt: m => m.pts + ' bien',
  est: m => {
    const a = [8, 12, 16][m.d];
    return m.pts >= a ? 3 : m.pts >= a * 0.65 ? 2 : m.pts >= a * 0.35 ? 1 : 0;
  },
};

/* ---- 2. cerrar antes del SLA ---- */
const URG = [
  'Correo caído',
  'Disco lleno',
  'Sin luz en sala',
  'Respaldo falló',
  'Puerta trabada',
  'Cámara fría',
  'Web lenta',
  'Reloj atrasado',
  'Cúpula lenta',
  'Alarma sonando',
  'Sin café',
  'Servidor tibio',
];
const jSla = {
  n: 'Antes del SLA',
  p: 'Toca un ticket hasta cerrarlo. Primero los que están por vencer.',
  t: [45, 45, 45],
  ic: '#e0584f',
  ini(m) {
    m.s = Array(6).fill(0);
    m.sig = 0.2;
    m.ven = 0;
    m.cer = 0;
    m.el = m.s.map((_, i) => {
      const e = cel('button', undefined, () => this.pica(m, i), 'sla');
      e.innerHTML = '<b></b><span></span><i><u></u></i>';
      return e;
    });
    const g = cel('div', undefined, 0, 'slas');
    g.append(...m.el);
    $('mg').replaceChildren(g);
    this.pinta(m);
  },
  pica(m, i) {
    const q = m.s[i];
    if (!q || m.fin) return;
    q.p--;
    beep(420 + 60 * q.p, 0.06);
    if (q.p <= 0) {
      m.s[i] = 0;
      m.cer++;
      m.pts = m.cer;
      m.ale = 0.5;
      bien();
    }
    this.pinta(m);
  },
  pinta(m) {
    m.s.forEach((q, i) => {
      const e = m.el[i];
      e.classList.toggle('vac', !q);
      e.disabled = !q;
      if (q) {
        e.children[0].textContent = q.n;
        e.children[1].innerHTML = '<s></s>'.repeat(q.p);
        e.setAttribute('aria-label', `${q.n}, faltan ${q.p} toques`);
      } else {
        e.children[0].textContent = '';
        e.children[1].innerHTML = '';
      }
    });
  },
  up(m, dt) {
    m.sig -= dt;
    const pr = 1 - m.t / m.tm;
    if (m.sig <= 0) {
      const l = m.s.map((q, i) => (q ? -1 : i)).filter(i => i >= 0);
      if (l.length) {
        const p = 1 + Math.floor(rnd(3.4 + m.d * 0.6)),
          usa = new Set(m.s.map(q => q && q.n)),
          nm = mez(URG.filter(x => !usa.has(x)))[0];
        const v = (5.5 + p * 1.1) * [1.45, 1.15, 0.92][m.d] * rnd(1.3, 0.8);
        m.s[l[Math.floor(rnd(l.length))]] = { n: nm, p, v, v0: v };
        beep(300, 0.05, 'triangle', 0.05, 380);
        this.pinta(m);
      }
      m.sig = rnd(2.1, 1.2) * [1.25, 1, 0.8][m.d] * (1 - pr * 0.3);
    }
    m.s.forEach((q, i) => {
      if (!q) return;
      q.v -= dt;
      const r = clamp(q.v / q.v0),
        u = m.el[i].children[2].firstChild;
      u.style.width = r * 100 + '%';
      m.el[i].classList.toggle('urg', r < 0.35);
      if (q.v <= 0) {
        m.s[i] = 0;
        m.ven++;
        m.pena = 0.7;
        mal();
        this.pinta(m);
        if (m.ven >= 4) m.t = 0;
      }
    });
  },
  txt: m => `${m.cer} cerrados, ${m.ven} vencidos`,
  est: m => (m.ven === 0 ? 3 : m.ven === 1 ? 2 : m.ven < 4 ? 1 : 0),
};

/* ---- 3. seguir la fibra ---- */
const FIB = ['#ffc93d', '#3fb6d8', '#e8579a', '#7cc04a', '#ff8a4a', '#a884e8'];
const jFibras = {
  n: 'Identificar fibras',
  p: 'Sigue la fibra encendida y toca el conector donde termina.',
  t: [80, 65, 55],
  lz: 1,
  ic: '#ffc93d',
  ini(m) {
    m.r = 0;
    m.ok = 0;
    m.meta = 6;
    this.ronda(m);
  },
  ronda(m) {
    const n = (m.n = [4, 4, 5][m.d] + (m.r > 2 ? 1 : 0)),
      nv = [2, 2, 3][m.d] + (m.r > 3 ? 1 : 0);
    m.fil = [...Array(n).keys()];
    m.via = [];
    let o = mez([...m.fil]);
    m.via.push([...m.fil]);
    for (let k = 0; k < nv; k++) {
      m.via.push(o);
      o = mez([...o]);
    }
    m.fina = o;
    m.via.push(o);
    m.act = Math.floor(rnd(n));
    m.res = 0;
    m.tr = 0;
    m.co = mez([...FIB]);
    m.dv = m.fil.map(() => m.via.map(() => [rnd(0.3, -0.3), rnd(0.18, -0.18)]));
    m.pic = 0;
  },
  pto(m, f, t) {
    const [x, y, w, h] = m.z,
      L = m.via.length - 1,
      a = W > H,
      k = Math.min(L - 1, Math.floor(t * L)),
      q = t * L - k,
      p = i => {
        const o = m.via[clamp(i, 0, L)],
          ex = i <= 0 || i >= L,
          s = (o[f] + 0.5) / m.n + (ex ? 0 : m.dv[f][i][0] / m.n),
          v = clamp(i, 0, L) / L + (ex ? 0 : m.dv[f][i][1] / L);
        return a ? [x + w * v, y + h * s] : [x + w * s, y + h * v];
      },
      b = p(k),
      c = p(k + 1),
      e = q * q * (3 - 2 * q);
    return a ? [lerp(b[0], c[0], q), lerp(b[1], c[1], e)] : [lerp(b[0], c[0], e), lerp(b[1], c[1], q)];
  },
  toca(m, x, y) {
    if (m.res || m.fin) return;
    let b = 0,
      bd = 1e9;
    m.fil.forEach(f => {
      const p = this.pto(m, f, 1),
        d = Math.hypot(p[0] - x, p[1] - y);
      if (d < bd) {
        bd = d;
        b = f;
      }
    });
    if (bd > 46 * m.u) return;
    m.elig = b;
    m.tr = 0;
    if (b === m.act) {
      m.res = 1;
      m.ok++;
      m.pts = m.ok;
      m.ale = 0.8;
      bien();
    } else {
      m.res = 2;
      m.t -= 5;
      m.pena = 0.8;
      mal();
    }
  },
  up(m, dt) {
    if (m.res) {
      m.tr += dt * 1.1;
      if (m.tr > 1.5) {
        m.r++;
        if (m.ok >= m.meta) m.t = 0;
        else this.ronda(m);
      }
    }
  },
  dr(m) {
    const u = m.u,
      a = W > H,
      k = 'fib' + m.r + W + 'x' + H + m.t0,
      o = pieza(k, () => {
        const c = document.createElement('canvas');
        c.width = W;
        c.height = H;
        const g = c.getContext('2d');
        const [x, y, w, h] = m.z;
        g.fillStyle = '#1a1438';
        g.fillRect(x - 12 * u, y - 14 * u, w + 24 * u, h + 28 * u);
        g.fillStyle = '#2b2256';
        g.fillRect(x - 10 * u, y - 12 * u, w + 20 * u, h + 24 * u);
        for (let i = 0; i < w / 14 / u; i++)
          for (let j = 0; j < h / 14 / u; j++) {
            g.fillStyle = '#352b66';
            g.fillRect(Math.round(x + i * 14 * u), Math.round(y + j * 14 * u), 2 * u, 2 * u);
          }
        const N = 90,
          q = (p, r, f) => {
            g.fillStyle = f;
            g.fillRect(Math.round(p[0] - r), Math.round(p[1] - r), Math.round(r * 2), Math.round(r * 2));
          };
        for (let s = 0; s < m.via.length - 1; s++)
          for (const f of mez([...m.fil])) {
            const co = m.d === 0 ? m.co[f % 6] : m.co[f % 2],
              t0 = s / (m.via.length - 1),
              P = [];
            for (let i = -4; i <= N + 4; i++) P.push(this.pto(m, f, clamp(t0 + i / N / (m.via.length - 1))));
            for (const p of P.slice(4, -4)) q(p, 5 * u, '#120c2c');
            for (const p of P) q(p, 3.5 * u, dk(co, 0.35));
            for (const p of P) q([p[0] + 0.8 * u, p[1] - 0.8 * u], 2.2 * u, co);
            for (const p of P) q([p[0] + 1.5 * u, p[1] - 1.5 * u], 0.7 * u, lite6(co, 0.55));
          }
        return c;
      });
    X.drawImage(o, 0, 0);
    const con = (p, on, f, s) => {
      const r = Math.round(13 * u),
        [x, y] = p.map(Math.round);
      R_('#120c2c', x - r - u, y - r - u, r * 2 + 2 * u, r * 2 + 2 * u);
      R_(on ? f : '#8f86b8', x - r, y - r, r * 2, r * 2);
      R_(on ? lite6(f, 0.4) : '#b9b0d8', x - r, y - r, r * 2, 3 * u);
      R_('#241a4a', x - 7 * u, y - 6 * u, 14 * u, 13 * u);
      R_(on ? '#fff' : '#4a3f78', x - 3 * u, y - 2 * u, 6 * u, 6 * u);
      if (s) rot(s, x, y + 4 * u, '#fff', u);
    };
    m.fil.forEach(f => {
      con(this.pto(m, f, 0), f === m.act && (m.res || Math.floor(T * 4) % 2), '#ff5a4a');
      const e = m.res && f === m.act;
      con(this.pto(m, f, 1), e || (m.res === 2 && f === m.elig), e ? '#4ac46a' : '#e0463f');
    });
    if (m.act >= 0) {
      const p = this.pto(m, m.act, 0);
      halo(p[0], p[1], 26 * u, '#ff5a4a', 0.4);
      if (!m.res)
        for (let i = 0; i < 4; i++) {
          const q = this.pto(m, m.act, 0.035 + ((T * 0.12 + i * 0.03) % 0.12));
          disco('#ff8a7a', q[0], q[1], 3.4 * u);
        }
    }
    if (m.res) {
      for (let i = 0; i < 60; i++) {
        const t = i / 60;
        if (t > m.tr) break;
        const p = this.pto(m, m.act, t);
        disco(i % 2 ? '#ffd0c8' : '#ff6a5a', p[0], p[1], 3.6 * u);
      }
    }
  },
  txt: m => `${m.ok} de ${m.meta}`,
  est: m => (m.ok >= 6 ? 3 : m.ok >= 4 ? 2 : m.ok >= 2 ? 1 : 0),
};

/* ---- 4. ordenar la bodega ---- */
const TB = ['#d9a063', '#3fa7a0', '#d2604a', '#7f8fd6', '#f0cb55'];
function faltan(E) {
  let n = 0;
  for (const p of E) for (let i = 1; i < p.length; i++) if (p[i] !== p[i - 1]) n++;
  return n;
}
function mueve(E, a, b, A) {
  const p = E[a],
    q = E[b];
  if (a === b || !p.length || q.length >= A) return 0;
  const c = p[p.length - 1];
  if (q.length && q[q.length - 1] !== c) return 0;
  let n = 0;
  while (p.length && p[p.length - 1] === c && q.length < A) {
    q.push(p.pop());
    n++;
  }
  return n;
}
const orden = (E, A) => E.every(p => !p.length || (p.length === A && p.every(v => v === p[0])));
/* busca una solucion para no repartir algo imposible y para saber cuantos pasos son buenos */
function resuelve(E0, A, tope = 9000) {
  const cl = E =>
      E.map(p => p.join(''))
        .sort()
        .join('|'),
    vis = new Set([cl(E0)]),
    col = [];
  const mete = (E, g) => {
    const f = g + faltan(E);
    (col[f] = col[f] || []).push([E, g]);
  };
  mete(E0, 0);
  let k = 0;
  for (let f = 0; f < 80; f++) {
    while (col[f] && col[f].length) {
      const [E, g] = col[f].pop();
      if (orden(E, A)) return g;
      if (++k > tope) return 0;
      for (let a = 0; a < E.length; a++)
        for (let b = 0; b < E.length; b++) {
          if (!E[b].length && E[a].every(v => v === E[a][0])) continue;
          const N = E.map(p => [...p]);
          if (!mueve(N, a, b, A)) continue;
          const c = cl(N);
          if (!vis.has(c)) {
            vis.add(c);
            mete(N, g + 1);
          }
        }
    }
  }
  return 0;
}
const jBodega = {
  n: 'Ordenar la bodega',
  p: 'Deja cada repisa con cajas de un solo color. Toca una repisa y luego otra.',
  t: [150, 120, 110],
  lz: 1,
  ic: '#d9a063',
  ini(m) {
    const c = (m.nc = [3, 4, 5][m.d]),
      A = (m.A = 4);
    for (let k = 0; k < 30; k++) {
      const b = mez(Array.from({ length: c * A }, (_, i) => i % c));
      m.E = Array.from({ length: c + 2 }, (_, i) => (i < c ? b.slice(i * A, i * A + A) : []));
      m.par = resuelve(m.E, A);
      if (m.par > c) break;
    }
    if (!m.par) m.par = c * 4;
    m.sel = -1;
    m.mv = 0;
    m.hist = [];
    m.an = [];
    const d = cel(
      'button',
      'Deshacer',
      () => {
        const h = m.hist.pop();
        if (h && !m.fin) {
          m.E = h;
          m.mv++;
          m.sel = -1;
          beep(300, 0.08);
        }
      },
      'alt',
    );
    $('mg').replaceChildren(d);
  },
  geo(m, i) {
    const [x, y, w, h] = m.z,
      n = m.E.length,
      f = W > H ? 1 : n > 5 ? 2 : n > 4 ? 2 : 1,
      pc = Math.ceil(n / f),
      c = i % pc,
      r = Math.floor(i / pc),
      en = r === f - 1 ? n - pc * (f - 1) : pc,
      cw = Math.min(w / pc, (h / f) * 0.62),
      x0 = x + (w - cw * en) / 2;
    return { x: x0 + cw * (c + 0.5), yb: y + (h * (r + 1)) / f - 10 * m.u, cw, b: Math.min(cw * 0.66, (h / f - 34 * m.u) / (m.A * 0.86 + 0.6)) };
  },
  toca(m, x, y) {
    if (m.fin || m.gano) return;
    for (let i = 0; i < m.E.length; i++) {
      const g = this.geo(m, i),
        h = g.b * (m.A * 0.8 + 1);
      if (Math.abs(x - g.x) < g.cw / 2 && y < g.yb + 12 * m.u && y > g.yb - h) {
        if (m.sel < 0) {
          if (m.E[i].length) {
            m.sel = i;
            beep(420, 0.05);
          }
        } else if (m.sel === i) {
          m.sel = -1;
          beep(300, 0.05);
        } else {
          const ant = m.E.map(p => [...p]);
          if (mueve(m.E, m.sel, i, m.A)) {
            m.hist.push(ant);
            m.mv++;
            m.sel = -1;
            beep(170, 0.08, 'square', 0.07, 120);
            beep(560, 0.08, 'square', 0.04, 700, 0.04);
            const p = m.E[i];
            if (p.length === m.A && p.every(v => v === p[0])) {
              m.ale = 0.8;
              bien();
            }
            if (orden(m.E, m.A)) {
              m.gano = 1;
              m.sal = 1.2;
            }
          } else if (m.E[i].length) {
            m.sel = i;
            beep(420, 0.05);
          } else {
            m.sel = -1;
            mal();
          }
        }
        return;
      }
    }
  },
  up(m, dt) {
    m.pts = m.mv;
    if (m.gano && (m.sal -= dt) <= 0) m.t = 0;
  },
  dr(m) {
    const u = m.u;
    m.E.forEach((p, i) => {
      const g = this.geo(m, i),
        b = g.b,
        al = b * 0.8,
        h = al * m.A + b * 0.5,
        w = b * 1.32,
        x = g.x,
        y = g.yb,
        se = m.sel === i,
        ll = p.length === m.A && p.every(v => v === p[0]);
      const o = pieza('rep' + b.toFixed(1) + m.A, () =>
        hornear(Math.ceil(w + b * 0.5), Math.ceil(h + b * 0.75), b / 20, (((w + b * 0.5) / 2) * 20) / b, ((h + b * 0.42) * 20) / b, q =>
          esculpe(
            q,
            [
              Gr(0, '#5a4d92', [Bx(0, (h * 10) / b, -11, (w * 10) / b, (h * 10) / b, 1)], { id: 1 }),
              ...[-1, 1].map(s => Gr(0, '#c9833f', [Bx((s * w * 10) / b, (h * 10) / b, 0, 1.5, (h * 10) / b + 1, 10)], { id: 2 })),
              Gr(0, '#e09a50', [Bx(0, -1, 0, (w * 10) / b + 2, 1.5, 11)], { id: 3 }),
            ],
            0,
            { pit: 0.3 },
          ),
        ),
      );
      X.fillStyle = 'rgba(14,8,44,.4)';
      X.fillRect(Math.round(x - w / 2 - 2 * u), Math.round(y), Math.round(w + 8 * u), Math.round(5 * u));
      pon(o, x - (w + b * 0.5) / 2, y - h - b * 0.42);
      p.forEach((c, j) => {
        let k = 1;
        for (let z = j + 1; z < p.length; z++) if (p[z] !== c) k = 0;
        const sube = se && k && p.slice(j).every(v => v === c) ? b * 0.32 + Math.sin(T * 8) * 2 * u : 0,
          o = pieza('bod' + c + b.toFixed(1), () =>
            hornear(Math.ceil(b * 1.15), Math.ceil(b * 1.3), b / 20, 11.5, 23.5, q =>
              esculpe(
                q,
                [
                  Gr(
                    0,
                    (a, e, d, n) => {
                      if (n[1] > 0.7 && Math.abs(a) < 2.3) return lite6(TB[c], 0.55);
                      if (n[2] > 0.7) {
                        if (e > 14 && Math.abs(a) < 2.3) return lite6(TB[c], 0.55);
                        const v = e - 7,
                          r = Math.hypot(a, v);
                        if (
                          [
                            r < 3.6,
                            Math.abs(a) + Math.abs(v) < 4.6 && Math.abs(a) + Math.abs(v) > 2,
                            Math.abs(a) < 4 && Math.abs(v) < 1.5,
                            (Math.abs(a) < 1.5 && Math.abs(v) < 4) || (Math.abs(v) < 1.5 && Math.abs(a) < 4),
                            v > -3.5 && Math.abs(a) < (3.5 - v) * 0.6 && v < 3.5,
                          ][c]
                        )
                          return dk(TB[c], 0.55);
                      }
                      return TB[c];
                    },
                    [Bx(0, 7.6, 0, 9.2, 7.6, 8)],
                    { id: 1 },
                  ),
                ],
                0,
                { pit: 0.3 },
              ),
            ),
          );
        pon(o, x - b * 0.575, y - j * al - b * 1.175 - sube);
      });
      if (ll) {
        const q = 1 + (Math.floor(T * 3) % 2);
        rot('¡OK!', x, y - h - b * 0.2, '#8fe08a', Math.max(1, Math.round(u)));
      }
      if (se) {
        X.fillStyle = '#ffe08a';
        const q = Math.round(4 * u);
        X.fillRect(Math.round(x - q), Math.round(y + 8 * u), q * 2, Math.round(3 * u));
      }
    });
  },
  txt: m => `${m.mv} movimientos`,
  est: m => (!m.gano ? 0 : m.mv <= m.par * 1.25 + 1 ? 3 : m.mv <= m.par * 1.8 + 2 ? 2 : 1),
};

/* ---- 5. un baño libre ---- */
const jBano = {
  n: 'Un baño disponible',
  p: 'La luz verde dice libre. Toca esa puerta y corre antes de que te la ganen.',
  t: [75, 65, 55],
  lz: 1,
  ic: '#4aa55a',
  ini(m) {
    m.ok = 0;
    m.meta = 3;
    m.rival = 0;
    this.ronda(m);
  },
  ronda(m) {
    m.pu = Array.from({ length: 6 }, (_, i) => ({ e: 'oc', t: rnd(9, 3.5), i }));
    m.pu[Math.floor(rnd(6))].e = 'as';
    m.x = 0.08;
    m.pi = 0;
    m.dest = -1;
    m.rut = [];
    m.nx = 1.4;
    m.ent = 0;
    m.wk = 0;
    m.f = 1;
    m.rival = 0;
  },
  /* dos pisos y una escalera al medio */
  px: i => [0.17, 0.42, 0.83][i % 3],
  toca(m, x, y) {
    if (m.ent || m.fin) return;
    const [X0, Y0, w, h] = m.z;
    let b = -1,
      bd = 1e9;
    for (let i = 0; i < 6; i++) {
      const dx = x - (X0 + w * this.px(i)),
        dy = y - (Y0 + h * (i < 3 ? 0.97 : 0.46) - h * 0.17),
        d = Math.hypot(dx, dy);
      if (d < bd) {
        bd = d;
        b = i;
      }
    }
    if (bd > h * 0.27) return;
    const p = m.pu[b];
    if (p.e === 'as') {
      m.av = ['En aseo', b, 1];
      beep(240, 0.1);
      return;
    }
    m.dest = b;
    const pi = b < 3 ? 0 : 1;
    m.rut =
      pi === m.pi && m.y === undefined
        ? [[this.px(b), pi]]
        : [
            [0.625, m.pi],
            [0.625, pi],
            [this.px(b), pi],
          ];
    beep(480, 0.06);
  },
  up(m, dt) {
    const V = [0.56, 0.5, 0.47][m.d],
      lib = [4.6, 3.7, 2.8][m.d];
    if (m.av && (m.av[2] -= dt) <= 0) m.av = 0;
    m.nx -= dt;
    for (const p of m.pu) {
      if (p.e === 'as') continue;
      p.t -= dt;
      if (p.e === 'oc' && p.t <= 0) {
        if (m.pu.some(q => q.e === 'li' || q.e === 'av')) {
          p.t = rnd(1.8, 0.8);
        } else {
          p.e = 'av';
          p.t = 1.2;
          beep(1400, 0.5, 'sawtooth', 0.018, 300);
        }
      } else if (p.e === 'av' && p.t <= 0) {
        p.e = 'li';
        p.t = lib;
        beep(880, 0.08, 'square', 0.05, 1100);
      } else if (p.e === 'li' && p.t <= 0) {
        p.e = 'oc';
        p.t = rnd(9, 5);
        m.rival = 0;
        beep(260, 0.12, 'square', 0.05, 200);
        m.av = ['¡Ocupado!', p.i, 1];
      }
      if (p.e === 'li' && p.t < 1.3 && !m.rival) m.rival = { i: p.i, q: mez([0, 1, 2, 3].filter(k => k !== G.con))[0] };
    }
    if (m.ent) {
      m.ent -= dt;
      if (m.ent <= 0) {
        m.ok++;
        m.pts = m.ok;
        if (m.ok >= m.meta) m.t = 0;
        else this.ronda(m);
      }
      return;
    }
    let d = V * dt;
    while (d > 0 && m.rut.length) {
      const [tx, tp] = m.rut[0];
      if (tp !== m.pi) {
        m.y = (m.y || 0) + d * 1.25;
        m.wk += d * 26;
        if (m.y >= 1) {
          m.pi = tp;
          m.y = undefined;
          m.rut.shift();
        }
        d = 0;
        break;
      }
      const q = tx - m.x;
      if (q) m.f = Math.sign(q);
      if (Math.abs(q) <= d) {
        m.x = tx;
        d -= Math.abs(q);
        m.rut.shift();
      } else {
        m.x += Math.sign(q) * d;
        m.wk += d * 40;
        d = 0;
      }
    }
    if (m.dest >= 0 && !m.rut.length) {
      const p = m.pu[m.dest];
      if (p.e === 'li') {
        m.ent = 1.3;
        m.ale = 1.3;
        p.e = 'yo';
        m.rival = 0;
        bien();
        beep(1200, 0.7, 'sawtooth', 0.03, 200, 0.5);
      } else if (p.e !== 'av') {
        m.dest = -1;
        m.pena = 0.7;
        m.t -= 2;
        m.av = ['¡Ocupado!', p.i, 1.2];
        mal();
      }
    }
  },
  dr(m) {
    const [x, y, w, h] = m.z,
      u = m.u,
      fh = h * 0.5,
      al = fh * 0.66,
      pw = al * 0.5,
      s = Math.round(((al * 0.82) / 125) * 50) / 50;
    const o = pieza('ban' + W + 'x' + H, () => {
      const c = document.createElement('canvas');
      c.width = W;
      c.height = H;
      const g = c.getContext('2d'),
        R2 = (f, a, b, d, e) => {
          g.fillStyle = f;
          g.fillRect(Math.round(a), Math.round(b), Math.round(d), Math.round(e));
        };
      R2('#120c2c', x - 6 * u, y - 6 * u, w + 12 * u, h + 12 * u);
      for (const p of [0, 1]) {
        const b = y + h - p * fh * 1.02,
          t = b - fh + (p ? 0 : 4 * u);
        R2('#5f8f9a', x, t, w, fh);
        R2('#6fa3ac', x, t, w, fh * 0.5);
        const z = Math.round(11 * u);
        for (let i = 0; i < w / z; i++)
          for (let j = 0; j < (fh * 0.5) / z; j++) {
            R2((i + j) % 2 ? '#bcdcdc' : '#a5cbce', x + i * z, t + fh * 0.46 + j * z, Math.min(z - u, x + w - x - i * z), z - u);
          }
        R2('#3a2f63', x, b - fh * 0.06, w, fh * 0.06);
        R2('#8a7fc0', x, b - fh * 0.06, w, 2 * u);
        R2('#2c2350', x, t, w, 4 * u);
      }
      const ex = x + w * 0.625,
        eb = y + h - fh * 0.03;
      for (const q of [-1, 1]) R2('#c9833f', ex + q * 13 * u - 2 * u, eb - fh * 1.02, 4 * u, fh * 1.02);
      for (let i = 1; i < 14; i++) R2('#e9ab62', ex - 13 * u, eb - (i * fh * 1.02) / 14, 26 * u, 3 * u);
      return c;
    });
    X.drawImage(o, 0, 0);
    const suelo = p => y + h - p * fh * 1.02 - fh * 0.03;
    for (const p of m.pu) {
      const cx = x + w * this.px(p.i),
        b = suelo(p.i < 3 ? 0 : 1) - fh * 0.03,
        ab = p.e === 'li' || (p.e === 'yo' && m.ent > 1),
        d = pieza('pta' + ab + al.toFixed(0), () =>
          hornear(
            Math.ceil(pw * 1.5),
            Math.ceil(al * 1.2),
            al / 100,
            (pw * 0.75 * 100) / al,
            112,
            q =>
              esculpe(
                q,
                [
                  Gr(0, '#7a5a48', [Bx(0, 49, -4, 27, 50, 2)], { id: 1 }),
                  Gr(0, ab ? '#fff0c0' : '#2a1f4a', [Bx(0, 46, -3, 22, 46, 2)], { id: 2, luz: ab ? 1 : 0 }),
                  ab
                    ? Gr(FR(-22, 46, 0, 0, -1.15, 0), '#c98a52', [Bx(21, 0, 0, 21, 46, 1.5)], { id: 3 })
                    : Gr(
                        0,
                        (a, e, z) =>
                          Math.abs(a) < 15 &&
                          ((e > 54 && e < 82) || (e > 12 && e < 44)) &&
                          !(Math.abs(a) < 12.5 && ((e > 57 && e < 79) || (e > 15 && e < 41)))
                            ? '#8a5432'
                            : '#c98a52',
                        [Bx(0, 46, 0, 21, 46, 1.8)],
                        { id: 3 },
                      ),
                  ...(ab ? [] : [Gr(0, '#ffd35a', [El(15, 46, 3, 2.5, 2.5, 2.5)], { id: 4, g: 1 })]),
                ],
                0,
                { pit: 0.08 },
              ),
            '#1a1030',
            2,
          ),
        );
      pon(d, cx - pw * 0.75, b - al * 1.12);
      const lu = p.e === 'li' ? '#5fe07a' : p.e === 'av' ? (Math.floor(T * 8) % 2 ? '#ffd35a' : '#6a5a30') : p.e === 'as' ? '#ffb03a' : '#ff4a4a',
        ly = b - al * 1.14;
      R_('#1a1030', cx - 19 * u, ly - 8 * u, 38 * u, 14 * u);
      R_('#33285f', cx - 18 * u, ly - 7 * u, 36 * u, 12 * u);
      disco(lu, cx - 10 * u, ly - u, 4 * u);
      rot('WC', cx + 7 * u, ly + 3 * u, '#fff', Math.max(1, Math.round(u * 0.8)));
      if (p.e === 'li') halo(cx - 10 * u, ly - u, 14 * u, '#5fe07a', 0.4);
      if (p.e === 'as') {
        const q = al * 0.2;
        for (let i = 0; i < 5; i++)
          R_(i % 2 ? '#fff6ee' : '#ff8a3a', cx - (q * 0.12 + q * 0.1 * i) * 1.3, b - q * 1.5 + q * 0.3 * i, (q * 0.24 + q * 0.2 * i) * 1.3, q * 0.3);
        R_('#c9602a', cx - q * 0.8, b, q * 1.6, 3 * u);
      }
      if (p.e === 'av') rot('¡Shhh!', cx, b - al * 0.5, '#8fd8ff', Math.max(1, Math.round(u)));
      if (p.e === 'li') {
        const f = p.t / [4.6, 3.7, 2.8][m.d];
        R_('#1a1030', cx - pw * 0.5, b + 3 * u, pw, 5 * u);
        R_(f > 0.4 ? '#5fe07a' : '#ffc93d', cx - pw * 0.5 + u, b + 4 * u, (pw - 2 * u) * f, 3 * u);
      }
      if (m.av && m.av[1] === p.i) rot(m.av[0], clamp(cx, x + 40 * u, x + w - 40 * u), b - al * 0.55, '#ffb0b8', Math.max(1, Math.round(u)));
    }
    const g = m.rival;
    if (g) {
      const p = m.pu[g.i],
        f = clamp(1 - p.t / 1.3),
        cx = x + w * this.px(g.i),
        de = g.i % 3 === 2 ? 1 : -1;
      gente(lerp(cx + de * w * 0.34, cx, f), suelo(g.i < 3 ? 0 : 1) + fh * 0.02, s, EQUIPO[g.q], { face: -de, mv: 1, walk: T * 15, noShadow: 1 });
    }
    if (!m.ent || m.ent > 1) {
      const yy = suelo(m.pi) + (m.y ? (m.rut[0][1] > m.pi ? -1 : 1) * m.y * fh * 1.02 : 0) + fh * 0.02,
        mv = m.rut.length ? 1 : 0,
        ap = m.t < m.tm * 0.3;
      gente(x + w * m.x, yy, s, me(), {
        face: m.f,
        mv,
        walk: m.wk,
        up: m.y ? 1 : 0,
        hug: !mv ? 1 : 0,
        eyes: ap ? 'sq' : 0,
        mouth: ap ? 'grr' : 0,
        noShadow: 1,
      });
    } else if (Math.floor(T * 6) % 2)
      rot('¡AHHH!', x + w * this.px(m.dest), suelo(m.dest < 3 ? 0 : 1) - al * 0.6, '#ffe08a', Math.max(1, Math.round(u)));
  },
  txt: m => `${m.ok} de ${m.meta}`,
  est: m => Math.min(3, m.ok),
};
const JUEGOS = [
  ['tickets', jTickets],
  ['sla', jSla],
  ['fibras', jFibras],
  ['bodega', jBodega],
  ['bano', jBano],
];

/* ---- lista de tareas ---- */
const estre = () => JUEGOS.reduce((a, [k]) => a + ((G.mini || {})[k] || 0), 0),
  hechos = () => JUEGOS.filter(([k]) => k in (G.mini || {})).length;
function limpiaMini() {
  M = null;
  show('mini', 0);
}
function turno(pr = 0) {
  Pr = pr;
  mode = 'mini';
  M = null;
  clearKeys();
  motor(0);
  for (const i of ['hud', 'keys', 'bcar', 'say', 'card', 'make', 'par', 'intro']) show(i, 0);
  if (!G.mini || pr === 2) G.mini = {};
  Musica.toca('turno');
  lista();
}
function lista() {
  M = null;
  mode = 'mini';
  $('mini').className = 'lista';
  show('mini', 1);
  $('mn').textContent = Pr ? 'Minijuegos' : 'Turno en el observatorio';
  $('mp').textContent = '';
  show('mb', 0);
  show('mx', 0);
  const n = estre(),
    g = $('mg'),
    l = cel('div', undefined, 0, 'tareas');
  for (const [k, j] of JUEGOS) {
    const e = cel('button', undefined, () => abre(k, j));
    e.innerHTML = '<em></em><b></b><span class="es"></span>';
    e.children[0].style.background = j.ic;
    e.children[0].innerHTML = ICM[k];
    e.children[1].textContent = j.n;
    e.children[2].innerHTML = estr((G.mini || {})[k] || 0);
    e.children[2].setAttribute('aria-label', ((G.mini || {})[k] || 0) + ' de 3 estrellas');
    l.append(e);
  }
  const p = cel(
    'p',
    Pr
      ? 'Practica los que quieras. Aquí no cuenta el sueldo.'
      : n
        ? `Llevas ${n} de 15 estrellas. Cada una suma 1% a tu sueldo.`
        : 'Haz las tareas que quieras. Cada estrella suma 1% a tu sueldo.',
  );
  g.replaceChildren(
    p,
    l,
    cel(
      'button',
      Pr ? 'Volver al inicio' : 'Terminar el turno',
      () => {
        limpiaMini();
        if (Pr) intro();
        else {
          G.stage = 3;
          fin();
        }
      },
      'go',
    ),
  );
  g.lastChild.focus({ preventScroll: true });
}
const ICM = Object.fromEntries(
  Object.entries({
    tickets: '<path d="M3 7h18v4a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4zM14 7v11"/>',
    sla: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>',
    fibras: '<path d="M5 3v4c0 6 14 4 14 10v4M19 3v4c0 6-14 4-14 10v4"/>',
    bodega: '<path d="M3 3h8v8H3zM13 3h8v8h-8zM3 13h8v8H3zM13 13h8v8h-8z"/>',
    bano: '<path d="M6 21V3h12v18M3 21h18M15 12h.01"/>',
  }).map(([k, v]) => [k, `<svg viewBox="0 0 24 24" aria-hidden="true">${v}</svg>`]),
);
function abre(k, j) {
  $('mini').className = j.lz ? 'lienzo' : 'panel';
  M = { id: k, j, d: nivM(), pts: 0, ale: 0, pena: 0, fin: 0, ini: 0, t0: Math.floor(rnd(1e6)) };
  M.t = M.tm = j.t[M.d];
  show('mb', 1);
  show('mx', 1);
  $('mn').textContent = j.n;
  $('mp').textContent = '';
  const m = M;
  $('mg').replaceChildren(
    ficha(j.n, j.p, 0, [
      [
        'Empezar',
        () => {
          $('mg').replaceChildren();
          m.ini = 1;
          j.ini(m);
          beep(660, 0.1);
        },
      ],
    ]),
  );
}
const ficha = (t, p, e, b) => {
  const c = cel('div', undefined, 0, 'ficha');
  c.append(cel('h2', t));
  if (e !== 0) {
    const s = cel('div', undefined, 0, 'es gr');
    s.innerHTML = estr(e - 1);
    s.setAttribute('aria-label', e - 1 + ' de 3 estrellas');
    c.append(s);
  }
  c.append(cel('p', p));
  const f = cel('div', undefined, 0, 'pie2');
  b.forEach(([x, g], i) => f.append(cel('button', x, g, i ? 'alt' : 'go')));
  c.append(f);
  setTimeout(() => f.firstChild.focus({ preventScroll: true }), 0);
  return c;
};
function acaba() {
  const m = M,
    e = m.j.est(m),
    k = m.id;
  m.fin = 1;
  G.mini = G.mini || {};
  G.mini[k] = Math.max(G.mini[k] || 0, e);
  if (!Pr) guarda(3);
  (e ? [523, 659, 784, 1047].slice(0, e + 1) : [330, 262]).forEach((f, i) => beep(f, 0.14, 'square', 0.06, f, i * 0.1));
  m.ale = e ? 9 : 0;
  m.pena = e ? 0 : 9;
  $('mg').replaceChildren(
    ficha(['No alcanzó', '¡Bien!', '¡Muy bien!', '¡Perfecto!'][e], m.j.txt(m), e + 1, [
      [e < 3 ? 'Otra vez' : 'Seguir', () => (e < 3 ? abre(k, m.j) : lista())],
      e < 3 ? ['Seguir', lista] : ['Otra vez', () => abre(k, m.j)],
    ]),
  );
  $('mini').className = m.j.lz ? 'lienzo' : 'panel';
}
function upMini(dt) {
  const m = M;
  if (!m || !m.ini) return;
  m.ale -= dt;
  m.pena -= dt;
  if (m.fin) return;
  medMini(m);
  m.t -= dt;
  m.j.up(m, dt);
  if (M !== m) return;
  $('mb').firstChild.style.width = clamp(m.t / m.tm) * 100 + '%';
  $('mb').classList.toggle('poco', m.t < 10);
  const x = m.j.txt(m);
  if ($('mp').textContent !== x) $('mp').textContent = x;
  if (m.t <= 0) acaba();
}
function medMini(m) {
  const u = (m.u = W / innerWidth),
    a = W > H,
    t = 78 * u;
  m.z =
    m.j === jFibras
      ? a
        ? [W * 0.14, t + 16 * u, W * 0.72, H - t - 40 * u]
        : [30 * u, t + 40 * u, W - 60 * u, H - t - 110 * u]
      : m.j === jBodega
        ? [14 * u, t + (a ? 0 : 20 * u), W - 28 * u - (a ? 130 * u : 0), H - t - (a ? 16 : 110) * u]
        : (() => {
            const w = Math.min(W - 24 * u, (H - t - 20 * u) * 1.5),
              h = Math.min(H - t - 40 * u, w * 1.25);
            return [(W - w) / 2, t + (H - t - h) / 2, w, h];
          })();
}
function tocaMini(e) {
  const m = M;
  if (!m || !m.ini || m.fin || !m.j.toca) return;
  medMini(m);
  m.j.toca(m, ...sitio(e));
}
/* sala de control de fondo */
function sala(aw, ah) {
  const u = W / innerWidth,
    k = 'sala' + aw + 'x' + ah;
  return pieza(k, () => {
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const g = c.getContext('2d'),
      R2 = (f, a, b, d, e) => {
        g.fillStyle = f;
        g.fillRect(Math.round(a), Math.round(b), Math.round(d), Math.round(e));
      },
      q = Math.max(1, Math.round(2 * u));
    R2('#3a2f6e', 0, 0, W, H);
    for (let i = 0; i < aw / (26 * u); i++) {
      R2('#443882', i * 26 * u, 0, 13 * u, ah);
    }
    const pi = ah - Math.max(24 * u, ah * 0.16);
    R2('#2a2152', 0, pi, W, H);
    for (let y = pi; y < ah; y += 5 * u) R2('#33295f', 0, y, W, 2 * u);
    R2('#1a1438', 0, pi - 3 * u, W, 3 * u);
    /* ventana con el cerro */
    const vx = aw * 0.3,
      vw = aw * 0.42,
      vy = Math.min(ah * 0.17, 40 * u),
      vh = Math.max(40 * u, pi * 0.55 - vy * 0.3);
    R2('#1a1438', vx - 5 * u, vy - 5 * u, vw + 10 * u, vh + 10 * u);
    for (let y = 0; y < vh; y += q)
      R2(['#5b7fd0', '#7f9fe0', '#b0b8ea', '#e8c0c8', '#ffd0a0'][Math.min(4, Math.floor((y / vh) * 5 + ((y / q) & 1) * 0.4))], vx, vy + y, vw, q);
    g.save();
    g.beginPath();
    g.rect(vx, vy, vw, vh);
    g.clip();
    for (let x = 0; x < vw; x += q) {
      const h1 = vh * (0.24 + vr((x / vw) * 5, 2) * 0.3),
        h2 = vh * (0.1 + vr(Math.min(0.82, x / vw) * 4 + 9, 5) * 0.24 + 0.22 * ease(0.5, 0.68, x / vw));
      R2('#8d78b8', vx + x, vy + vh - h1, q, h1);
      R2('#6a4f8a', vx + x, vy + vh - h2, q, h2);
    }
    {
      const z = vh / 190,
        o = hornear(Math.ceil(150 * z), Math.ceil(100 * z), z, 78, 84, q2 => dome(q2, 0, 0, 1, 1));
      g.drawImage(o, Math.round(vx + vw * 0.82 - 78 * z), Math.round(vy + vh * (1 - (0.1 + vr(0.82 * 4 + 9, 5) * 0.24 + 0.22)) + 3 * z - 84 * z));
    }
    g.restore();
    R2('#cfc6ec', vx - 2 * u, vy - 2 * u, vw + 4 * u, 2 * u);
    R2('#8a7fc0', vx + vw / 2 - u, vy, 2 * u, vh);
    R2('#a79cc4', vx - 6 * u, vy + vh + 2 * u, vw + 12 * u, 5 * u);
    /* rack y escritorio esculpidos */
    const z = Math.min(1.3 * u, ah / 235),
      rk = hornear(
        Math.ceil(90 * z),
        Math.ceil(170 * z),
        z,
        45,
        160,
        o =>
          esculpe(
            o,
            [
              Gr(
                0,
                (x, y, zz, n) => (n[2] > 0.6 && Math.abs(x) < 24 && y > 8 ? (y % 13 < 2 ? '#241d44' : '#3f3a66') : '#5a5488'),
                [Bx(0, 72, 0, 30, 72, 18)],
                { id: 1, g: 0.2 },
              ),
            ],
            gr(22),
            { pit: 0.14 },
          ),
        '#1a1030',
        2,
      );
    g.drawImage(rk, Math.round(aw * 0.1 - 45 * z), Math.round(pi + 12 * u - 160 * z));
    const mo = x => [
        Gr(FR(x, 58, -4, 0, -x * 0.006, 0), '#2f2950', [Bx(0, 17, 0, 24, 16, 2.5)], { id: 20 + (x > 0 ? 1 : 0) }),
        Gr(
          FR(x, 58, -4, 0, -x * 0.006, 0),
          (a, b2) => (b2 < 17 + Math.sin(a * 0.4) * 5 + Math.sin(a * 0.9) * 3 ? '#3fa7d0' : '#234a78'),
          [Bx(0, 17, 2, 21, 13, 1)],
          { id: 30 + (x > 0 ? 1 : 0), luz: 1 },
        ),
        Gr(0, '#2f2950', [Bx(x, 53, -4, 4, 5, 3)], { id: 24 }),
      ],
      es = hornear(
        Math.ceil(210 * z),
        Math.ceil(130 * z),
        z,
        105,
        115,
        o =>
          esculpe(
            o,
            [
              Gr(0, '#c98a52', [Bx(0, 48, 0, 72, 3, 20)], { id: 1 }),
              Gr(0, '#8a5a3a', [Bx(-62, 22, 0, 4, 23, 17), Bx(62, 22, 0, 4, 23, 17)], { id: 2 }),
              ...mo(-28),
              ...mo(28),
              Gr(0, '#e9e4f2', [Bx(-2, 52, 13, 18, 1.2, 6)], { id: 5 }),
              Gr(0, '#ff7259', [Ca([46, 52, 10], [46, 60, 10], 4.5)], { id: 6 }),
            ],
            gr(-12),
            { pit: 0.24 },
          ),
        '#1a1030',
        2,
      );
    g.drawImage(es, Math.round(aw * 0.79 - 105 * z), Math.round(pi + 14 * u - 115 * z));
    return c;
  });
}
function drMini() {
  const m = M,
    jugando = m && m.ini && m.j.lz,
    side = innerWidth > innerHeight,
    r = $('mg').getBoundingClientRect(),
    aw = side && !jugando && !(m && m.j.lz) ? Math.round(clamp(r.left / innerWidth, 0.3, 1) * W) : W,
    ah = side || jugando || (m && m.j.lz) ? H : Math.round(clamp((r.top + 8) / innerHeight, 0.25, 1) * H),
    u = W / innerWidth;
  pon(sala(aw, ah), 0, 0);
  if (jugando) {
    X.globalAlpha = 0.6;
    R_('#1a1438', 0, 0, W, H);
    X.globalAlpha = 1;
    medMini(m);
    m.j.dr(m);
    return;
  }
  const pi = ah - Math.max(24 * u, ah * 0.16),
    z = Math.min(1.3 * u, ah / 235);
  for (let i = 0; i < 9; i++)
    if (Math.floor(T * 3 + i * 1.7) % 3)
      R_(i % 4 ? '#5fe07a' : '#ffc93d', aw * 0.1 - (14 - ((i * 7) % 26)) * z, pi + 12 * u - (28 + i * 13) * z, 3 * u, 2 * u);
  const s = Math.round(Math.min(u * 1.3, ah / 230, aw / 240) * 20) / 20,
    y = pi + 16 * u,
    al = m && m.ale > 0,
    pe = m && m.pena > 0;
  if (eq()) gente(aw * 0.32, y, s, eq(), { face: 1, ph: 1, up: al ? 1 : 0, eyes: pe ? 'ouch' : 0 });
  gente(aw * (eq() ? 0.54 : 0.45), y + 3 * u, s, me(), {
    face: eq() && !m ? -1 : 1,
    up: al ? 1 : 0,
    eyes: pe ? 'ouch' : 0,
    mouth: pe ? 'o' : 0,
    hug: pe ? 1 : 0,
  });
}
