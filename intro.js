/* Intro: telon, gags y titulo. Dura 12 s (8 compases del tema), se salta con un toque y despues espera. */
'use strict';
const TIT = 12;
let IN = null;
function intro() {
  mode = 'intro';
  G.stage = -1;
  IN = { t: 0, on: 0, ya: {} };
  for (const i of ['hud', 'keys', 'bcar', 'say', 'card', 'make', 'par', 'mini', 'prac']) show(i, 0);
  show('intro', 1);
  {
    const q = guardada();
    show('sigue', q);
    if (q) $('sigue').textContent = 'Seguir: ' + ['', 'la carga', 'la subida', 'el turno'][q.i];
  }
  $('emp').textContent = 'Empezar';
  $('emp').focus({ preventScroll: true });
  Musica.pide('intro');
}
function tocaIntro() {
  if (mode !== 'intro') return;
  audio();
  if (IN.on) {
    home();
    return;
  }
  IN.on = 1;
  show('sigue', 0);
  if (calm) IN.t = TIT + 2;
  $('emp').textContent = 'Saltar';
  Musica.toca('intro');
}
const bicho = (t, h) =>
  pieza('in' + t + h, () => {
    const d = DEF[t],
      w = d.w * d.k,
      q = d.h * d.k,
      s = h / q;
    return hornear(Math.ceil((w + 20) * s) + 2, Math.ceil((q + 12) * s) + 2, s, 10 + 1 / s, 12, g => d.d(g, w, q));
  });
const corre = (t, x, y, h, der) => {
  const c = bicho(t + (Math.floor(T * 9) & 1) + (der ? 'd' : ''), h);
  X.fillStyle = 'rgba(16,8,40,.4)';
  X.fillRect(Math.round(x - c.width * 0.4), Math.round(y - 1), Math.round(c.width * 0.8), 3);
  pon(c, x - c.width / 2, y - c.height + 1);
};
function upIntro(dt) {
  if (!IN.on) return;
  IN.t += dt;
  const t = IN.t,
    ev = (k, a, f) => {
      if (t >= a && !IN.ya[k]) {
        IN.ya[k] = 1;
        if (t < a + 0.3) f();
      }
    };
  ev('res', 3.6, () => {
    beep(700, 0.4, 'square', 0.07, 110);
    trauma = 0.5;
  });
  ev('caja', 5, () => {
    beep(140, 0.2, 'square', 0.09, 60);
    trauma = 0.4;
  });
  ev('perro', 5.4, () => {
    beep(520, 0.07, 'square', 0.06, 300);
    beep(520, 0.09, 'square', 0.06, 280, 0.13);
  });
  ev('gal', 7.6, () => [0, 0.12, 0.24, 0.42, 0.54, 0.66].forEach(d => beep(240, 0.05, 'triangle', 0.12, 160, d)));
  ev('boc', 9.7, () => {
    beep(392, 0.12, 'square', 0.07);
    beep(392, 0.26, 'square', 0.07, 392, 0.17);
  });
  ev('fre', 10.9, () => beep(900, 0.3, 'sawtooth', 0.03, 500));
  for (let i = 0; i < 20; i++) ev('l' + i, TIT + i * 0.06 + 0.3, () => i % 2 || beep(500 + i * 40, 0.05, 'square', 0.04));
  ev('tit', TIT, () => {
    trauma = 0.6;
    $('emp').textContent = 'Jugar';
  });
  if (t >= TIT && $('emp').textContent !== 'Jugar') $('emp').textContent = 'Jugar';
  if (t >= TIT && $('prac').hidden) {
    show('prac', 1);
    show('sigue', guardada());
  }
}
function letrero(s, cx, y, t0, cols, z = 2) {
  const t = IN.t,
    a = z * 7.5,
    x0 = Math.round(cx - (s.length * a) / 2) + 7;
  X.font = z * 8 + 'px "Press Start 2P",monospace';
  X.textAlign = 'center';
  for (const cap of [0, 1])
    [...s].forEach((c, i) => {
      const e = (t - t0 - i * 0.06) / 0.55;
      if (e < 0 || c === ' ') return;
      const b = e < 1 ? e * e : 1,
        re = e >= 1 && e < 1.6 ? Math.sin(((e - 1) / 0.6) * Math.PI) * 7 : 0,
        on = e > 2 && !calm ? Math.round(Math.sin(T * 3 - i * 0.5) * 1.6) : 0,
        x = x0 + i * a + 1,
        yy = Math.round(lerp(-30, y, b) - re + on);
      if (!cap) {
        X.fillStyle = '#1a1030';
        for (let p = -2; p < 3; p++) for (let q = -2; q < 6; q += 1) X.fillText(c, x + p, yy + q);
      } else {
        const f = cols[i % cols.length];
        X.fillStyle = dark(f, 0.35);
        X.fillText(c, x, yy + 2);
        X.fillStyle = f;
        X.fillText(c, x, yy);
      }
    });
}
function drIntro() {
  const t = IN.t,
    alto = H > W * 1.2,
    gy = Math.round(H * (alto ? 0.74 : 0.86)),
    s = alto ? 0.6 : 0.52,
    fin = t >= TIT,
    hor = gy - 10,
    m = W / 2;
  cielo(0.12, hor);
  if (fin) {
    const a = clamp((t - TIT) / 0.6),
      cy = alto ? H * 0.3 : H * 0.22;
    X.fillStyle = '#ffc93d';
    for (let i = 0; i < 12; i++) {
      const r = (i * TAU) / 12 + (calm ? 0 : T * 0.12),
        R0 = Math.max(W, H);
      X.globalAlpha = 0.13 * a;
      X.beginPath();
      X.moveTo(m, cy);
      X.lineTo(m + Math.cos(r) * R0, cy + Math.sin(r) * R0);
      X.lineTo(m + Math.cos(r + 0.26) * R0, cy + Math.sin(r + 0.26) * R0);
      X.fill();
    }
    X.globalAlpha = 1;
  }
  cerros(0, 30, hor, H * 0.18, ['#3d3274', '#30276a'], ['#7c78c0', '#5d58a0']);
  cumbre(m, hor + (fin ? 0 : 0), alto ? 1.25 : 0.9, 0.2);
  R_('#1a1030', 0, hor - 1, W, 1);
  for (let y = hor; y < H; y++) {
    R_(y - hor < gy - hor + 10 ? '#a8655a' : '#8d4d45', 0, y, W, 1);
    const q = 1 + (y - hor) / 40;
    for (let i = -14; i < 15; i++) R_('#6b3b40', Math.round(m + (i + 0.5) * 18 * q), y, 1, 1);
  }
  R_('#ffc93d', 0, gy + 10, W, 1);
  R_('#5b323a', 0, gy + 11, W, 2);
  if (!fin) {
    const px = t < 1.4 ? m : t < 3.6 ? lerp(-40, m, (t - 1.4) / 2.2) : t < 9.6 ? m - Math.min(46, Math.max(0, t - 7) * 60) : m - 46,
      lx = alto ? 46 : 90,
      sp = clamp((t - 0.8) / 0.8) * 0.17;
    X.globalAlpha = sp;
    X.fillStyle = '#ffe9a0';
    X.beginPath();
    X.moveTo(px - 8, 0);
    X.lineTo(px + 8, 0);
    X.lineTo(px + lx, gy);
    X.lineTo(px - lx, gy);
    X.fill();
    X.beginPath();
    X.ellipse(px, gy + 2, lx, 8, 0, 0, TAU);
    X.fill();
    X.globalAlpha = 1;
    /* 1: entra bostezando con una caja y pisa hielo */
    if (t < 7.4)
      for (let j = 0; j < 6; j++) {
        const a = [9, 14, 16, 16, 14, 9][j];
        R_(j < 2 ? '#d8f2ff' : '#86c6ee', m - a, gy + j - 1, a * 2, 1);
      }
    if (t > 1.4 && t < 11.9) {
      const cae = t > 3.6 && t < 5.9,
        mv = t < 3.6,
        sal = t > 7 && t < 7.8;
      gente(px, gy + 2, s, me(), {
        face: 1,
        mv: mv ? 1 : 0,
        walk: t * 9,
        carry: mv ? 1 : 0,
        fall: cae ? 1 : 0,
        eyes: cae || t > 9.6 ? 'ouch' : t > 2.2 && t < 2.9 ? 'cl' : 0,
        mouth: (t > 2.1 && t < 3) || t > 9.6 ? 'o' : 0,
        up: t > 10.9 ? 1 : 0,
        air: sal ? Math.round(Math.sin(((t - 7) / 0.8) * Math.PI) * 22) : 0,
      });
      if (cae && !calm)
        for (let i = 0; i < 3; i++) {
          const a = T * 5 + (i * TAU) / 3;
          R_('#ffe08a', px - 34 * (alto ? 1 : 1) + Math.cos(a) * 14, gy - 30 + Math.sin(a) * 4, 3, 3);
        }
    }
    /* 2: la caja vuela; un perro se roba el completo y lo persiguen */
    if (t > 3.6 && t < 7.4) {
      const q = (t - 3.6) / 1.4,
        y = q < 1 ? gy - 30 - Math.sin(q * Math.PI * 0.98) * H * 0.42 + q * 22 : gy - 8,
        x = lerp(m + 18, m + 44, Math.min(1, q));
      caja(x, y);
    }
    if (t > 5.3 && t < 9.6) {
      const x = W + 30 - (t - 5.3) * W * 0.62;
      corre('perro', x, gy + 5, 30);
      pon(bicho('completo', 13), x - 34, gy - 24);
    }
    if (t > 6 && t < 9.8) gente(W + 40 - (t - 6) * W * 0.6, gy + 4, s, EQUIPO[1], { face: -1, mv: 1, walk: t * 16, up: 1, mouth: 'o' });
    /* 3: pasa un caballo con un jinete mirando al reves y un zorro detras */
    if (t > 7.6 && t < 10.6) {
      const x = -40 + (t - 7.6) * W * 0.55,
        b = Math.abs(Math.sin(T * 14)) * 4;
      gente(x + 2, gy - 24 - b, s * 0.9, EQUIPO[2], { face: -1, up: 1, eyes: 'ouch', mouth: 'o', noShadow: 1 });
      corre('caballo', x, gy + 6 - b, 64, 1);
      corre('zorro', x - 62, gy + 7, 26, 1);
    }
    /* 4: llega la camioneta con todo encima */
    if (t > 9.7) {
      const x = t < 11 ? lerp(-190, m - 62, ease(9.7, 11, t)) : m - 62,
        b = t < 11 ? Math.floor(T * 16) % 2 : 0;
      gente(x + 34, gy - 20 - b, s * 0.85, EQUIPO[0], { face: 1, up: 1, mouth: 'o' });
      gente(x + 62, gy - 20 - b, s * 0.85, EQUIPO[3], { face: -1, up: 1 });
      pon(
        pieza('camLado', () => hornear(142, 64, 0.5, 6, 122, camLado)),
        x - 3,
        gy - 56 - b,
      );
      if (t < 11)
        for (let i = 0; i < 4; i++) {
          const q = (T * 2 + i * 0.25) % 1;
          X.globalAlpha = 0.6 * (1 - q);
          disco('#cfc9e4', x - 6 - q * 24, gy - 6 - q * 8, 3 + q * 5);
          X.globalAlpha = 1;
        }
    }
    if (t > 11.75) {
      X.globalAlpha = clamp((t - 11.75) * 4);
      R_('#fff', 0, 0, W, H);
      X.globalAlpha = 1;
    }
  } else {
    const e = t - TIT,
      sal = (i, f = 1) => (calm ? 0 : Math.round(Math.max(0, Math.sin(T * 6.5 - i * 0.8)) * 9 * f)),
      dx = Math.min(48, W * 0.2);
    gente(m - dx * 1.72, gy, s * 0.85, EQUIPO[2], { face: 1, ph: 1, up: Math.floor(T * 1.3) % 2, air: sal(1) });
    gente(m + dx * 1.72, gy, s * 0.85, EQUIPO[1], { face: -1, ph: 2, up: Math.floor(T * 1.3 + 1) % 2, air: sal(2) });
    gente(m - dx * 0.88, gy + 3, s * 0.9, EQUIPO[3], { face: 1, ph: 3, air: sal(3) });
    gente(m + dx * 0.88, gy + 3, s * 0.9, EQUIPO[0], { face: -1, ph: 4, air: sal(4) });
    gente(m, gy + 8, s, me(), { face: 1, up: 1, air: sal(5) });
    corre('gallina', m + (calm ? 0 : Math.sin(T * 0.7) * W * 0.3), gy + 20, 30, Math.cos(T * 0.7) > 0);
    const z = (e % 9) - 2;
    if (z > 0 && z < 5 && !calm) corre('zorro', W + 20 - (z * (W + 50)) / 4, gy + 30, 24);
    if (e < 2.5 && !calm)
      for (let i = 0; i < 30; i++)
        R_(
          ['#ff7259', '#ffc93d', '#7cc8f5', '#8fe08a'][i % 4],
          (i * 41 + Math.sin(T + i) * 6) % W,
          ((i * 23) % 60) - 60 + e * (90 + (i % 5) * 22),
          2,
          3,
        );
    if (e < 0.4) {
      X.globalAlpha = 1 - e / 0.4;
      R_('#fff', 0, 0, W, H);
      X.globalAlpha = 1;
    }
  }
  /* telon */
  const ab = IN.on ? ease(0.1, 1.7, t) : 0,
    an = Math.round(lerp(W / 2 + 1, fin ? 4 : Math.max(9, W * 0.055), ab)),
    pl = ['#7d2340', '#a83350', '#cf4a5c', '#e8636a', '#cf4a5c', '#a83350'];
  for (const d of [0, 1])
    for (let x = 0; x < an; x++) {
      const on = Math.sin((x + (ab > 0 && ab < 1 ? T * 20 : 0)) * 0.05) * 2,
        f = pl[Math.floor(x / Math.max(1.2, an / 42)) % 6],
        xx = d ? W - 1 - x : x;
      R_(f, xx, 0, 1, Math.round(gy + 3 + on));
      R_('#ffc93d', xx, Math.round(gy + on), 1, 3);
    }
  const vh = Math.round(H * (alto ? 0.05 : 0.08)),
    n = Math.max(6, Math.round(W / 26));
  for (let i = 0; i < n; i++) {
    const w = W / n,
      cx = (i + 0.5) * w;
    X.fillStyle = '#1a1030';
    X.beginPath();
    X.ellipse(cx, vh, w / 2 + 1, vh * 0.62 + 3, 0, 0, Math.PI);
    X.fill();
    X.fillStyle = '#ffc93d';
    X.beginPath();
    X.ellipse(cx, vh, w / 2, vh * 0.62 + 2, 0, 0, Math.PI);
    X.fill();
    X.fillStyle = i % 2 ? '#cf4a5c' : '#a83350';
    X.beginPath();
    X.ellipse(cx, vh, w / 2, vh * 0.62 - 1, 0, 0, Math.PI);
    X.fill();
  }
  R_('#a83350', 0, 0, W, vh);
  R_('#cf4a5c', 0, 0, W, Math.round(vh * 0.4));
  if (fin) {
    const y = alto ? Math.round(H * 0.27) : Math.round(vh * 1.62 + 20);
    const z = alto ? 3 : 2;
    letrero('DEVOPS', m, y, TIT + 0.1, ['#fff6ee'], z);
    letrero('CHIKEN', m, y + (alto ? 36 : 24), TIT + 0.45, ['#ff7259', '#ffc93d', '#8fe08a', '#7cc8f5'], z);
  }
  if (!IN.on) {
    const y = Math.round(gy * 0.5);
    disco('#1a1030', m, y, 31);
    disco('#ffc93d', m, y, 29);
    disco('#3a2f7a', m, y, 26);
    {
      const c = bicho('gallina0d', 44);
      pon(c, m - c.width / 2, y - c.height / 2);
    }
  }
}
