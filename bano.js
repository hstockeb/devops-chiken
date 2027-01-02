/* Minijuego del baño: una pantalla de plataformas. El baño libre esta en el ultimo piso y una gallina gigante tira rollos de papel.
   Se mide en unidades propias: alto fijo de 240 y ancho segun la pantalla (M.w). y crece hacia abajo. */
'use strict';
const B_ALTO = 240,
  B_PISO = 38,
  B_ABRE = 20;
const joy = { x: 0, y: 0, s: 0 };
/* pisos 0 a 4 inclinados; el 5 es la repisa corta con el baño. Los pares ruedan a la izquierda y los impares a la derecha */
const bRueda = f => (f % 2 ? 1 : -1);
const bIni = (m, f) => (f === 5 ? m.w * 0.24 : f === 2 || f === 4 ? B_ABRE : 0);
const bFin = (m, f) => (f === 5 ? m.w * 0.72 : f % 2 ? m.w - B_ABRE : m.w);
const bY = (m, f, x) => 226 - f * B_PISO + (f === 5 ? 0 : -bRueda(f) * 3.5 * (1 - (2 * x) / m.w));
/* el señor del aseo: pequeño y calvo. Cierra el baño un rato, lo limpia y lo vuelve a abrir */
const ASEO = { who: 2, hair: 4, hc: 0, body: 1, skin: 1, coat: 2, ojo: 5, rop: 4, ext: 0 },
  B_PTA = 0.57;
const jBano = {
  n: 'Un baño libre',
  p: 'El único baño libre está en el último piso. Salta los rollos que tira la gallina y ojo: el señor del aseo lo cierra para limpiar.',
  t: [120, 100, 85],
  lz: 1,
  ic: '#4aa55a',
  ini(m) {
    const [, , w, h] = m.z || [0, 0, 1, 1];
    m.w = clamp((w / h) * B_ALTO, 180, 330);
    m.vid = [5, 5, 4][m.d];
    m.gol = 0;
    m.ok = 0;
    m.max = 0;
    /* escaleras: piso de abajo, x, rota (por las rotas solo bajan rollos) */
    m.es = [
      [0, 0.84],
      [0, 0.36, 1],
      [1, 0.16],
      [1, 0.56],
      [2, 0.84],
      [2, 0.42],
      [3, 0.16],
      [3, 0.6],
      [1, 0.78, 1],
      [3, 0.36, 1],
      [4, 0.45],
    ].map(([f, x, r]) => ({ f, x: x * m.w, r }));
    m.ro = [];
    m.tir = 1.6;
    m.pops = [];
    /* aspiradoras robot y piso mojado */
    m.rob = [[], [3], [1, 3]][m.d].map((f, i) => ({ f, x: m.w * (0.45 + 0.2 * i), d: 1 }));
    m.moj = [
      [2, 0.62],
      [4, 0.3],
    ]
      .slice(0, m.d ? 2 : 1)
      .map(([f, x]) => ({ f, x: x * m.w }));
    m.sop = { f: 1, x: m.w * 0.36, ya: 0 };
    m.as = { x: 0.67, c: 0, t: [7, 5, 4][m.d], ya: 0, bal: null, dice: 0 };
    m.arma = 0;
    m.sal = 0;
    m.p = { f: 0, x: m.w * 0.12, h: 0, vy: 0, c: 1, wk: 0, es: null, inv: 1.5, cae: 0 };
    joy.x = joy.y = joy.s = 0;
    this.mandos();
  },
  mandos() {
    const c = cel('div', undefined, 0, 'joy'),
      z = cel('div', undefined, 0, 'cruz'),
      b = cel('button', 'Saltar', 0, 'salta');
    z.setAttribute('role', 'group');
    z.setAttribute('aria-label', 'Moverse y usar escaleras');
    z.innerHTML = [
      [0, -1, 'M12 5l8 11H4z'],
      [-1, 0, 'M5 12l11-8v16z'],
      [1, 0, 'M19 12L8 4v16z'],
      [0, 1, 'M12 19L4 8h16z'],
    ]
      .map(
        ([x, y, d]) =>
          `<i data-d="${x},${y}" style="grid-area:${y + 2}/${x + 2}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg></i>`,
      )
      .join('');
    /* una sola cruz: se puede deslizar el pulgar sin levantarlo */
    const mira = e => {
      const r = z.getBoundingClientRect(),
        x = (e.clientX - r.left) / r.width - 0.5,
        y = (e.clientY - r.top) / r.height - 0.5,
        v = Math.abs(y) > Math.abs(x) * 1.05;
      if (Math.hypot(x, y) < 0.09) return bManda(0, 0);
      bManda(v ? 0 : Math.sign(x), v ? Math.sign(y) : 0);
    };
    z.onpointerdown = e => {
      e.preventDefault();
      audio();
      try {
        z.setPointerCapture(e.pointerId);
      } catch (_) {}
      z.ap = 1;
      mira(e);
    };
    z.onpointermove = e => z.ap && mira(e);
    z.onpointerup =
      z.onpointercancel =
      z.onlostpointercapture =
        () => {
          z.ap = 0;
          bManda(0, 0);
        };
    b.onpointerdown = e => {
      e.preventDefault();
      audio();
      joy.s = 0.14;
      b.classList.add('on');
    };
    b.onpointerup = b.onpointercancel = b.onpointerleave = () => b.classList.remove('on');
    z.oncontextmenu = b.oncontextmenu = e => e.preventDefault();
    c.append(z, b);
    $('mg').replaceChildren(c);
  },
  py: m => (m.p.es ? m.p.y : bY(m, m.p.f, m.p.x) - m.p.h),
  pop: (m, x, y, s, c) => m.pops.push({ x, y, s, c, t: 0 }),
  aseo(m, dt) {
    const a = m.as,
      p = m.p;
    a.t -= dt;
    a.dice -= dt;
    /* la primera vez que llegas arriba, siempre te lo cierra en la cara */
    if (p.f === 5 && !p.es && !a.ya) {
      a.ya = 1;
      if (!a.c) a.t = 0;
    }
    if (a.t <= 0) {
      a.c = a.c ? 0 : 1;
      a.t = a.c ? [3, 4, 5][m.d] : [7, 5.5, 4.5][m.d];
      if (p.f >= 4) {
        beep(a.c ? 300 : 880, 0.15, 'square', 0.06, a.c ? 160 : 1320);
        if (a.c) this.pop(m, m.w * B_PTA, 14, '¡UN MOMENTITO!', '#ffb03a');
      }
      /* al ponerse a limpiar empuja el balde: hay que saltarlo */
      if (a.c && m.d) a.bal = { x: m.w * B_PTA - 16, v: m.d === 1 ? 30 : 42, e: 0.7 };
    }
    const q = a.c ? B_PTA - 0.045 + Math.sin(T * 3) * 0.012 : 0.67;
    a.f = a.c ? (Math.cos(T * 3) > 0 ? 1 : -1) : -1;
    a.mv = Math.abs(q - a.x) > 0.004 ? 1 : 0;
    a.x += clamp(q - a.x, -0.25 * dt, 0.25 * dt);
    const b = a.bal;
    if (b) {
      if ((b.e -= dt) < 0) b.x -= b.v * dt;
      if (b.x < bIni(m, 5)) a.bal = null;
      else if (!p.es && p.f === 5 && Math.abs(b.x - p.x) < 8 && p.h < 6) this.golpe(m);
    }
  },
  golpe(m) {
    const p = m.p;
    if (p.inv > 0 || p.cae > 0 || m.ok) return;
    m.gol++;
    m.vid--;
    p.cae = 1.1;
    p.cy = this.py(m);
    m.arma = 0;
    m.pena = 1.1;
    mal();
    beep(520, 0.5, 'square', 0.06, 80, 0.1);
  },
  up(m, dt) {
    const p = m.p,
      V = [42, 49, 56][m.d];
    joy.s -= dt;
    for (const q of m.pops) q.t += dt;
    m.pops = m.pops.filter(q => q.t < 0.9);
    if (m.ok) {
      if ((m.ok += dt) > 2.6) m.t = 0;
      return;
    }
    p.inv -= dt;
    if (p.cae > 0) {
      p.cae -= dt;
      if (p.cae <= 0) {
        if (m.vid <= 0) return void (m.t = 0);
        /* se retoma en el mismo piso */
        const f = p.f;
        Object.assign(p, { f, es: null, h: 0, vy: 0, inv: 2, x: f ? clamp(p.x, bIni(m, f) + 8, bFin(m, f) - 8) : m.w * 0.12 });
        m.ro = m.ro.filter(r => r.f > f + 1);
        m.as.bal = null;
      }
      return;
    }
    /* --- jugador --- */
    const cerca = (f, a) =>
      m.es.filter(e => e.f === f && !e.r && Math.abs(e.x - p.x) < a).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0];
    if (p.es) {
      const e = p.es,
        y0 = bY(m, e.f, e.x),
        y1 = bY(m, e.f + 1, e.x);
      if (joy.y) {
        p.y += joy.y * 36 * dt;
        p.wk += dt * 9;
      }
      if (p.y <= y1 || p.y >= y0) {
        p.f = p.y <= y1 ? e.f + 1 : e.f;
        p.es = null;
        p.h = p.vy = 0;
        if (p.f > m.max) {
          m.max = p.f;
          beep(620, 0.1, 'square', 0.05, 930);
        }
      }
    } else {
      const suelo = p.h <= 0 && p.vy <= 0;
      if (suelo && joy.y) {
        const e = cerca(joy.y < 0 ? p.f : p.f - 1, 9);
        if (e) {
          p.es = e;
          p.x = e.x;
          p.y = this.py({ ...m, p: { ...p, es: null } }) + joy.y;
          return;
        }
      }
      if (suelo && joy.s > 0) {
        joy.s = 0;
        p.vy = 92;
        p.h = 0.01;
        beep(300, 0.16, 'square', 0.05, 640);
      }
      if (p.h > 0) {
        p.h += p.vy * dt;
        p.vy -= 290 * dt;
        if (p.h <= 0) p.h = p.vy = 0;
      }
      if (joy.x) {
        p.c = joy.x;
        p.x = clamp(p.x + joy.x * 46 * dt, bIni(m, p.f) + 5, (p.f === 4 ? m.w - 42 : bFin(m, p.f)) - 5);
        p.wk += dt * 13;
      }
      if (p.f === 5 && m.as.c && p.x > m.w * B_PTA - 24 && p.x < m.w * B_PTA + 2) {
        p.x = m.w * B_PTA - 24;
        if (m.as.dice <= 0) {
          m.as.dice = 1.6;
          this.pop(m, m.w * B_PTA, 12, '¡EN ASEO!', '#ffb03a');
          beep(240, 0.14, 'square', 0.06, 180);
        }
      }
      if (p.f === 5 && !m.as.c && Math.abs(p.x - m.w * B_PTA) < 5) {
        m.ok = 0.01;
        m.ale = 9;
        m.ro = [];
        bien();
        beep(1200, 0.7, 'sawtooth', 0.03, 200, 0.5);
        return;
      }
    }
    this.aseo(m, dt);
    const y = this.py(m);
    /* --- sopapo: sirve unos segundos para romper rollos --- */
    m.arma -= dt;
    if (!m.sop.ya && p.f === m.sop.f && Math.abs(p.x - m.sop.x) < 8 && !p.es) {
      m.sop.ya = 1;
      m.arma = 8;
      this.pop(m, p.x, y - 24, '¡SOPAPO!', '#ffe08a');
      bien();
    }
    /* --- gallina --- */
    m.tir -= dt;
    if (m.tir <= 0) {
      m.tir = [4, 3.4, 2.8][m.d] * rnd(1.2, 0.8);
      m.ro.push({ f: 4, x: m.w - 36, h: 0, v: V * rnd(1.08, 0.94), g: 0, vi: {} });
      beep(430, 0.08, 'triangle', 0.1, 260);
      beep(430, 0.1, 'triangle', 0.1, 240, 0.1);
    }
    /* --- rollos --- */
    for (const r of m.ro) {
      r.g += (bRueda(r.f) * r.v * dt) / 5;
      if (r.es) {
        r.y += r.v * 0.75 * dt;
        if (r.y >= bY(m, r.es.f, r.x)) {
          r.f = r.es.f;
          r.es = null;
        }
      } else if (r.cy !== undefined) {
        r.vy += 300 * dt;
        r.cy += r.vy * dt;
        r.x += bRueda(r.f) * r.v * 0.35 * dt;
        const s = bY(m, r.f - 1, r.x);
        if (r.cy >= s) {
          r.f--;
          r.cy = undefined;
        }
      } else {
        const d = bRueda(r.f),
          x0 = r.x;
        r.x += d * r.v * dt;
        for (const [i, e] of m.es.entries())
          if (e.f === r.f - 1 && (x0 - e.x) * (r.x - e.x) <= 0 && !r.vi[i] && p.es !== e) {
            r.vi[i] = 1;
            if (rnd() < [0.1, 0.17, 0.25][m.d]) {
              r.es = e;
              r.x = e.x;
              r.y = bY(m, r.f, e.x);
              break;
            }
          }
        if (!r.es && (r.x < bIni(m, r.f) || r.x > bFin(m, r.f))) {
          if (r.f) {
            r.cy = bY(m, r.f, r.x);
            r.vy = 0;
          } else r.no = 1;
        }
      }
      const ry = (r.es ? r.y : r.cy !== undefined ? r.cy : bY(m, r.f, r.x)) - 5,
        dx = Math.abs(r.x - p.x);
      r.py = ry;
      if (m.arma > 0 && !p.es && dx < 15 && (r.x - p.x) * p.c > -4 && Math.abs(ry - y + 7) < 13) {
        r.no = 1;
        for (let i = 0; i < 6; i++) this.pop(m, r.x, ry, '', i);
        this.pop(m, r.x, ry - 8, '¡PLOP!', '#8fd8ff');
        beep(180, 0.14, 'square', 0.08, 420);
      } else if (dx < 7 && ry + 5 > y - 16 && ry - 2 < y) this.golpe(m);
      else if (p.h > 0 && dx < 4 && !r.sa && ry > y && ry - y < 24) {
        r.sa = 1;
        m.sal++;
        this.pop(m, p.x, y - 22, '¡HOP!', '#8fe08a');
        beep(880, 0.07, 'square', 0.05, 1200);
      }
    }
    m.ro = m.ro.filter(r => !r.no);
    for (const r of m.rob) {
      r.x += r.d * 17 * dt;
      if (r.x < m.w * 0.3) r.d = 1;
      if (r.x > m.w * 0.74) r.d = -1;
      if (!p.es && p.f === r.f && Math.abs(r.x - p.x) < 9 && p.h < 5) this.golpe(m);
    }
    for (const c of m.moj) if (!p.es && p.f === c.f && Math.abs(c.x - p.x) < 5 && p.h < 6) this.golpe(m);
  },
  dr(m) {
    const [x0, y0, w, h] = m.z,
      k = Math.min(w / m.w, h / B_ALTO),
      ox = Math.round(x0 + (w - m.w * k) / 2),
      oy = Math.round(y0 + (h - B_ALTO * k) / 2),
      px = x => ox + x * k,
      py = y => oy + y * k,
      z = Math.max(1, Math.round(k * 0.5)),
      s = Math.round(((21 * k) / 125) * 50) / 50,
      p = m.p;
    pon(bFondo(m, k), ox - 4, oy - 4);
    /* puerta del baño */
    const pa = m.ok && m.ok < 0.9,
      dx = px(m.w * B_PTA),
      dy = py(bY(m, 5, 0));
    R_('#1a1030', dx - 9 * k, dy - 26 * k, 18 * k, 26 * k);
    R_('#8a5a3a', dx - 8 * k, dy - 25 * k, 16 * k, 25 * k);
    R_(pa ? '#fff0c0' : '#c98a52', dx - 6.5 * k, dy - 23 * k, 13 * k, 23 * k);
    if (!pa) {
      R_('#8a5432', dx - 4.5 * k, dy - 20 * k, 9 * k, 7 * k);
      R_('#8a5432', dx - 4.5 * k, dy - 10 * k, 9 * k, 7 * k);
      R_('#ffd35a', dx + 3.5 * k, dy - 12 * k, 2 * k, 2 * k);
    }
    const a = m.as;
    if (a.c) {
      R_('#1a1030', dx - 8 * k, dy - 17 * k, 16 * k, 8 * k);
      R_('#ffc93d', dx - 7.4 * k, dy - 16.4 * k, 14.8 * k, 6.8 * k);
      for (let i = 0; i < 4; i++) R_('#1a1030', dx + (i * 4 - 6.5) * k, dy - 11 * k, 2 * k, 1.4 * k);
      for (let i = 0; i < 3; i++) R_('#1a1030', dx + (i * 4 - 5) * k, dy - 15 * k, 2.6 * k, 2 * k);
    }
    R_('#1a1030', dx - 11 * k, dy - 36 * k, 22 * k, 9 * k);
    if (!a.c && !m.ok) halo(dx - 6 * k, dy - 31.5 * k, 7 * k, '#5fe07a', 0.35);
    disco(m.ok || a.c ? '#ff4a4a' : '#5fe07a', dx - 6 * k, dy - 31.5 * k, 2.4 * k);
    rot('WC', dx + 4 * k, dy - 31.5 * k + 4 * z, '#fff6ee', z);
    {
      const x = px(a.x * m.w),
        y = dy + 1,
        s2 = Math.round(s * 0.78 * 50) / 50,
        v = a.c ? Math.sin(T * 6) * 3 : 0;
      gente(x, y, s2, ASEO, { face: a.f || -1, mv: a.mv, walk: T * 9, mouth: a.c && a.t > 2 ? 'o' : 0, noShadow: 1 });
      /* trapero */
      for (let i = 0; i < 12; i++) R_('#d9a063', x + (-5 - (v * i) / 12) * k, y - (14 - i * 1.15) * k, Math.max(1, 1.1 * k), 1.5 * k);
      R_('#1a1030', x + (-8 - v) * k, y - 2.6 * k, 7 * k, 2.6 * k);
      R_('#e9f8ff', x + (-7.5 - v) * k, y - 2.1 * k, 6 * k, 1.8 * k);
      if (a.bal) {
        const q = px(a.bal.x);
        R_('#1a1030', q - 4.5 * k, y - 8 * k, 9 * k, 8 * k);
        R_('#4d7dff', q - 3.8 * k, y - 7 * k, 7.6 * k, 6.4 * k);
        R_('#8fd8ff', q - 3.8 * k, y - 7 * k, 7.6 * k, 1.6 * k);
      }
    }
    /* gallina gigante: salta cuando tira */
    {
      const pr = m.tir < 0.45,
        b = pr ? Math.abs(Math.sin(m.tir * 14)) * 3 : 0,
        g = bicho('gallina' + (pr ? 1 : Math.floor(T * 2.5) & 1), Math.round(31 * k));
      pon(g, px(m.w - 21) - g.width / 2, py(bY(m, 4, m.w - 21) - b) - g.height + 2);
      for (let i = 0; i < 3; i++) bRollo(px(m.w - 7 + (i === 2 ? -4 : i * -8) + 1), py(bY(m, 4, m.w - 6) - 5 - (i === 2 ? 8 : 0)), 4.6 * k, i);
    }
    for (const c of m.moj) {
      const x = px(c.x),
        y = py(bY(m, c.f, c.x));
      X.globalAlpha = 0.75;
      R_('#8fd8ff', x - 9 * k, y - k * 0.6, 18 * k, 1.6 * k);
      R_('#e9f8ff', x - 5 * k, y - k * 0.6, 5 * k, 0.7 * k);
      X.globalAlpha = 1;
      for (let i = 0; i < 5; i++) R_(i % 2 ? '#fff6ee' : '#ff8a3a', x - (1 + i * 0.75) * k, y - (10 - i * 2) * k, (2 + i * 1.5) * k, 2 * k + 1);
      R_('#c9602a', x - 5 * k, y - k, 10 * k, 1.4 * k);
    }
    for (const r of m.rob) {
      const x = px(r.x),
        y = py(bY(m, r.f, r.x));
      R_('#1a1030', x - 8 * k, y - 5.5 * k, 16 * k, 5.5 * k);
      R_('#e9e4f2', x - 7 * k, y - 4.8 * k, 14 * k, 2.4 * k);
      R_('#8d86a8', x - 7 * k, y - 2.4 * k, 14 * k, 1.5 * k);
      R_(Math.floor(T * 4) % 2 ? '#ff4a4a' : '#7a2438', x + r.d * 4 * k - k, y - 6.6 * k, 2 * k, 1.4 * k);
    }
    if (!m.sop.ya) bSopapo(px(m.sop.x), py(bY(m, 1, m.sop.x) - 15 - Math.sin(T * 4) * 1.2), k, 0);
    for (const r of m.ro) bRollo(px(r.x), py(r.py === undefined ? bY(m, r.f, r.x) - 5 : r.py), 5 * k, r.g);
    /* jugador */
    if (!m.ok || m.ok < 0.5) {
      if (p.cae > 0) gente(px(p.x), py(p.cy), s, me(), { face: p.c, fall: 1, eyes: 'ouch', mouth: 'o', noShadow: 1 });
      else if (p.inv <= 0 || Math.floor(T * 12) % 2) {
        const y = py(this.py(m)) + 1,
          mv = p.es ? 1 : joy.x && !p.h ? 1 : 0;
        gente(px(p.x), y, s, me(), { face: p.c, mv, walk: p.wk, up: p.es || p.h > 0 ? 1 : 0, ...(p.es ? { giro: Math.PI } : {}), noShadow: 1 });
        if (m.arma > 0 && !p.es && (m.arma > 2 || Math.floor(T * 10) % 2)) {
          const ab = Math.floor(T * 7) % 2;
          bSopapo(px(p.x + p.c * (ab ? 10 : 3)), y - (ab ? 7 : 25) * k, k, ab ? p.c : 0);
        }
      }
    } else if (Math.floor(T * 6) % 2) rot('¡AHHH!', dx - 30 * k, dy - 12 * k, '#ffe08a', z + 1);
    for (const q of m.pops) {
      if (q.s) rot(q.s, clamp(px(q.x), ox + q.s.length * 4 * z, ox + m.w * k - q.s.length * 4 * z), py(q.y - q.t * 12), q.c, z);
      else {
        const a = (q.c * TAU) / 6;
        R_('#fff6ee', px(q.x + Math.cos(a) * q.t * 34), py(q.y + Math.sin(a) * q.t * 30 + q.t * q.t * 40), 2 * k * (1 - q.t), 2 * k * (1 - q.t));
      }
    }
  },
  txt: m =>
    m.fin
      ? m.ok
        ? m.gol
          ? `Llegaste con ${m.gol} ${m.gol > 1 ? 'golpes' : 'golpe'}.`
          : 'Llegaste sin un solo golpe.'
        : `Quedaste en el piso ${m.max + 1} de 6.`
      : `Piso ${(m.p ? m.p.f : 0) + 1}/6 · ${m.vid} ${m.vid === 1 ? 'vida' : 'vidas'}`,
  est: m => (m.ok ? Math.max(1, m.gol ? (m.gol > 2 ? 1 : 2) : 3) : 0),
};
function bManda(x, y) {
  joy.x = x;
  joy.y = y;
  for (const i of document.querySelectorAll('.cruz i')) i.classList.toggle('on', (x || y) && i.dataset.d === x + ',' + y);
}
const bRollo = (x, y, r, g) => {
  disco('#1a1030', x, y, r + 1);
  disco('#fff6ee', x, y, r);
  disco('#d9d0e8', x + r * 0.12, y + r * 0.2, r * 0.72);
  disco('#fff6ee', x, y, r * 0.6);
  disco('#a8785a', x, y, r * 0.34);
  /* la punta suelta muestra el giro */
  const t = Math.max(1, r * 0.3);
  R_('#a99cc9', x + Math.cos(g) * r * 0.78 - t / 2, y + Math.sin(g) * r * 0.78 - t / 2, t, t);
};
const bSopapo = (x, y, k, d) => {
  if (d) {
    R_('#1a1030', x - 6 * k, y - 1.5 * k, 12 * k, 3 * k);
    R_('#d9a063', x - 6 * k, y - 0.8 * k, 12 * k, 1.6 * k);
    R_('#1a1030', x + d * 7 * k - 2.5 * k, y - 4.5 * k, 5 * k, 9 * k);
    R_('#e0463f', x + d * 7 * k - 1.8 * k, y - 3.8 * k, 3.6 * k, 7.6 * k);
  } else {
    R_('#1a1030', x - 1.5 * k, y - 5 * k, 3 * k, 11 * k);
    R_('#d9a063', x - 0.8 * k, y - 4 * k, 1.6 * k, 10 * k);
    R_('#1a1030', x - 4.5 * k, y - 8 * k, 9 * k, 5 * k);
    R_('#e0463f', x - 3.8 * k, y - 7.3 * k, 7.6 * k, 3.6 * k);
  }
};
/* edificio en corte: muros, vigas inclinadas y escaleras. Se dibuja una vez */
function bFondo(m, k) {
  return pieza('bano' + m.w.toFixed(0) + '_' + k.toFixed(3) + W, () => {
    const c = document.createElement('canvas');
    c.width = Math.ceil(m.w * k) + 8;
    c.height = Math.ceil(B_ALTO * k) + 8;
    const g = c.getContext('2d'),
      R = (f, x, y, a, b) => {
        g.fillStyle = f;
        g.fillRect(Math.round(x * k) + 4, Math.round(y * k) + 4, Math.max(1, Math.round(a * k)), Math.max(1, Math.round(b * k)));
      };
    g.fillStyle = '#120c2c';
    g.fillRect(0, 0, c.width, c.height);
    R('#1d1650', 0, 0, m.w, B_ALTO);
    /* muros de cada piso con ventanas y cañerias */
    for (let f = 0; f < 6; f++) {
      const y = 226 - f * B_PISO;
      R(f % 2 ? '#2b2264' : '#261e5a', 0, y - B_PISO, m.w, B_PISO);
      for (let x = 10 + (f % 2) * 16; x < m.w - 16; x += 34) {
        R('#1a1440', x, y - 29, 13, 12);
        R((x + f * 7) % 5 < 2 ? '#6a5a9a' : '#3b3180', x + 1, y - 28, 11, 10);
        R('#1a1440', x + 6, y - 28, 1, 10);
      }
    }
    R('#3b3180', m.w * 0.93, 0, 3, B_ALTO);
    R('#57499c', m.w * 0.93, 0, 1, B_ALTO);
    for (const e of m.es) {
      const a = bY(m, e.f + 1, e.x),
        b = bY(m, e.f, e.x);
      for (let y = a; y < b; y += 1) {
        const q = (y - a) / (b - a);
        if (e.r && q > 0.34 && q < 0.68) continue;
        R('#1a1030', e.x - 5.5, y, 11, 1.2);
      }
      for (let y = a; y < b; y += 1) {
        const q = (y - a) / (b - a);
        if (e.r && q > 0.36 && q < 0.66) continue;
        for (const d of [-4.8, 3.2]) R('#7cc8f5', e.x + d, y, 1.6, 1.2);
      }
      for (let y = a + 3; y < b - 1; y += 4.5) {
        const q = (y - a) / (b - a);
        if (e.r && q > 0.34 && q < 0.66) continue;
        R('#d8f2ff', e.x - 3.4, y, 6.8, 1.3);
      }
    }
    /* vigas con remaches y celosia */
    for (let f = 0; f < 6; f++)
      for (let x = bIni(m, f); x < bFin(m, f); x += 1 / k) {
        const y = bY(m, f, x),
          q = x % 12,
          d = Math.abs(q - 6) / 6;
        R('#1a1030', x, y - 0.6, 1 / k, 7.4);
        R('#ff9a7a', x, y, 1 / k, 1.1);
        R('#d9483f', x, y + 1.1, 1 / k, 1);
        R('#8a2438', x, y + 2.1, 1 / k, 2.6);
        R('#e8636a', x, y + 2.1 + d * 1.9, 1 / k, 0.9);
        R('#d9483f', x, y + 4.7, 1 / k, 1.3);
      }
    return c;
  });
}
{
  const K = { ArrowLeft: [-1, 0], a: [-1, 0], ArrowRight: [1, 0], d: [1, 0], ArrowUp: [0, -1], w: [0, -1], ArrowDown: [0, 1], s: [0, 1] },
    pul = [],
    juega = () => mode === 'mini' && M && M.j === jBano && M.ini && !M.fin,
    pon2 = () => bManda(...(pul.length ? K[pul[pul.length - 1]] : [0, 0]));
  addEventListener('keydown', e => {
    if (!juega()) return;
    const q = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (q === ' ' || q === 'z' || q === 'x') {
      e.preventDefault();
      if (!e.repeat) joy.s = 0.14;
    } else if (K[q]) {
      e.preventDefault();
      if (!pul.includes(q)) pul.push(q);
      pon2();
    }
  });
  addEventListener('keyup', e => {
    const i = pul.indexOf(e.key.length === 1 ? e.key.toLowerCase() : e.key);
    if (i < 0) return;
    pul.splice(i, 1);
    if (juega()) pon2();
  });
  addEventListener('blur', () => {
    pul.length = 0;
    bManda(0, 0);
  });
}
