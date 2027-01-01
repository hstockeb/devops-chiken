/* Personajes y animales con volumen: cada cuerpo es una escultura de elipsoides y capsulas.
   Una sola luz (arriba a la derecha) decide el tono de cada pixel dentro de una rampa de cinco. */
'use strict';
const gr = a => (a * Math.PI) / 180;
/* marcos: [9 de rotacion, 3 de posicion] */
const rotM = (x = 0, y = 0, z = 0) => {
  const a = Math.cos(x),
    b = Math.sin(x),
    c = Math.cos(y),
    d = Math.sin(y),
    e = Math.cos(z),
    f = Math.sin(z);
  return [c * e + d * b * f, -c * f + d * b * e, d * a, a * f, a * e, -b, -d * e + c * b * f, d * f + c * b * e, c * a];
};
const mul = (A, B) => {
  const o = new Array(12);
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) o[i * 3 + j] = A[i * 3] * B[j] + A[i * 3 + 1] * B[3 + j] + A[i * 3 + 2] * B[6 + j];
    o[9 + i] = A[i * 3] * B[9] + A[i * 3 + 1] * B[10] + A[i * 3 + 2] * B[11] + A[9 + i];
  }
  return o;
};
const FR = (x, y, z, rx, ry, rz) => [...rotM(rx, ry, rz), x, y, z],
  ID = FR(0, 0, 0);
const ap = (F, p) => [
  F[0] * p[0] + F[1] * p[1] + F[2] * p[2] + F[9],
  F[3] * p[0] + F[4] * p[1] + F[5] * p[2] + F[10],
  F[6] * p[0] + F[7] * p[1] + F[8] * p[2] + F[11],
];
/* piezas */
const El = (x, y, z, a, b, c, rx, ry, rz) => ({ c: [x, y, z], r: [a, b, c], R: rx || ry || rz ? rotM(rx || 0, ry || 0, rz || 0) : 0 });
const Ca = (p, q, a, b = a) => ({ p, q, a, b });
const Bx = (x, y, z, a, b, c) => ({ c: [x, y, z], h: [a, b, c] });
const Gr = (F, m, ps, o = {}) => ({ F: F || ID, m, ps, k: 0, ...o });
/* rampa: la sombra gira hacia el violeta y se satura, la luz gira hacia el calido */
const ramp = {};
function rampa(h) {
  let r = ramp[h];
  if (r) return r;
  const c = rgb(h),
    mx = Math.max(...c) / 255,
    mn = Math.min(...c) / 255,
    sat = mx ? (mx - mn) / mx : 0,
    s = (t, k) =>
      mixA(
        c.map(v => v * k),
        [62, 30, 118],
        t,
      ),
    g = t => mixA(c, [255, 246, 205], t);
  r = [s(0.42, 0.52), s(0.27, 0.74), c, g(0.2 + 0.06 * (1 - sat)), g(0.5)].map(
    a => ((255 << 24) | (q5(a[2]) << 16) | (q5(a[1]) << 8) | q5(a[0])) >>> 0,
  );
  r.push(
    (() => {
      const a = s(0.55, 0.3);
      return ((255 << 24) | (q5(a[2]) << 16) | (q5(a[1]) << 8) | q5(a[0])) >>> 0;
    })(),
  );
  return (ramp[h] = r);
}
const LUZ = (v => {
  const n = Math.hypot(...v);
  return v.map(a => a / n);
})([0.4, 0.68, 0.62]);
/* esculpe los grupos en c, en la escala que tenga el lienzo; giro = hacia donde mira */
function esculpe(c, gs, giro, o = {}) {
  const t = c.getTransform(),
    s = Math.hypot(t.a, t.b),
    fino = o.fino || 1,
    cam = mul(FR(0, 0, 0, o.pit === undefined ? 0.13 : o.pit, 0, 0), FR(0, 0, 0, 0, giro, 0));
  let x0 = 1e9,
    x1 = -1e9,
    y0 = 1e9,
    y1 = -1e9;
  const G2 = [];
  for (const g of gs) {
    if (!g) continue;
    const V = mul(cam, g.F),
      ps = [];
    let a0 = 1e9,
      a1 = -1e9,
      b0 = 1e9,
      b1 = -1e9;
    for (const p of g.ps) {
      let q;
      if (p.h) {
        const e = [0, 1, 2].map(i => Math.abs(V[i * 3]) * p.h[0] + Math.abs(V[i * 3 + 1]) * p.h[1] + Math.abs(V[i * 3 + 2]) * p.h[2]);
        q = { t: 2, o: ap(V, p.c), V, h: p.h, e };
      } else if (p.r) {
        const M = p.R ? mul(V, [...p.R, 0, 0, 0]) : V,
          w = ap(V, p.c),
          r = p.r,
          U = [0, 1, 2].map(j => [M[j] / r[j], M[3 + j] / r[j], M[6 + j] / r[j]]),
          e = [0, 1].map(i => Math.hypot(M[i * 3] * r[0], M[i * 3 + 1] * r[1], M[i * 3 + 2] * r[2]));
        q = { t: 0, o: w, U, A: U[0][2] ** 2 + U[1][2] ** 2 + U[2][2] ** 2, e };
      } else {
        const a = ap(V, p.p),
          b = ap(V, p.q),
          m = Math.max(p.a, p.b),
          n = Math.max(2, Math.min(14, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / (m * 0.4))));
        q = {
          t: 1,
          a,
          d: b,
          ra: p.a,
          rb: p.b,
          n,
          o: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2],
          e: [Math.abs(a[0] - b[0]) / 2 + m, Math.abs(a[1] - b[1]) / 2 + m],
        };
      }
      q.b = [q.o[0] - q.e[0], q.o[0] + q.e[0], q.o[1] - q.e[1], q.o[1] + q.e[1]];
      a0 = Math.min(a0, q.b[0]);
      a1 = Math.max(a1, q.b[1]);
      b0 = Math.min(b0, q.b[2]);
      b1 = Math.max(b1, q.b[3]);
      ps.push(q);
    }
    x0 = Math.min(x0, a0);
    x1 = Math.max(x1, a1);
    y0 = Math.min(y0, b0);
    y1 = Math.max(y1, b1);
    G2.push({ g, V, ps, b: [a0, a1, b0, b1] });
  }
  const X0 = Math.floor(x0 * s) - 1,
    Y0 = Math.floor(-y1 * s) - 1,
    w = Math.ceil(x1 * s) + 2 - X0,
    h = Math.ceil(-y0 * s) + 2 - Y0,
    N = w * h,
    Z = new Float32Array(N).fill(-1e6),
    NX = new Float32Array(N),
    NY = new Float32Array(N),
    NZ = new Float32Array(N),
    CO_ = new Array(N),
    ID_ = new Uint8Array(N),
    GL = new Float32Array(N),
    z = new Float32Array(N),
    nx = new Float32Array(N),
    ny = new Float32Array(N),
    nz = new Float32Array(N);
  G2.forEach(({ g, V, ps, b }, gi) => {
    const ix0 = Math.max(0, Math.floor(b[0] * s) - X0),
      ix1 = Math.min(w - 1, Math.ceil(b[1] * s) - X0),
      iy0 = Math.max(0, Math.floor(-b[3] * s) - Y0),
      iy1 = Math.min(h - 1, Math.ceil(-b[2] * s) - Y0);
    for (let j = iy0; j <= iy1; j++) z.fill(-1e6, j * w + ix0, j * w + ix1 + 1);
    for (const p of ps) {
      const jx0 = Math.max(ix0, Math.floor(p.b[0] * s) - X0),
        jx1 = Math.min(ix1, Math.ceil(p.b[1] * s) - X0),
        jy0 = Math.max(iy0, Math.floor(-p.b[3] * s) - Y0),
        jy1 = Math.min(iy1, Math.ceil(-p.b[2] * s) - Y0);
      for (let j = jy0; j <= jy1; j++)
        for (let i = jx0; i <= jx1; i++) {
          const x = (i + X0 + 0.5) / s,
            y = -(j + Y0 + 0.5) / s;
          let zz, ax, ay, az;
          if (p.t === 0) {
            const dx = x - p.o[0],
              dy = y - p.o[1],
              U = p.U,
              a = U[0][0] * dx + U[0][1] * dy,
              b = U[1][0] * dx + U[1][1] * dy,
              c = U[2][0] * dx + U[2][1] * dy,
              B = a * U[0][2] + b * U[1][2] + c * U[2][2],
              C = a * a + b * b + c * c - 1,
              D = B * B - p.A * C;
            if (D < 0) continue;
            const q = (-B + Math.sqrt(D)) / p.A,
              u = a + q * U[0][2],
              v = b + q * U[1][2],
              m = c + q * U[2][2];
            zz = p.o[2] + q;
            ax = u * U[0][0] + v * U[1][0] + m * U[2][0];
            ay = u * U[0][1] + v * U[1][1] + m * U[2][1];
            az = u * U[0][2] + v * U[1][2] + m * U[2][2];
            const l = 1 / Math.hypot(ax, ay, az);
            ax *= l;
            ay *= l;
            az *= l;
          } else if (p.t === 1) {
            const { a, d: b, n } = p,
              f = t => {
                const r = p.ra + (p.rb - p.ra) * t,
                  dx = x - a[0] - (b[0] - a[0]) * t,
                  dy = y - a[1] - (b[1] - a[1]) * t,
                  q = r * r - dx * dx - dy * dy;
                return q < 0 ? -1e6 : a[2] + (b[2] - a[2]) * t + Math.sqrt(q);
              };
            let m = -1e6,
              bt = 0;
            for (let k = 0; k <= n; k++) {
              const v = f(k / n);
              if (v > m) {
                m = v;
                bt = k / n;
              }
            }
            if (m < -1e5) continue;
            const e = 1 / n;
            let st = e / 2;
            for (let k = 0; k < 4; k++) {
              const u = bt + st <= 1 ? f(bt + st) : -1e6,
                v = bt - st >= 0 ? f(bt - st) : -1e6;
              if (u > m && u >= v) {
                m = u;
                bt += st;
              } else if (v > m) {
                m = v;
                bt -= st;
              }
              st /= 2;
            }
            const r = p.ra + (p.rb - p.ra) * bt;
            zz = m;
            ax = (x - a[0] - (b[0] - a[0]) * bt) / r;
            ay = (y - a[1] - (b[1] - a[1]) * bt) / r;
            az = (m - a[2] - (b[2] - a[2]) * bt) / r;
          } else {
            const V = p.V,
              dx = x - p.o[0],
              dy = y - p.o[1];
            let lo = -1e6,
              hi = 1e6,
              ha = 0,
              sg = 1,
              ok = 1;
            for (let k = 0; k < 3; k++) {
              const q = V[k] * dx + V[3 + k] * dy,
                d = V[6 + k];
              if (Math.abs(d) < 1e-5) {
                if (Math.abs(q) > p.h[k]) {
                  ok = 0;
                  break;
                }
                continue;
              }
              const u = (-p.h[k] - q) / d,
                v = (p.h[k] - q) / d,
                mn = Math.min(u, v),
                mx = Math.max(u, v);
              if (mx < hi) {
                hi = mx;
                ha = k;
                sg = v > u ? 1 : -1;
              }
              if (mn > lo) lo = mn;
            }
            if (!ok || lo > hi) continue;
            zz = p.o[2] + hi;
            ax = V[ha] * sg;
            ay = V[3 + ha] * sg;
            az = V[6 + ha] * sg;
          }
          const I = j * w + i,
            o = z[I];
          if (g.k && o > -1e5) {
            const hh = clamp(0.5 + (0.5 * (zz - o)) / g.k),
              q = 1 - hh;
            z[I] = o * q + zz * hh + g.k * hh * q;
            ax = nx[I] * q + ax * hh;
            ay = ny[I] * q + ay * hh;
            az = nz[I] * q + az * hh;
            const l = 1 / (Math.hypot(ax, ay, az) || 1);
            nx[I] = ax * l;
            ny[I] = ay * l;
            nz[I] = az * l;
          } else if (zz > o) {
            z[I] = zz;
            nx[I] = ax;
            ny[I] = ay;
            nz[I] = az;
          }
        }
    }
    const fm = typeof g.m === 'function';
    for (let j = iy0; j <= iy1; j++)
      for (let i = ix0; i <= ix1; i++) {
        const I = j * w + i;
        if (z[I] < -1e5 || z[I] <= Z[I]) continue;
        let ax = nx[I],
          ay = ny[I],
          az = nz[I],
          col = g.m;
        if (fm || g.b) {
          const x = (i + X0 + 0.5) / s - V[9],
            y = -(j + Y0 + 0.5) / s - V[10],
            q = z[I] - V[11],
            l = [V[0] * x + V[3] * y + V[6] * q, V[1] * x + V[4] * y + V[7] * q, V[2] * x + V[5] * y + V[8] * q],
            n = [V[0] * ax + V[3] * ay + V[6] * az, V[1] * ax + V[4] * ay + V[7] * az, V[2] * ax + V[5] * ay + V[8] * az];
          if (fm) {
            col = g.m(l[0], l[1], l[2], n);
            if (!col) continue;
          }
          if (g.b) {
            const e = g.b(l[0], l[1], l[2], n);
            if (e) {
              ax += V[0] * e[0] + V[1] * e[1] + V[2] * e[2];
              ay += V[3] * e[0] + V[4] * e[1] + V[5] * e[2];
              az += V[6] * e[0] + V[7] * e[1] + V[8] * e[2];
              const l = 1 / Math.hypot(ax, ay, az);
              ax *= l;
              ay *= l;
              az *= l;
            }
          }
        }
        Z[I] = z[I];
        NX[I] = ax;
        NY[I] = ay;
        NZ[I] = az;
        CO_[I] = col;
        ID_[I] = g.id || gi + 1;
        GL[I] = g.luz ? 9 : g.g || 0;
      }
  });
  /* tonos: luz, sombra que cae de una pieza sobre otra y oclusion en los pliegues */
  const TN = new Int8Array(N).fill(-1),
    pasos = [2, 4, 7, 11, 16];
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const I = j * w + i;
      if (!ID_[I]) continue;
      if (GL[I] === 9) {
        TN[I] = 2;
        continue;
      }
      let v = 0.5 + 0.5 * (NX[I] * LUZ[0] + NY[I] * LUZ[1] + NZ[I] * LUZ[2]),
        so = 0;
      for (const d of pasos) {
        const a = i + Math.round(LUZ[0] * d * s),
          b = j - Math.round(LUZ[1] * d * s);
        if (a >= w || b < 0) break;
        const q = b * w + a;
        if (ID_[q] && ID_[q] !== ID_[I] && Z[q] > Z[I] + LUZ[2] * d + 1.2) {
          so = 1;
          break;
        }
      }
      if (so) v = Math.min(v - 0.17, 0.62);
      let oc = 0;
      const r = Math.max(1, Math.round(2.4 * s));
      for (const [a, b] of [
        [r, 0],
        [-r, 0],
        [0, -r],
        [0, r],
      ]) {
        const x = i + a,
          y = j + b;
        if (x < 0 || y < 0 || x >= w || y >= h) continue;
        const q = y * w + x;
        if (ID_[q] && Z[q] > Z[I] + 2.2) oc++;
      }
      v -= oc * 0.035;
      /* filo de rebote frio en el lado oscuro */
      if (NZ[I] < 0.32 && NX[I] < -0.5 && v < 0.5) v += 0.12;
      let n = v < 0.36 ? 0 : v < 0.58 ? 1 : v < 0.885 ? 2 : 3;
      if (GL[I]) {
        const hz = LUZ[2] + 1,
          hl = Math.hypot(LUZ[0], LUZ[1], hz),
          q = (NX[I] * LUZ[0] + NY[I] * LUZ[1] + NZ[I] * hz) / hl;
        if (!so && q > 1 - 0.03 * GL[I]) n = 4;
        else if (!so && q > 1 - 0.09 * GL[I]) n = 3;
      }
      TN[I] = n;
    }
  /* cada pixel suelto se une a sus vecinos para que queden manchas limpias */
  for (let k = 0; k < 2; k++) {
    const o = TN.slice();
    for (let j = 1; j < h - 1; j++)
      for (let i = 1; i < w - 1; i++) {
        const I = j * w + i;
        if (o[I] < 0) continue;
        const c4 = [I - 1, I + 1, I - w, I + w],
          m = o[I];
        let ig = 0;
        const ct = [0, 0, 0, 0, 0];
        for (const q of c4) {
          if (o[q] === m) ig++;
          if (o[q] >= 0 && CO_[q] === CO_[I]) ct[o[q]]++;
        }
        if (ig < 2) for (let q = 0; q < 5; q++) if (ct[q] >= 3) TN[I] = q;
      }
  }
  const cv2 = document.createElement('canvas');
  cv2.width = w;
  cv2.height = h;
  const g2 = cv2.getContext('2d'),
    im = g2.createImageData(w, h),
    D = new Uint32Array(im.data.buffer),
    e = Math.max(1, Math.round(hA * 0.7)),
    um = o.borde || 4.5;
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const I = j * w + i;
      if (TN[I] < 0) continue;
      const R = rampa(CO_[I]);
      let ln = 0;
      if (GL[I] !== 9)
        for (const q of [i >= e ? I - e : -1, i < w - e ? I + e : -1, j >= e ? I - e * w : -1, j < h - e ? I + e * w : -1])
          if (q >= 0 && ID_[q] && ID_[q] !== ID_[I] && Z[q] > Z[I] + um) {
            ln = 1;
            break;
          }
      D[I] = ln ? R[5] : R[TN[I]];
    }
  g2.putImageData(im, 0, 0);
  c.save();
  c.imageSmoothingEnabled = false;
  c.scale(1 / s, 1 / s);
  c.drawImage(cv2, X0, Y0);
  c.restore();
}

/* codo o rodilla: donde se dobla un miembro de dos tramos */
function dobla(a, b, l1, l2, polo) {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
    L = Math.hypot(...d) || 1,
    D = Math.min(L, l1 + l2 - 0.01),
    u = d.map(v => v / L),
    x = (l1 * l1 - l2 * l2 + D * D) / (2 * D),
    h = Math.sqrt(Math.max(0, l1 * l1 - x * x)),
    k = polo[0] * u[0] + polo[1] * u[1] + polo[2] * u[2],
    p = polo.map((v, i) => v - k * u[i]),
    m = Math.hypot(...p) || 1;
  return [a.map((v, i) => v + u[i] * x + (p[i] / m) * h), a.map((v, i) => v + u[i] * D)];
}
/* medidas por contextura */
const MED = [
  { ho: 14, pe: 11, ba: 11.5, bz: 10, pi: 6, br: 4.9, ca: 0 },
  { ho: 16.5, pe: 13, ba: 14.5, bz: 13, pi: 7, br: 5.5, ca: 0 },
  { ho: 18.5, pe: 16, ba: 21, bz: 20, pi: 8, br: 6.3, ca: 1 },
  { ho: 20.5, pe: 18, ba: 26.5, bz: 26, pi: 9.2, br: 7.1, ca: 2 },
  { ho: 23, pe: 21, ba: 32.5, bz: 32, pi: 10.5, br: 8, ca: 3 },
  { ho: 25, pe: 24, ba: 39, bz: 38, pi: 12, br: 8.8, ca: 4 },
];
const onda = (v, p) => Math.sin((v * TAU) / p);
/* cabeza: centro en 0,0; F la ubica en el cuerpo */
function cabezaG(F, L0, o = {}, s = 1) {
  const L = { ...L0 },
    h = HC[L.hc],
    sk = SK[L.skin],
    ca = MED[L.body].ca,
    oj = L.ojo || 0,
    gor = TAPA[L.ext],
    hr = L.hair,
    cz = mix6(h, '#1a1030', 0.12),
    fina = Math.max(1.15, 0.62 / s),
    gs = [];
  const ey = o.eyes || (o.bl ? 'cl' : 'op'),
    tapa = y => !gor || y < 9,
    frio = o.cold > 0.5;
  const piel = (x, y, z) => {
    if (L.anti && y < 11 && y > -4) return '#20183a';
    if (z > 6) {
      const bx = x,
        by = y + 13.5;
      if (o.mouth === 'o') {
        const q = (bx / 5) ** 2 + ((by + 0.5) / 5.5) ** 2;
        if (q < 1) return q < 0.35 && by < -1 ? '#e0685e' : '#5a1c30';
      } else if (o.mouth === 'grr' || frio) {
        if (Math.abs(bx) < 7.5 && Math.abs(by) < 3.4)
          return Math.abs(by) < 0.5 * fina || Math.abs(Math.abs(bx) - 3.4) < 0.45 * fina ? '#5a1c30' : '#fffaf0';
      } else {
        const cu = -2.6 + bx * bx * 0.05;
        if (Math.abs(bx) < 8.6 && Math.abs(by - cu) < fina * 0.95) return '#5f1c2e';
        if (Math.abs(bx) < 4 && by - cu < 0 && cu - by < fina * 2.4) return mix6(sk, '#d8505a', 0.38);
      }
      const m = (Math.abs(x) - 14.5) ** 2 + (y + 7) ** 2;
      if (m < 17) return frio ? mix6(sk, '#8fb4e8', 0.4) : mix6(sk, '#ff5a50', 0.26);
    }
    if (L.who === 7 && y < -3.5 - Math.max(0, z) * 0.12 && z > -9 && y > -24 && !(z > 8 && Math.abs(x) < 5.5 && y > -13)) return mix6(sk, h, 0.4);
    if ((hr === 6 || hr === 5) && y > lin(x, z) && tapa(y)) return mix6(sk, h, hr === 6 ? 0.62 : 0.3);
    return sk;
  };
  /* linea del pelo segun el lado de la cabeza */
  const lin = (x, z) => (z > 9 ? 11.5 + (Math.abs(x) > 14 ? -4 : 0) : z > -3 ? (Math.abs(x) > 15 ? 1 : 9) : -13);
  gs.push(
    Gr(
      F,
      piel,
      [
        El(0, 4, 0, 22.5, 22.5, 22),
        El(0, -9, 3.5, 17.5 + ca * 0.9, 14.5, 17.5 + ca * 0.3),
        ...(ca ? [El(-10 - ca * 0.6, -11, 7, 9 + ca * 0.9, 8 + ca * 0.4, 9), El(10 + ca * 0.6, -11, 7, 9 + ca * 0.9, 8 + ca * 0.4, 9)] : []),
        ...(ca > 1 ? [El(0, -19.5, 5, 13 + ca * 1.6, 6.5 + ca * 0.8, 11.5)] : []),
      ],
      { k: 5, id: 60 },
    ),
  );
  for (const q of [-1, 1])
    gs.push(
      Gr(
        F,
        (x, y, z) => ((z - 0) ** 2 + (y + 2) ** 2 < 9 && Math.abs(x) > 23 ? mix6(sk, '#a8324a', 0.35) : sk),
        [El(q * 22.5, -2, -1, 4, 6.5, 4.5)],
        { id: 61 },
      ),
    );
  gs.push(Gr(F, mix6(sk, '#ff5a50', frio ? 0.5 : 0.12), [El(0, -3.5, 24.5, 5.2, 4.6, 5)], { id: 62, g: 0.5 }));
  /* ojos: globo con parpado propio, mirada y brillo */
  for (const q of [-1, 1]) {
    const ex = q * 8.3,
      eyy = 3.5,
      an = oj === 7 || ey === 'ouch' ? 1.18 : 1;
    if (ey === 'op' || ey === 'ouch') {
      const iris = oj === 1 ? '#2f9a5a' : oj === 2 ? '#3a9ae0' : '#5a3222',
        ri = oj === 7 ? 3 : 3.9,
        mx = ex - q * 0.8 + 1.2 * (o.mira || 0);
      gs.push(
        Gr(
          F,
          (x, y, z) => {
            const dx = x - mx,
              dy = y - eyy + 0.3,
              d = Math.hypot(dx, dy * 0.86);
            if (z < 17) return null;
            if (d < ri * 0.62) return '#1c1230';
            if (d < ri) return iris;
            return '#fffdf6';
          },
          [El(ex, eyy, 18.5, 6.5 * an, 7.8 * an, 5)],
          { id: 64 + q, luz: 1 },
        ),
      );
      gs.push(Gr(F, '#ffffff', [El(mx + 1.3, eyy + 2, 23.3, 1.5, 1.5, 1.2)], { id: 64 + q, luz: 1 }));
      const par = oj === 3 ? 1.5 : oj === 6 ? 4 : oj === 7 || ey === 'ouch' ? 99 : 5.6;
      if (par < 99)
        gs.push(
          Gr(
            F,
            (x, y) => (y - eyy > par + (oj === 6 ? -q * (x - ex) * -0.45 : 0) ? mix6(sk, '#7a3040', 0.16) : null),
            [El(ex, eyy, 18.7, 7.2 * an, 8.6 * an, 5.7)],
            { id: 64 + q },
          ),
        );
      if (oj === 4) gs.push(Gr(F, mix6(sk, '#5a3278', 0.5), [Ca([ex - 4.5, eyy - 7.5, 20.5], [ex + 4.5, eyy - 7.5, 20.5], 1.5)], { id: 66 }));
    } else if (ey === 'cl')
      gs.push(
        Gr(F, '#3a1c30', [Ca([ex - 5, eyy, 21], [ex, eyy - 1.8, 22], fina * 0.8), Ca([ex, eyy - 1.8, 22], [ex + 5, eyy, 20.5], fina * 0.8)], {
          id: 64 + q,
          luz: 1,
        }),
      );
    else
      gs.push(
        Gr(
          F,
          '#3a1c30',
          [Ca([ex + q * 5, eyy + 4, 20], [ex - q * 3, eyy, 22.5], fina), Ca([ex - q * 3, eyy, 22.5], [ex + q * 5, eyy - 4, 20], fina)],
          { id: 64 + q, luz: 1 },
        ),
      );
    const en = oj === 6 || ey === 'sq' ? -3 : ey === 'ouch' || oj === 7 ? 2 : 0,
      alt = eyy + (ey === 'ouch' || oj === 7 ? 13.5 : oj === 6 ? 8.6 : 10.8),
      gc = oj === 5 ? 2.9 : 1.75;
    {
      const cj = hr === 4 && L.hc === 0 ? '#4a2c22' : cz;
      gs.push(
        Gr(
          F,
          gor ? (x, y) => (y > 9 ? null : cj) : cj,
          [
            Ca([ex - q * 5, alt + en + 0.6, 21.3], [ex, alt + 0.9, 21.8], gc),
            Ca([ex, alt + 0.9, 21.8], [ex + q * 5.5, alt - en * 0.4 - 1, 18.5], gc * 0.85),
          ],
          { id: 67 },
        ),
      );
    }
  }
  /* barbas */
  const hebra = (x, y, z) => [onda(x + z * 0.5, 4.6) * 0.3, 0, 0],
    B = (m, ps, o2 = {}) => gs.push(Gr(F, m, ps, { k: 3, id: 70, b: hebra, ...o2 })),
    bigo = (e = 1) =>
      B(cz, [El(-5.5, -8.5, 21.5, 7.2 * e, 3.3 * e, 4, 0, -0.35, 0.28), El(5.5, -8.5, 21.5, 7.2 * e, 3.3 * e, 4, 0, 0.35, -0.28)], { k: 1, id: 71 });
  const boca = (x, y, z) => z > 12 && (x / 8.5) ** 2 + ((y + 13.8) / 4.3) ** 2 < 1,
    quijada = (e, lo) =>
      B(
        (x, y, z) => (y > (z > 13 ? -9.5 : z > 4 ? -5 : 3) || z < -7 || boca(x, y, z) ? null : cz),
        [El(0, -9.5, 3, 19.3 + ca * 1.1 + e, 16.5 + e, 19.3 + ca * 0.5 + e), ...lo],
      );
  if (L.who === 0) bigo();
  if (L.who === 1) {
    quijada(0, [El(0, -20, 12, 11, 7, 9)]);
    bigo(0.9);
  }
  if (L.who === 3) B(cz, [El(0, -22, 18, 5.5, 6, 5), El(0, -27, 18, 3, 5, 3.5)]);
  if (L.who === 4) {
    quijada(0.5, [El(0, -27, 13, 14, 11, 9), El(0, -38, 14, 9, 12, 7)]);
    bigo();
  }
  if (L.who === 5) for (const q of [-1, 1]) B(cz, [El(q * 20.5, -5, 4, 3.6, 9, 5), El(q * 18.5, -13, 8, 4, 5.5, 5.5)]);
  if (L.who === 6) {
    bigo(0.95);
    for (const q of [-1, 1])
      B(cz, [Ca([q * 10, -10, 20], [q * 17, -10.5, 19], 2.6, 2), Ca([q * 17, -10.5, 19], [q * 20.5, -4.5, 18], 2, 1.3)], { id: 71, k: 1 });
  }
  /* pelo */
  const Pe = (m, ps, o2 = {}) =>
      gs.push(
        Gr(F, typeof m === 'function' ? m : (x, y, z) => (tapa(y) ? m : null), ps, {
          k: 4,
          id: 80,
          b: (x, y, z) => [onda(x * 0.8 + y * 0.35, 7) * 0.24, 0, onda(z, 7) * 0.2],
          g: 0.5,
          ...o2,
        }),
      ),
    casco = (e, f = lin) => Pe((x, y, z) => (tapa(y) && y > f(x, z) ? h : null), [El(0, 4.5, -1, 23.2 + e, 23.5 + e, 23 + e)], { k: 0 });
  if (hr === 0) {
    casco(1);
    Pe(h, [El(-9, 20, 12, 9, 6.5, 9, 0, 0, 0.2), El(2, 22, 13, 11, 7, 9), El(12, 19, 11, 8, 6, 8, 0, 0, -0.4)]);
  }
  if (hr === 1) {
    casco(1.5);
    Pe(h, [El(-13, 16, 11, 11, 9, 9, 0, 0, 0.7), El(12, 17, 11, 12, 8, 9, 0, 0, -0.6)]);
    Pe(h, [El(0, -10, -12, 23, 27, 12), El(-20.5, -9, -2, 5.5, 20, 8), El(20.5, -9, -2, 5.5, 20, 8)], { k: 6 });
  }
  if (hr === 2) {
    const ps = [];
    for (let i = 0; i < 46; i++) {
      const y = 1 - (i / 45) * 1.55,
        a = i * 2.39996,
        r = Math.sqrt(Math.max(0, 1 - y * y)),
        X = Math.cos(a) * r,
        Z2 = Math.sin(a) * r;
      if (Z2 > 0.25 && y < 0.52) continue;
      if (Math.abs(X) > 0.8 && Z2 > -0.1 && y < -0.05) continue;
      ps.push(El(X * 24, 5 + y * 24, Z2 * 23 - 1, 7.2, 7.2, 7.2));
    }
    Pe(h, ps, { k: 1.6, b: 0, g: 0.8 });
  }
  if (hr === 3) {
    casco(1);
    Pe(h, [El(0, 19, 12, 15, 6, 8)]);
    if (!gor) {
      Pe('#e8579a', [El(0, 28, -6, 6, 3, 6)], { id: 81, b: 0 });
      Pe(h, [El(0, 34, -7, 10, 8.5, 9.5)], { id: 82 });
    }
  }
  if (hr === 5 && !gor) {
    const ps = [];
    for (let i = 0; i < 7; i++) {
      const a = gr(38 - i * 26),
        y = Math.cos(a),
        z = Math.sin(a);
      ps.push(Ca([0, 4 + y * 21, z * 21], [0, 4 + y * (38 - Math.abs(i - 2) * 1.3), z * 36 - 2], 6.5, 1.3));
    }
    Pe(h, ps, { k: 2, g: 0.8 });
  }
  if (hr === 7) casco(0.6, (x, z) => (z > 4 ? (Math.abs(x) < 5 ? 21 : 26) : z > -4 ? (Math.abs(x) > 14 ? 1 : 23) : -13));
  if (hr === 4) gs[0].g = 0.55;
  /* accesorios */
  const X2 = (m, ps, o2 = {}) => gs.push(Gr(F, m, ps, { id: 90, ...o2 })),
    ext = L.ext || 0;
  if (ext === 1) {
    X2((x, y) => (y > 9 ? (L.anti ? '#3a3f6b' : '#e0463f') : null), [El(0, 6, -1, 25.5, 26.5, 25.5)], {
      b: (x, y, z) => {
        const a = Math.atan2(x, z);
        return [Math.cos(a) * onda(a, 0.3) * 0.34, 0, -Math.sin(a) * onda(a, 0.3) * 0.34];
      },
    });
    X2((x, y) => (y > 6 && y < 15 ? (L.anti ? '#4c5288' : '#fff1df') : null), [El(0, 10, -1, 27.8, 12, 27.5)], {
      id: 91,
      b: (x, y, z) => {
        const a = Math.atan2(x, z);
        return [Math.cos(a) * onda(a, 0.36) * 0.4, 0, -Math.sin(a) * onda(a, 0.36) * 0.4];
      },
    });
    if (!L.anti)
      X2(
        '#fff1df',
        [0, 1, 2, 3, 4, 5, 6].map(i => El(Math.cos(i) * 3.5, 35 + Math.sin(i * 2) * 2.5, Math.sin(i) * 3.5 - 1, 5, 5, 5)),
        { id: 92, k: 1 },
      );
  }
  if (ext === 2) {
    X2(
      (x, y, z) => (y > 8 ? (Math.abs(x) < 0.8 ? dk(CO[3], 0.25) : z > 21 && y < 25 && Math.abs(x) < 7 ? '#fff6ee' : CO[3]) : null),
      [El(0, 6, -1, 25, 24.5, 25)],
    );
    X2(dk(CO[3], 0.2), [El(0, 9.5, 27, 16, 2.6, 14, 0.1)], { id: 91 });
    X2('#fff6ee', [El(0, 30, -1, 2.5, 1.8, 2.5)], { id: 92 });
  }
  if (ext === 3)
    for (const q of [-1, 1]) {
      X2((x, y) => (Math.hypot(x - q * 8.8, y - 3) < 6.3 ? null : '#2b2040'), [El(q * 8.8, 3, 24, 8.7, 8.7, 2, 0, q * 0.12)], { id: 91, g: 0.4 });
      X2('#2b2040', [Ca([q * 17, 5, 21], [q * 23.5, 3, 2], 1.3)]);
      if (q > 0) X2('#2b2040', [Ca([-1.5, 4.5, 25.5], [1.5, 4.5, 25.5], 1.3)]);
    }
  if (ext === 4) {
    for (const q of [-1, 1]) {
      X2('#251a45', [El(q * 9, 3, 23.5, 8.8, 7.8, 3.4, 0, q * 0.25)], { id: 91, g: 1.3, k: 0 });
      X2('#251a45', [Ca([q * 17, 5, 20], [q * 23.5, 3, 2], 1.4)]);
    }
    X2('#251a45', [Ca([-3, 5.5, 25.5], [3, 5.5, 25.5], 1.5)]);
  }
  if (ext === 5) {
    const ps = [];
    let a0;
    for (let i = 0; i <= 10; i++) {
      const a = gr(-85 + i * 17),
        p = [Math.sin(a) * 26.5, 3 + Math.cos(a) * 26.5, -1];
      if (a0) ps.push(Ca(a0, p, 2.6));
      a0 = p;
    }
    X2('#3a3052', ps, { g: 0.5 });
    for (const q of [-1, 1]) {
      X2('#3a3052', [El(q * 25, -1, -1, 5, 10.5, 9.5)], { id: 91, g: 0.5 });
      X2('#8fe08a', [El(q * 28.5, -1, -1, 3.5, 7, 6.5)], { id: 92 });
    }
  }
  if (ext === 6) {
    X2((x, y) => (y > 7 ? '#ffc93d' : null), [El(0, 7, -1, 27, 26, 28)], { g: 0.8 });
    X2('#ffe27a', [Ca([0, 22, 22], [0, 33.5, 4], 3), Ca([0, 33.5, 4], [0, 29, -16], 3)], { id: 92, g: 0.5 });
    X2('#f0ae22', [El(0, 8.5, 3, 29, 2.8, 33)], { id: 91 });
  }
  if (ext === 7) {
    X2((x, y) => (Math.abs(y - 14) < 4 ? '#3a3052' : null), [El(0, 5, -1, 25, 25, 25)]);
    X2('#9aa0b8', [El(0, 15, 24, 7, 7, 5)], { id: 91 });
    X2('#fff6c0', [El(0, 15, 28, 4.6, 4.6, 2.5)], { id: 92, luz: 1 });
  }
  return gs;
}
const mix6 = (a, b, t) =>
    '#' +
    mixA(rgb(a), rgb(b), t)
      .map(v => (v | 0).toString(16).padStart(2, '0'))
      .join(''),
  dk = (h, t) => mix6(h, '#1a1040', t);

/* cuerpo entero: pies en 0,0; mira hacia +z */
function cuerpoG(L, o = {}, s = 1) {
  const m = MED[L.body],
    co = CO[L.coat],
    k = L.rop || 0,
    wk = o.walk || 0,
    mv = o.mv ? 1 : 0,
    gs = [],
    b = L.body,
    bob = mv ? Math.abs(Math.sin(wk)) * 2.6 : o.fr ? 0.9 : 0,
    jean = k === 7 ? dk(co, 0.35) : k === 4 ? '#3f57a8' : '#46559a',
    bota = k === 7 ? '#33263f' : '#8a5638';
  const cad = 33 + bob * 0.6,
    TW = mv ? Math.sin(wk) * 0.12 : 0,
    R = FR(0, bob, 0, (o.lean || 0) + (o.push ? 0.22 : mv ? 0.07 : 0), TW, mv ? Math.cos(wk) * 0.03 : 0),
    dP = 5.5 + b * 1.75;
  /* piernas */
  for (const q of [-1, 1]) {
    const f = wk + (q > 0 ? 0 : Math.PI),
      z = mv ? Math.sin(f) * 13 : o.push ? (q > 0 ? 9 : -10) : q * 1.5,
      y = mv ? Math.max(0, Math.cos(f)) * 8 : 0,
      ab = mv ? 0 : 1.5 + b * 0.4,
      inc = mv ? (Math.cos(f) > 0 ? -0.5 * Math.sin(f) : -0.25 * Math.sin(f)) : 0,
      ca = [q * dP, cad, 0],
      to = [q * (dP + ab), 8 + y, z - 1],
      [ro, ti] = dobla(ca, to, 13.5, 13.5, [q * 0.15, 0, 1]);
    gs.push(
      Gr(0, jean, [Ca(ca, ro, m.pi + 1.2, m.pi * 0.92), Ca(ro, ti, m.pi * 0.92, m.pi * 0.78)], {
        k: 1.5,
        id: q > 0 ? 1 : 2,
        b: (x, yy) => [0, yy < 16 ? onda(yy, 5) * 0.3 : 0, 0],
      }),
    );
    const P0 = FR(ti[0], ti[1] - 8, ti[2], inc, q * 0.22),
      g = 1 + b * 0.035;
    gs.push(
      Gr(
        P0,
        (x, yy, zz) =>
          yy < 2.4 ? '#2e2138' : zz > 6 && yy > 5.5 && Math.abs(x) < 2.6 && Math.abs(onda(zz, 3.6)) > 0.55 && k !== 7 ? '#f3dcb8' : bota,
        [El(0, 4, 6.5, 6.2 * g, 5, 9.5), El(0, 5, -1, 6 * g, 6, 6.2), Ca([0, 6, -1], [0, 10, -1], m.pi * 0.62 + 1.8)],
        { k: 2, id: q > 0 ? 3 : 4, g: k === 7 ? 0.8 : 0.25 },
      ),
    );
  }
  /* tronco */
  const alt = 60,
    resp = o.fr ? 1.025 : 1,
    buf = k === 0 ? 1.8 : k === 2 ? 0.8 : k === 7 || k === 3 ? 0 : 0.5,
    pan = Math.max(m.pe, m.ba) * 1.02,
    oscu = dk(co, 0.3);
  const ab = (z, x) => Math.abs(x) - (k === 3 || k === 6 ? 1.8 : 0);
  const tela = (x, y, z, n) => {
    const fr = z > 0;
    if (k === 0) {
      if (fr && Math.abs(x) < 1.3) return '#f4ead8';
      if (y < 31.5) return dk(co, 0.28);
      return co;
    }
    if (k === 1) {
      for (const q of [38, 52]) if (Math.abs(y - q) < 3.7) return Math.abs(y - q) < 1.3 ? '#fffdf0' : '#dcff52';
      if (fr && Math.abs(Math.abs(x) - m.ho * 0.62) < 2.6 && y > 52) return '#dcff52';
      if (fr && Math.abs(x) < 1) return oscu;
      return co;
    }
    if (k === 2) {
      if (y < 31.5) return dk(co, 0.25);
      if (fr && y > 35 && y < 46 && Math.abs(x) < m.ba * 0.55 + (46 - y) * 0.35) return dk(co, 0.14);
      for (const q of [-1, 1]) if (fr && Math.abs(x - q * 4.5) < 1 && y > 53) return '#fff6ee';
      return co;
    }
    if (k === 3) {
      if (fr && Math.abs(x) < 2) return Math.abs(((y + 100) % 8) - 4) < 1.3 ? '#fff6ee' : dk(co, 0.12);
      const u = Math.atan2(x, z) * m.ba,
        a = (u + 200) % 11 < 4,
        c = (y + 100) % 11 < 4;
      return a && c ? dk(co, 0.42) : a || c ? dk(co, 0.2) : co;
    }
    if (k === 4) {
      if (y < 43 || (fr && y < 59 && Math.abs(x) < m.ho * 0.72)) return fr && y > 46 && y < 54 && Math.abs(x) < 5.5 ? dk(jean, 0.22) : jean;
      if (Math.abs(Math.abs(x) - m.ho * 0.56) < 2.7) return jean;
      return co;
    }
    if (k === 6) {
      if (y < 33) return Math.abs(x) < 3.6 && fr ? '#ffd35a' : '#2b2040';
      if (fr && Math.abs(x - (y - 46) * 0.16) < 1.1) return '#d6d9e6';
      return co;
    }
    if (k === 7) {
      if (fr) {
        const q = (y - 40) * 0.42;
        if (y > 40 && Math.abs(x) < q) return Math.abs(x) < 2.7 ? '#d63a3a' : '#fffaf0';
        if (y > 40 && Math.abs(x) < q + 3) return dk(co, 0.22);
        if (Math.abs(x) < 1 && y < 40) return dk(co, 0.35);
        if (Math.hypot(x - 2.5, y - 37) < 1.4) return '#ffd35a';
      }
      return co;
    }
    return co;
  };
  const bul =
    k === 0
      ? (x, y) => [0, onda(y, 9.5) * 0.62, 0]
      : k === 2 || k === 3 || k === 7
        ? (x, y, z) => [0, y < 40 ? onda(y + x * 0.3, 7) * 0.16 : 0, 0]
        : 0;
  const baT = [
    El(0, 55, 0, m.pe * resp + buf, 13.5, (m.pe * 0.82 + b * 0.8) * resp + buf),
    Ca([-m.ho + 4, 63, -1], [m.ho - 4, 63, -1], 6.5 + buf + b * 0.5),
    El(0, 41 - b * 0.5, m.bz * 0.14, (m.ba + buf) * resp, 14.5 + b * 1.3, (m.bz + buf) * 0.86 * resp),
    El(0, 34, 0, m.ba * 0.86 + buf, 7, m.bz * 0.75 + buf),
  ];
  gs.push(Gr(R, tela, baT, { k: 6, id: 10, b: bul, g: k === 6 ? 1 : 0 }));
  /* cuello y solapas */
  gs.push(Gr(R, SK[L.skin], [Ca([0, 62, 0], [0, 76, 1], 8.5 + m.ca)], { id: 11 }));
  const cuC = k === 0 ? '#f7ead6' : k === 2 ? dk(co, 0.12) : k === 6 ? '#3a3052' : k === 7 || k === 3 ? (k === 7 ? '#fffaf0' : dk(co, 0.1)) : co;
  if (k === 0 || k === 2 || k === 6 || k === 1)
    gs.push(
      Gr(
        R,
        (x, y, z) => (y < 66 || (z > 6 && Math.abs(x) < (k === 2 ? 6 : 3) && y > 66) ? null : cuC),
        [El(0, 68, 0, 15 + m.ca * 1.7, k === 0 ? 8.5 : 6.5, 14 + m.ca * 1.5)],
        { id: 12, b: k === 0 ? (x, y, z) => [onda(x + z, 4) * 0.4, onda(y, 4) * 0.3, 0] : 0 },
      ),
    );
  if (k === 2) gs.push(Gr(R, co, [El(0, 65, -13, 13, 8, 8)], { id: 13 }));
  if (k === 3 || k === 7) for (const q of [-1, 1]) gs.push(Gr(R, cuC, [El(q * 6.5, 67.5, 9 + m.ca, 6.5, 3.4, 4, 0.5, q * 0.5, q * 0.5)], { id: 12 }));
  if (k === 4)
    for (const q of [-1, 1]) gs.push(Gr(R, '#ffd35a', [El(q * m.ho * 0.56, 57.5, m.pe * 0.82 + b * 1.5 + 2, 2, 2, 1.5)], { id: 12, g: 1 }));
  /* brazos */
  const HO = m.ho + 1,
    YY = 62,
    an = Math.max(HO + 4, (m.ba + buf) * 0.93 + m.br * 0.75),
    frente = (m.bz + buf) * 0.8 + 6;
  let tw = 0;
  for (const q of [-1, 1]) {
    const S = [q * HO, YY, 0];
    let H,
      po = [q * 0.8, -0.4, -0.7];
    const f = wk + (q > 0 ? Math.PI : 0);
    if (o.carry) {
      H = [q * 12, 46, frente + 9];
    } else if (o.push) {
      H = [q * 11, 56, frente + 17];
      po = [q, -0.5, 0];
    } else if (o.hug) {
      H = [-q * 6, 50 + q * 2, frente + 2];
      po = [q, -0.3, 0.3];
    } else if (o.up) {
      H = [q * (HO + 15), YY + 27 + (o.fr ? 2 : 0), 3];
      po = [q, -0.4, 0.2];
    } else {
      const a = mv ? Math.sin(f) * 15 : 0;
      H = [q * (an + 1.5), 32.5 + (mv ? Math.abs(a) * 0.4 : 0) + b * 0.9, 4 + a];
    }
    const la = o.carry || o.push || o.hug || o.up ? 17.5 + b * 0.3 : 15.8 + b * 0.4,
      [E1, H1] = dobla(S, H, la, la, po),
      mC = k === 4 ? co : k === 1 ? (x, y) => co : co,
      gu = k === 0 ? '#4a3a72' : k === 1 ? '#f0c070' : k === 6 ? '#3a2c40' : SK[L.skin],
      d = [H1[0] - E1[0], H1[1] - E1[1], H1[2] - E1[2]].map(v => v / la),
      pu = H1.map((v, i) => v - d[i] * 4),
      cua = (x, y, z) => {
        if (k === 3) {
          const r = Math.abs((y + x * 0.3 + z * 0.5 + 100) % 10);
          return r < 3 ? dk(co, 0.24) : co;
        }
        if (k === 1) {
          const t = (x - E1[0]) * d[0] + (y - E1[1]) * d[1] + (z - E1[2]) * d[2];
          return Math.abs(t - 6) < 2.4 ? '#dcff52' : co;
        }
        return co;
      };
    if (k !== 5)
      gs.push(
        Gr(R, cua, [Ca(S, E1, m.br + 1.2 + buf * 0.6, m.br + 0.5 + buf * 0.4), Ca(E1, pu, m.br + 0.5 + buf * 0.4, m.br * 0.86 + buf * 0.3)], {
          k: 1.5,
          id: q > 0 ? 20 : 21,
          g: k === 6 ? 1 : 0,
          b:
            k === 0
              ? (x, y, z) => {
                  const t = x * d[0] + y * d[1] + z * d[2];
                  return d.map(v => v * onda(t, 8) * 0.55);
                }
              : 0,
        }),
      );
    else gs.push(Gr(R, '#5a4a86', [Ca(E1, pu, m.br * 0.9)], { id: q > 0 ? 20 : 21 }));
    gs.push(
      Gr(
        R,
        k === 0 || k === 2 || k === 6 ? dk(co, 0.3) : k === 7 ? '#fffaf0' : k === 5 ? '#5a4a86' : dk(co, 0.16),
        [
          Ca(
            pu,
            pu.map((v, i) => v + d[i] * 2),
            m.br * 0.92 + 0.6,
          ),
        ],
        { id: q > 0 ? 22 : 23 },
      ),
    );
    const pa = H1.map((v, i) => v + d[i] * 3.5),
      lat = o.carry || o.push || o.hug ? [-q * 0.2, 0.9, 0] : o.up ? [-q * 0.9, 0.2, 0.2] : [-q * 0.25, 0.1, 1];
    gs.push(
      Gr(
        R,
        gu,
        [
          El(...pa, 4.9 + b * 0.18, 5.2 + b * 0.18, 4.9 + b * 0.18),
          Ca(
            pa,
            pa.map((v, i) => v + d[i] * 4.2),
            4.2 + b * 0.15,
            3.4,
          ),
          Ca(
            pa,
            pa.map((v, i) => v + d[i] * 2 + lat[i] * 6.3),
            2.1,
            1.7,
          ),
        ],
        { k: 1.2, id: q > 0 ? 24 : 25 },
      ),
    );
  }
  /* poncho: cae sobre los brazos */
  if (k === 5) {
    const fA = Math.max(an + 4, m.ba + 6),
      fz = Math.max(14, m.bz + 4);
    gs.push(
      Gr(
        R,
        (x, y, z) => {
          const bo = 33 + (Math.abs(x) / fA) * 7;
          if (y < bo) return null;
          if (y < bo + 4) return (Math.atan2(x, z) * fA + 400) % 4 < 2 ? '#fff1df' : null;
          const u = y - bo;
          return u < 9
            ? '#2fa8a0'
            : u < 11.5
              ? '#fff1df'
              : u < 18
                ? (Math.atan2(x, z) * fA + 400) % 9 < 4.5 + (u - 14) * 0.9
                  ? '#c8352f'
                  : '#ffc93d'
                : u < 20
                  ? '#fff1df'
                  : u < 24
                    ? '#c8352f'
                    : co;
        },
        [El(0, 40, 0, fA + 2, 28, fz + 2), El(0, 60, 0, m.ho + 7, 11, m.pe * 0.8 + 6)],
        {
          k: 8,
          id: 30,
          b: (x, y, z) => {
            const a = Math.atan2(x, z);
            return [Math.cos(a) * onda(a, 0.62) * 0.32, 0, -Math.sin(a) * onda(a, 0.62) * 0.32];
          },
        },
      ),
    );
    gs.push(Gr(R, '#fff1df', [El(0, 68, 0, 13 + m.ca * 1.5, 5, 12 + m.ca * 1.5)], { id: 12 }));
  }
  if (o.carry) gs.push(...cajaG(mul(R, FR(0, 49, frente + 16)), 15));
  const nod = o.nod || 0,
    HF = mul(
      R,
      FR(
        0,
        95.5 + (o.fr ? 0.7 : 0),
        2.5,
        nod + (o.cold > 0.4 ? 0.12 : 0) - (o.up ? 0.1 : 0),
        (o.gira || 0) - TW * 0.7,
        mv ? -Math.cos(wk) * 0.03 : o.fr ? 0.015 : 0,
      ),
    );
  gs.push(...cabezaG(HF, L, o, s));
  return gs;
}
/* caja de carton con cinta */
const cajaG = (F, a, col = '#d9a063', b = a, c = a) => [
  Gr(
    F,
    (x, y, z, n) => {
      if (n[1] > 0.7 && Math.abs(x) < a * 0.2) return '#f6e3bd';
      if (Math.abs(n[2]) > 0.7 && Math.abs(x) < a * 0.2 && y > b * 0.35) return '#f6e3bd';
      if (n[2] > 0.7 && x > a * 0.3 && x < a * 0.75 && y < -b * 0.25 && y > -b * 0.7) return '#ff7259';
      return col;
    },
    [Bx(0, 0, 0, a, b, c)],
    { id: 40 },
  ),
];

/* --- mismas entradas que usaba el dibujo plano --- */
let hA = 1;
const escala = c => {
  const t = c.getTransform();
  return Math.hypot(t.a, t.b) / hA;
};
function man(c, x, y, s, L, o = {}) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  const f = o.face || 1,
    giro = f * (o.giro !== undefined ? o.giro : o.carry || o.push ? gr(58) : o.mv ? gr(52) : o.up ? gr(22) : gr(34));
  if (!o.noShadow) E(c, 'rgba(10,5,30,.35)', 0, 1 + (o.air || 0), ANCHO[L.body] + 13, 5);
  if (o.fall) {
    c.translate(0, -Math.max(16, ANCHO[L.body] * 0.95));
    c.rotate(-1.45 * f);
  }
  esculpe(c, cuerpoG(L, o, escala(c)), giro);
  c.restore();
}
function head(c, L, o = {}) {
  const f = o.face || 1;
  esculpe(c, cabezaG(ID, L, o, escala(c)), f * (o.giro !== undefined ? o.giro : gr(28)));
}

/* ---------- animales: mismo motor; miran a la izquierda ---------- */
const pelaje =
  (q = 0.2, p = 9) =>
  (x, y, z) => [0, onda(y + z * 0.6, p) * q, onda(z + y * 0.4, p * 1.3) * q * 0.6];
/* pata de dos tramos: a = donde apoya, r = grosor */
const patas = (gs, m, x, y, z, dz, r, pie, cm, id, rod = -1, al = 0) => {
  const a = [x, y, z],
    [k, e] = dobla(a, [x * 1.05, pie[1] + al, z + dz], y * 0.52, y * 0.52, [0, 0, rod]);
  gs.push(
    Gr(0, m, [Ca(a, k, r * 1.35, r * 0.95), Ca(k, e, r * 0.95, r * 0.72)], { k: 2, id }),
    Gr(0, cm, [El(e[0], e[1] - pie[1] * 0.45, e[2] + pie[2] * 0.35, ...pie)], { id: id + 10 }),
  );
};
const ojoA = (gs, F, x, y, z, r, iris = '#2a1830') => {
  for (const q of [-1, 1])
    gs.push(
      Gr(F, (a, b, c) => (Math.hypot(b - y, c - z - r * 0.25) < r * 0.62 ? iris : '#fffdf6'), [El(q * x, y, z, r * 0.55, r, r)], {
        id: 70 + q,
        luz: 1,
      }),
      Gr(F, '#ffffff', [El(q * (x + r * 0.45), y + r * 0.35, z + r * 0.4, r * 0.24, r * 0.24, r * 0.24)], { id: 70 + q, luz: 1 }),
    );
};
const cuatro = (gs, f, m, m2, x, y, zd, zt, paso, r, pie, cm) => {
  const a = f ? paso : -paso * 0.75;
  patas(gs, m, x, y, zd, a, r, pie, cm, 1, -1, f ? 0 : 3);
  patas(gs, m2, -x, y, zd, -a, r, pie, cm, 2, -1, f ? 3 : 0);
  patas(gs, m, x, y, zt, -a, r * 1.1, pie, cm, 3, -1, f ? 3 : 0);
  patas(gs, m2, -x, y, zt, a, r * 1.1, pie, cm, 4, -1, f ? 0 : 3);
};
const bestia = (w, h, k, q, px, mk, giro = -68) => ({
  w,
  h,
  k,
  d(c, W_, H_) {
    c.save();
    c.translate(W_ * px, H_ * 0.955);
    c.scale(q, q);
    esculpe(c, mk(escala(c)), gr(giro), { pit: 0.1 });
    c.restore();
  },
});
const perro = f =>
  bestia(400, 330, 0.5, 1.3, 0.55, () => {
    const gs = [],
      m = '#d9954f',
      cl = '#f6e2bf';
    cuatro(gs, f, m, '#b06f38', 9, 34, 20, -24, 13, 4.5, [4.5, 3.5, 6], cl);
    gs.push(
      Gr(
        0,
        (x, y, z) => (y < 33 && z > -14 ? cl : z < -2 && z > -20 && y > 46 ? '#8f542c' : m),
        [El(0, 43, 18, 13, 15, 15), El(0, 43, -2, 11.5, 12, 20), El(0, 43, -24, 12, 13, 12)],
        { k: 7, id: 10, b: pelaje() },
      ),
    );
    gs.push(
      Gr(0, (x, y, z) => (z < -46 ? cl : m), [Ca([0, 50, -32], [0, 62, -44], 4.5, 4), Ca([0, 62, -44], [f ? 4 : -4, 76, -42], 4, 2.5)], {
        k: 2,
        id: 11,
      }),
    );
    gs.push(
      Gr(0, m, [Ca([0, 48, 24], [0, 64, 34], 10, 9)], { id: 10, b: pelaje() }),
      Gr(0, '#e0304a', [El(0, 57, 30, 11.5, 3.2, 11.5, 0.6)], { id: 12 }),
      Gr(0, '#ffd35a', [El(0, 49, 40, 2.6, 3, 2)], { id: 13, g: 1 }),
    );
    const F = FR(0, 72, 38, f ? -0.05 : 0.06, 0, 0);
    gs.push(
      Gr(F, (x, y, z) => (y < -3 || (Math.abs(x) < 3 && z > 6) ? cl : m), [El(0, 2, 0, 14.5, 13.5, 13.5), El(0, -5, 13, 7.5, 6.5, 11)], {
        k: 5,
        id: 20,
      }),
      Gr(F, '#251a35', [El(0, -1, 24, 3.8, 3, 2.8)], { id: 21, g: 1.5 }),
    );
    if (f) gs.push(Gr(F, '#ff7a8a', [El(0, -13, 16, 3.5, 5, 2)], { id: 22 }));
    for (const q of [-1, 1]) gs.push(Gr(F, '#8f542c', [El(q * 14, 2 + (f ? 3 : 0), -3, 3.5, 11, 6.5, 0.1, 0, q * (f ? 0.5 : 0.15))], { id: 23 + q }));
    ojoA(gs, F, 8.5, 4, 8.5, 4.6);
    return gs;
  });
const caballo = f =>
  bestia(760, 680, 0.3, 1.35, 0.56, () => {
    const gs = [],
      m = '#9a5430',
      o = '#2e2038';
    cuatro(gs, f, m, '#6d3826', 11, 62, 24, -32, 20, 5.5, [5.5, 5, 6.5], o);
    gs.push(Gr(0, m, [El(0, 76, 22, 16, 19, 19), El(0, 75, -4, 16.5, 16.5, 28), El(0, 79, -32, 17, 18, 17)], { k: 9, id: 10, g: 0.6 }));
    gs.push(Gr(0, m, [Ca([0, 82, 30], [0, 112, 50], 14, 9)], { id: 10, g: 0.5 }));
    gs.push(Gr(0, o, [Ca([0, 96, 26], [0, 121, 42], 4.5, 5), Ca([0, 121, 42], [0, 126, 52], 5, 3)], { id: 12, b: pelaje(0.5, 5) }));
    gs.push(Gr(0, o, [Ca([0, 88, -46], [0, 82, -58], 5, 6), Ca([0, 82, -58], [f ? 5 : -3, 46, -62], 6, 3)], { k: 2, id: 11, b: pelaje(0.4, 5) }));
    const F = FR(0, 115, 54, 0.62, 0, 0);
    gs.push(
      Gr(
        F,
        (x, y, z) => (z > 22 ? '#5e3226' : y > 1 && Math.abs(x) < 3.4 ? '#fff3e2' : m),
        [El(0, 0, 0, 9.5, 10.5, 12), El(0, -1, 14, 7, 7.5, 13), El(0, -1.5, 24, 7, 6.5, 7)],
        { k: 5, id: 20, g: 0.4 },
      ),
    );
    for (const q of [-1, 1])
      gs.push(
        Gr(F, m, [Ca([q * 6, 8, -5], [q * 7.5, 19, -7], 3.4, 1.2)], { id: 22 + q }),
        Gr(F, '#251a35', [El(q * 4.5, 0, 30, 1.4, 1.8, 1.5)], { id: 26 }),
      );
    ojoA(gs, F, 8.3, 3, 4, 4);
    return gs;
  });
const zorro = f =>
  bestia(430, 290, 0.5, 1.3, 0.44, () => {
    const gs = [],
      m = '#ee7430',
      cl = '#fff4e6',
      n = '#33233f';
    cuatro(gs, f, n, '#251a35', 7, 28, 16, -20, 14, 3.6, [3.6, 2.6, 5], n);
    gs.push(
      Gr(0, (x, y, z) => (y < 29 ? cl : m), [El(0, 36, 15, 10.5, 12, 13), El(0, 36, -3, 9.5, 10, 18), El(0, 36, -19, 10, 11, 11)], {
        k: 6,
        id: 10,
        b: pelaje(0.28),
      }),
    );
    gs.push(
      Gr(
        0,
        (x, y, z) => (z < -62 ? cl : m),
        [Ca([0, 38, -28], [0, f ? 48 : 36, -46], 5, 10), Ca([0, f ? 48 : 36, -46], [0, f ? 58 : 36, -68], 10, 3)],
        { k: 3, id: 11, b: pelaje(0.35) },
      ),
    );
    gs.push(Gr(0, (x, y, z) => (z > 25 ? cl : m), [Ca([0, 42, 20], [0, 50, 29], 8, 8)], { id: 10, b: pelaje(0.3) }));
    const F = FR(0, 56, 32, 0.05, 0, 0);
    gs.push(
      Gr(F, (x, y, z) => (y < -2.5 || (Math.abs(x) > 8 && y < 1) ? cl : m), [El(0, 0, 0, 13.5, 11, 11.5), El(0, -4, 12, 5.5, 4.5, 11)], {
        k: 4,
        id: 20,
      }),
      Gr(F, n, [El(0, -2.5, 23, 2.8, 2.3, 2.3)], { id: 21, g: 1.5 }),
    );
    for (const q of [-1, 1]) gs.push(Gr(F, (x, y) => (y > 17 ? n : m), [Ca([q * 8, 7, -2], [q * 10.5, 22, -3], 5.5, 1.2)], { id: 22 + q }));
    ojoA(gs, F, 7.5, 2.5, 8, 3.9, '#7a4a10');
    return gs;
  });
const cabraG = f => {
  const gs = [],
    m = '#f0e8dc',
    cf = '#8d5b40';
  cuatro(gs, f, m, '#c4b6b4', 9, 36, 18, -22, 13, 4, [4, 3.6, 5], '#3a2c40');
  gs.push(
    Gr(
      0,
      (x, y, z) => (onda(z + y * 0.5, 46) > 0.45 ? cf : m),
      [El(0, 47, 16, 13.5, 14.5, 14), El(0, 46, -3, 14, 14, 20), El(0, 47, -21, 13.5, 14, 13)],
      { k: 6, id: 10, b: pelaje(0.4, 7) },
    ),
    Gr(0, cf, [Ca([0, 56, -32], [0, 67, -37], 4, 2.5)], { id: 11 }),
    Gr(0, m, [Ca([0, 52, 20], [0, 69, 31], 9, 7)], { id: 10, b: pelaje(0.35, 7) }),
  );
  const F = FR(0, 76, 35, 0.35, 0, 0);
  gs.push(
    Gr(F, (x, y, z) => (Math.abs(x) < 3 && z > 2 ? m : cf), [El(0, 0, 0, 9.5, 10, 10), El(0, -3, 11, 6.5, 6.5, 10)], { k: 4, id: 20 }),
    Gr(F, '#3a2c40', [El(0, -1.5, 20.5, 3.4, 2.2, 2)], { id: 21, g: 1 }),
    Gr(F, m, [Ca([0, -9, 14], [0, -20, 13], 3.2, 1)], { id: 22 }),
  );
  for (const q of [-1, 1])
    gs.push(
      Gr(F, cf, [El(q * 13, 2, -3, 7, 2.8, 4, 0, 0, -q * 0.35)], { id: 23 + q }),
      Gr(F, '#b9a78e', [Ca([q * 4.5, 8, -2], [q * 6.5, 20, -8], 3, 2.2), Ca([q * 6.5, 20, -8], [q * 10, 25, -18], 2.2, 0.9)], {
        k: 1,
        id: 26,
        b: (x, y) => [0, onda(y, 3.5) * 0.6, 0],
      }),
    );
  ojoA(gs, F, 8.5, 3, 4, 3.7, '#c08a20');
  return gs;
};
const cabra = f => bestia(420, 380, 0.46, 1.35, 0.55, () => cabraG(f));
/* la gallina del titulo, con audifonos de soporte */
const gallina = f =>
  bestia(
    380,
    380,
    0.5,
    1.36,
    0.52,
    () => {
      const gs = [],
        m = '#fff6ea',
        pa = '#ff9a3a';
      for (const q of [-1, 1]) {
        const dz = (f ? 12 : -10) * q,
          al = f === (q > 0 ? 1 : 0) ? 5 : 0;
        gs.push(
          Gr(
            0,
            pa,
            [
              Ca([q * 8, 30, 0], [q * 8, 5 + al, dz], 2.6, 2.1),
              Ca([q * 8, 4 + al, dz], [q * 8, 2.5 + al, dz + 10], 2.4, 1.6),
              Ca([q * 8, 4 + al, dz], [q * 13, 2.5 + al, dz + 7], 2.2, 1.5),
              Ca([q * 8, 4 + al, dz], [q * 8, 2.5 + al, dz - 6], 2, 1.3),
            ],
            { id: 1 + (q > 0) },
          ),
        );
      }
      gs.push(
        Gr(0, (x, y, z) => (y < 31 ? '#efdcc8' : m), [El(0, 48, -2, 24, 23, 28), El(0, 60, 12, 16, 20, 16), Ca([0, 60, 14], [0, 82, 18], 14, 12)], {
          k: 9,
          id: 10,
          b: pelaje(0.22, 10),
        }),
      );
      for (const [x, y] of [
        [-6, 78],
        [6, 78],
        [0, 86],
      ])
        gs.push(Gr(0, x ? '#f3e4d2' : m, [Ca([x * 0.6, 56, -24], [x, y, -42], 8, 5.5)], { id: 11 + (x > 0 ? 1 : x < 0 ? 2 : 0) }));
      for (const q of [-1, 1])
        gs.push(
          Gr(
            0,
            (x, y, z) => (onda(z - y * 0.5, 9) > 0.75 && y < 48 ? '#d9c4b0' : '#f7ead8'),
            [El(q * 22, 49 + (f ? 3 : 0), -6, 6, 13, 19, f ? -0.35 : -0.1, 0, q * (f ? 0.35 : 0.1))],
            { id: 15 + q, b: pelaje(0.3, 8) },
          ),
        );
      const F = FR(0, 88, 19, f ? 0.08 : -0.04, 0, 0);
      gs.push(
        Gr(F, m, [El(0, 0, 0, 15, 15.5, 14.5)], { id: 20 }),
        Gr(F, '#ffb13d', [Ca([0, -2, 13], [0, -3.5, 24], 5, 1.2)], { id: 21, g: 0.6 }),
        Gr(F, '#e8333f', [El(0, -11, 16, 3.5, 5.5, 3)], { id: 22 }),
        Gr(F, '#e8333f', [El(0, 17, 7, 3, 6, 5.5), El(0, 20, -1, 3, 7.5, 6), El(0, 16, -9, 3, 6, 5.5)], { k: 2, id: 23 }),
      );
      ojoA(gs, F, 9.8, 3, 8.5, 4.6);
      const ps = [];
      let a0;
      for (let i = 0; i <= 8; i++) {
        const a = gr(-85 + i * 21.25),
          p = [Math.sin(a) * 17.5, 1 + Math.cos(a) * 17.5, -3];
        if (a0) ps.push(Ca(a0, p, 2));
        a0 = p;
      }
      gs.push(Gr(F, '#3a3052', ps, { id: 24 }));
      for (const q of [-1, 1])
        gs.push(Gr(F, '#3a3052', [El(q * 16, -1, -3, 4, 7.5, 7)], { id: 25 }), Gr(F, '#7be08a', [El(q * 18.5, -1, -3, 2.5, 5, 4.7)], { id: 26 }));
      gs.push(Gr(F, '#3a3052', [Ca([-17, -5, 0], [-11, -10, 14], 1.3), Ca([-11, -10, 14], [-5, -11, 19], 1.3, 2.2)], { id: 27 }));
      return gs;
    },
    -52,
  );
/* camioneta con cabras atras, vista por detras (o de frente) */
const cabrera = fr => ({
  w: 600,
  h: 640,
  k: 0.42,
  d(c, w, h) {
    RR(c, '#1c1830', 22, 214, 42, 54, 8);
    RR(c, '#1c1830', w - 64, 214, 42, 54, 8);
    P(c, '#d8dbe8', [
      [56, 150],
      [74, 66],
      [w - 74, 66],
      [w - 56, 150],
    ]);
    P(c, '#33406b', [
      [70, 142],
      [84, 78],
      [w - 84, 78],
      [w - 70, 142],
    ]);
    P(c, '#5d73a8', [
      [70, 142],
      [84, 78],
      [112, 78],
      [94, 142],
    ]);
    if (fr) {
      RR(c, '#e9e4f2', 20, 142, w - 40, 96, 14);
      RR(c, '#b9b3cc', 20, 200, w - 40, 38, 10);
      RR(c, '#2b2444', 84, 170, w - 168, 34, 5);
      RR(c, '#fff', 98, 214, w - 196, 14, 3);
      for (const x of [28, w - 66]) RR(c, '#fff3c0', x, 160, 38, 24, 6);
      E(c, '#e8b98c', w / 2 - 30, 116, 14, 17);
    } else {
      for (const [x, y, i] of [
        [62, 0, 0.05],
        [190, 4, -0.05],
        [126, -8, 0],
      ]) {
        c.save();
        c.translate(x, y + 160);
        c.scale(1.15, 1.15);
        esculpe(c, cabraG(0), i * 6, { pit: 0.1 });
        c.restore();
      }
      RR(c, '#e9e4f2', 20, 146, w - 40, 92, 8);
      RR(c, '#b9b3cc', 20, 204, w - 40, 34, 6);
      RR(c, '#7cc04a', 20, 176, w - 40, 9);
      RR(c, '#fff', 98, 214, w - 196, 14, 3);
      for (const x of [22, w - 52]) RR(c, '#c42040', x, 160, 30, 26, 5);
    }
  },
  l(c, n, w) {
    if (n < 0.15) return;
    for (const x of fr ? [28, w - 66] : [22, w - 52]) RR(c, fr ? '#fffbe0' : '#ff5a66', x, 160, fr ? 38 : 30, 24, 6);
  },
});
const LADRON = { who: 7, hair: 4, hc: 0, body: 1, skin: 1, coat: 6, ojo: 6, rop: 2, ext: 1, anti: 1 };
const ladron = f => ({
  w: 330,
  h: 620,
  k: 0.42,
  d(c, w, h) {
    man(c, w / 2 - 6, h * 0.98, 1.96, LADRON, { mv: 1, walk: f ? 1.2 : 4.34, giro: gr(-24), mouth: 'grr', noShadow: 1 });
  },
});
const FAUNA = {};
for (const [n, f] of [
  ['perro', perro],
  ['caballo', caballo],
  ['zorro', zorro],
  ['gallina', gallina],
  ['cabra', cabra],
  ['ladron', ladron],
])
  for (const i of [0, 1]) {
    FAUNA[n + i] = f(i);
    if (n !== 'ladron') FAUNA[n + i + 'd'] = espejo(f(i));
  }
FAUNA.perro = perro(0);
FAUNA.zorro = zorro(0);
FAUNA.caballo = caballo(0);
FAUNA.cabra = cabra(0);
FAUNA.cabrera = cabrera(0);
FAUNA.ofc = cabrera(1);
Object.assign(DEF, FAUNA);
/* caja suelta, tres cuartos */
function crate(c, x, y, s) {
  c.save();
  c.translate(x, y);
  c.scale(s / 30, s / 30);
  c.translate(0, 0.5);
  esculpe(c, cajaG(ID, 12.6, '#d9a063', 12.2, 12.6), gr(24), { pit: 0.36 });
  c.restore();
}
/* observatorio: cupula con ranura, base redonda y sala al lado; l = de noche (0) a dia (1) */
function dome(c, x, y, s, l, open = 1) {
  const w = mix6('#7a70aa', '#fff8f0', l),
    b = mix6('#665c98', '#e6dff0', l),
    v = l < 0.6 ? '#ffd98a' : '#6fa8d8';
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  esculpe(
    c,
    [
      Gr(0, (x, y, z, n) => (y < 0 ? null : n[2] > 0.6 && Math.abs(x + 48) < 5 && Math.abs(y - 15) < 5 ? v : b), [Bx(-46, 13, -4, 16, 13, 14)], {
        id: 1,
      }),
      Gr(0, b, [Bx(-46, 27, -4, 17.5, 1.5, 15.5)], { id: 2 }),
      Gr(
        0,
        (x, y, z) => (y < 0 || y > 34 ? null : z > 0 && Math.abs(x - 9) < 5.5 && y < 18 ? mix6('#2c2350', '#4a4078', l) : w),
        [Ca([0, 0, 0], [0, 34, 0], 29)],
        { id: 3 },
      ),
      Gr(0, (x, y, z) => (Math.abs(y - 35) < 2.5 ? b : null), [El(0, 35, 0, 34, 20, 34)], { id: 4 }),
      Gr(
        0,
        (x, y, z) =>
          y < 36
            ? null
            : open && z > -4 && Math.abs(x - 8) < (Math.abs(Math.abs(x - 8) - 6) < 0.1 ? 0 : 5.5) && y < 66
              ? l < 0.6
                ? '#1a1238'
                : '#2a1f52'
              : Math.abs((Math.atan2(x, z) * 6) % 2.6) < 0.22
                ? dk(w, 0.12)
                : w,
        [El(0, 36, 0, 32, 32, 32)],
        { id: 5, g: 0.5 },
      ),
      ...(open
        ? [-1, 1].map(q =>
            Gr(0, b, [Ca([8 + q * 6.5, 40, 30], [8 + q * 6, 60, 20], 1.5), Ca([8 + q * 6, 60, 20], [8 + q * 5, 67.5, 2], 1.5)], { id: 6 }),
          )
        : []),
    ],
    gr(8),
    { pit: 0.12 },
  );
  c.restore();
}
