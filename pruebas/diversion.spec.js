/* Racha, fantasma, atajos y taller */
const { test, expect } = require('@playwright/test');
test('racha, fantasma, atajos y taller', async ({ page: p }) => {
  const err = [];
  p.on('pageerror', e => err.push(e.message));
  await p.goto('/');
  await p.waitForTimeout(700);
  const r = await p.evaluate(() => {
    const R = [],
      ok = (n, v, x = '') => R.push((v ? 'ok   ' : 'FAIL ') + n + ' ' + x);
    window.requestAnimationFrame = () => 0;
    const ini = (i = 0) => {
        fresh();
        go(i);
        $('btns').firstChild.click();
        S.cd = -1;
        S.next = 999;
      },
      limpia = () =>
        S.seg.forEach(s => {
          s.hz = 0;
          s.sem = 0;
          s.lomo = 0;
          s.c = 0;
        });
    const seg = n => S.seg[Math.floor((S.pos + ZP) / SL) + n],
      corre = (n, v) => {
        for (let i = 0; i < n && mode === 'play'; i++) {
          if (v) S.v = v;
          tick(1 / 60);
        }
      };
    ini();
    limpia();
    S.px = 0;
    for (const n of [20, 34, 48]) {
      const s = seg(n);
      s.hz = 'roca';
      s.hx = 0.5;
    }
    corre(70, VM);
    ok('esquivar seguido multiplica', G.mon === 6 && S.rn === 3 && G.vid === vidas(), JSON.stringify([G.mon, S.rn, G.vid]));
    {
      const s = seg(12);
      s.hz = 'roca';
      s.hx = S.px;
    }
    corre(30, VM);
    ok('chocar corta la racha', S.rn === 0 && G.vid === vidas() - 1);
    G.mj = { par: 1 };
    ini();
    limpia();
    {
      const s = seg(12);
      s.hz = 'roca';
      s.hx = S.px;
    }
    corre(30, VM);
    ok('parachoques aguanta uno', S.par === 0 && G.vid === vidas());
    G.mj = {};
    for (const e of [0, 2]) {
      ini(e);
      const t = S.seg.map((s, i) => (s.at ? i : -1)).filter(i => i >= 0),
        at = S.seg[t[0]].at;
      limpia();
      ok('hay atajos ' + e, t.length > 250);
      S.pos = (t[0] + 20) * SL - ZP;
      S.px = at * 1.35;
      S.v = VM;
      corre(90);
      const a = S.v;
      S.pos = (t[0] - 200) * SL - ZP;
      S.px = at * 1.35;
      S.gra = 0;
      S.v = VM;
      corre(90);
      ok('el atajo es rapido y afuera es lento', a > S.v * 1.8, a + ' ' + S.v);
    }
    localStorage.removeItem('turno-fant');
    fants = null;
    ini();
    ok('sin fantasma al principio', !S.gh);
    limpia();
    corre(60 * 200, VM * 1.5);
    const t0 = leeF().o1;
    ok('queda el fantasma', t0 && t0.t > 10 && t0.d.length > 60, t0 && t0.t);
    ini();
    limpia();
    ok('aparece el fantasma', !!S.gh);
    corre(60 * 200, VM * 1.2);
    ok('uno peor no lo reemplaza', leeF().o1.t === t0.t);
    {
      const [z] = dondeF(t0, t0.t / 2);
      ok('el fantasma avanza', z > SL * 1000 && z < SL * 1900, z / SL);
    }
    G.alc = 45;
    G.mj = {};
    taller();
    $('tl').children[0].click();
    ok('compra motor', G.alc === 15 && mej('mot') === 1);
    $('tl').children[1].click();
    ok('sin monedas no compra', mej('neu') === 0 && G.alc === 15);
    return R;
  });
  expect(r.filter(x => x.startsWith('FAIL'))).toEqual([]);
  expect(err).toEqual([]);
});
