/* Creador de personaje: pestañas con iconos y tarjetas donde cada opcion es tu propio personaje usandola. */
'use strict';
const ic = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const PARTES = [
  { k: 'body', t: 'Cuerpo', i: ic('<circle cx="12" cy="5" r="3.2"/><path d="M6 21v-6c-2-1-2.500-5 0-6h12c2.500 1 2 5 0 6v6"/>'), o: BODY, lleno: 1 },
  {
    k: 'skin',
    t: 'Piel',
    i: ic('<path d="M5 10a7 7 0 0 1 14 0v3a7 7 0 0 1-14 0z"/><path d="M9.500 11v.5M14.500 11v.5M9.500 16c1.500 1 3.500 1 5 0"/>'),
    o: SK.map((_, i) => 'Tono ' + (i + 1)),
    ord: [0, 5, 1, 6, 2, 7, 3, 4],
  },
  {
    k: 'hair',
    t: 'Pelo',
    i: ic('<path d="M4 13C3 5 9 3 13 3c5 0 8 4 7 10-1-3-3-4-5-4-3 1-6 1-8-1-1 2-2 3-3 5z"/><path d="M6 14c0 4 3 7 6 7s6-3 6-7"/>'),
    o: HAIR,
    col: 'hc',
    cols: HC,
  },
  { k: 'who', t: 'Barba', i: ic('<path d="M12 10c-3-3-8 0-9 3 4 2 7 1 9-1 2 2 5 3 9 1-1-3-6-6-9-3z"/>'), o: BARBA, ord: [2, 0, 1, 7, 3, 6, 4, 5] },
  { k: 'ojo', t: 'Mirada', i: ic('<path d="M2 12c4-7 16-7 20 0-4 7-16 7-20 0z"/><circle cx="12" cy="12" r="3"/>'), o: OJOS },
  { k: 'rop', t: 'Ropa', i: ic('<path d="M8 3 3 6l2 5 2-1v11h10V10l2 1 2-5-5-3c-1 3-7 3-8 0z"/>'), o: ROPA, col: 'coat', cols: CO, lleno: 1 },
  { k: 'ext', t: 'Extras', i: ic('<path d="M4 15a8 8 0 0 1 16 0M2 15h20v4H2zM12 7V4"/>'), o: EXTRA },
  { k: 'n', t: 'Nombre', i: ic('<path d="m4 20 1-5L16 4l4 4L9 19z"/>') },
  { k: '$', t: 'Dificultad y sueldo', i: ic('<path d="M12 2v20M17 6c-6-4-12 0-8 4 2 2 6 2 8 4 3 5-6 7-11 3"/>') },
];
let enP = 0;
/* miniatura: la cara, o el cuerpo entero en las pestañas de cuerpo y ropa */
const mini = (L, lleno) =>
  lleno ? hornear(84, 84, 0.53, 79, 151, g => man(g, 0, 0, 1, L, { noShadow: 1 })) : hornear(58, 58, 0.66, 44, 50, g => head(g, L));
function carta(c, tx, on, f, ver) {
  const b = document.createElement('button');
  b.className = 'look';
  b.setAttribute('aria-pressed', on);
  b.setAttribute('aria-label', tx);
  if (c) b.append(c);
  if (ver) {
    const s = document.createElement('span');
    s.textContent = tx;
    b.append(s);
  }
  b.onclick = () => {
    audio();
    f();
    save();
    beep(380 + Math.random() * 200, 0.07);
  };
  return b;
}
function form() {
  const P = PARTES[enP],
    L = me(),
    tabs = $('tabs');
  if (!tabs.children.length)
    PARTES.forEach((p, i) => {
      const b = document.createElement('button');
      b.innerHTML = p.i;
      b.setAttribute('aria-label', p.t);
      b.onclick = () => {
        audio();
        enP = i;
        form();
        beep(300 + i * 40, 0.06);
      };
      tabs.append(b);
    });
  [...tabs.children].forEach((b, i) => (i === enP ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current')));
  $('pt').textContent = P.t;
  show('p-look', !!P.o);
  show('p-n', P.k === 'n');
  show('p-s', P.k === '$');
  if (P.o) {
    $('looks').classList.toggle('tres', P.o.length === 6);
    $('looks').replaceChildren(
      ...(P.ord || P.o.map((_, i) => i)).map(i =>
        carta(mini({ ...L, [P.k]: i }, P.lleno), P.o[i], L[P.k] === i, () => {
          L[P.k] = i;
          marca(P, i);
        }),
      ),
    );
    show('cols', !!P.cols);
    if (P.cols)
      $('cols').replaceChildren(
        ...P.cols.map((c, i) => {
          const b = document.createElement('button');
          b.className = 'sw';
          b.style.background = c;
          b.setAttribute('aria-label', 'Color ' + (i + 1));
          b.setAttribute('aria-pressed', L[P.col] === i);
          b.onclick = () => {
            audio();
            L[P.col] = i;
            save();
            form();
            beep(420 + i * 40, 0.06);
          };
          return b;
        }),
      );
  }
  if (P.k === 'n' && $('nombre') !== document.activeElement) $('nombre').value = L.n;
  if (P.k === '$') pago();
  $('sig').textContent = enP < PARTES.length - 1 ? 'Siguiente' : 'Elegir con quién subir';
}
const marca = (P, i) => [...$('looks').children].forEach((b, j) => b.setAttribute('aria-pressed', (P.ord ? P.ord[j] : j) === i));
function pago() {
  const gr = (id, op, v, set) => {
    const e = $(id);
    if (!e.children.length)
      op.forEach((t, i) => {
        const b = document.createElement('button');
        b.textContent = t;
        b.onclick = () => {
          audio();
          set(i);
          save();
          pago();
          beep(380 + i * 50, 0.07);
        };
        e.append(b);
      });
    [...e.children].forEach((b, i) => b.setAttribute('aria-pressed', i === v));
  };
  gr('o-dif', ['Fácil', 'Normal', 'Difícil'], G.dif, i => (G.dif = i));
  gr('o-mon', ['Pesos', 'Dólares'], G.usd, i => (G.usd = i));
  const r = $('sueldo');
  r.min = G.usd ? 1000 : 500000;
  r.max = G.usd ? 10000 : 5000000;
  r.step = G.usd ? 500 : 100000;
  r.value = sal();
  $('sout').textContent = money(sal());
  const v = vidas();
  $('snote').textContent =
    (G.usd ? 'Imposible' : G.sueldo < 15e5 ? 'Tranquilo' : G.sueldo < 3e6 ? 'Más tráfico' : 'Mucho más tráfico') +
    ' · ' +
    v +
    (v === 1 ? ' vida' : ' vidas');
}
function sorpresa() {
  for (const p of PARTES)
    if (p.o) {
      me()[p.k] = Math.floor(rnd(p.o.length));
      if (p.cols) me()[p.col] = Math.floor(rnd(p.cols.length));
    }
  save();
  form();
  [523, 659, 784].forEach((f, i) => beep(f, 0.08, 'square', 0.06, f, i * 0.07));
}
/* segundo paso: con quien subes */
function equipo() {
  mode = 'equipo';
  show('make', 0);
  show('par', 1);
  $('par').scrollTop = 0;
  formC();
}
function formC() {
  const el = $('o-con');
  if (!el.children.length)
    el.append(
      ...EQUIPO.map((e, i) =>
        carta(mini(e), e.t, 0, () => {
          G.con = i;
          formC();
        }),
      ),
      carta(
        null,
        'Subir solo',
        0,
        () => {
          G.con = EQUIPO.length;
          formC();
        },
        1,
      ),
    );
  [...el.children].forEach((b, i) => b.setAttribute('aria-pressed', i === G.con));
  show('r-nc', !!eq());
  if ($('nomc') !== document.activeElement) $('nomc').value = G.nc[G.con] || '';
}
/* los botones se conectan cuando juego.js ya definio $ */
function iniciaCreador() {
  /* tocar al personaje lo hace dar una vuelta */
  cv.addEventListener('pointerdown', () => {
    if (mode === 'create' || mode === 'equipo') {
      gente.v = T;
      beep(440, 0.18, 'square', 0.05, 880);
    }
  });
  $('sueldo').oninput = e => {
    G[G.usd ? 'dolar' : 'sueldo'] = +e.target.value;
    save();
    pago();
  };
  $('nombre').oninput = e => {
    me().n = e.target.value;
    save();
  };
  $('nomc').oninput = e => {
    G.nc[G.con] = e.target.value;
    save();
  };
  $('nombre').onkeydown = $('nomc').onkeydown = e => {
    if (e.key === 'Enter') e.target.blur();
  };
  $('azar').onclick = () => {
    audio();
    sorpresa();
  };
  $('sig').onclick = () => {
    audio();
    beep(520, 0.08);
    if (enP < PARTES.length - 1) {
      enP++;
      form();
    } else equipo();
  };
  $('volver').onclick = () => {
    audio();
    show('par', 0);
    home();
  };
  $('start').onclick = () => {
    audio();
    fresh();
    go(0);
  };
}
