/* Luces, lluvia, neblina y particulas */
const { test, expect } = require('@playwright/test');
test('clima, luces y particulas', async ({ page: p }) => {
  const err = [];
  p.on('pageerror', e => err.push(e.message));
  await p.goto('/');
  await p.waitForTimeout(700);
  const r = await p.evaluate(() => {
    const R = [],
      ok = (n, v, x = '') => R.push((v ? 'ok   ' : 'FAIL ') + n + ' ' + x);
    window.requestAnimationFrame = () => 0;
    const en = (st, f) => {
      fresh();
      go(st);
      $('btns').firstChild.click();
      size();
      S.cd = -1;
      S.next = 999;
      S.pos = S.n * SL * f;
      S.seg.forEach(s => {
        s.hz = 0;
        s.sem = 0;
        s.lomo = 0;
        s.c = 0;
      });
      S.v = 3000;
      S.px = 0;
      for (let i = 0; i < 420 && mode === 'play'; i++) {
        S.v = 3000;
        tick(1 / 60);
      }
    };
    en(0, 0.64);
    ok('llueve en el barrio', S.llu > 0.8, S.llu);
    draw();
    en(2, 0.2);
    ok('hay neblina en el valle', S.neb > 0.7 && S.llu < 0.01, S.neb);
    draw();
    en(0, 0.84);
    S.seg[Math.floor(S.pos / SL) + 20].sem = 1;
    motorS = 'g';
    {
      const b = Math.floor(S.pos / SL),
        L = luces(
          S,
          1,
          b,
          0,
          () => 0,
          () => 0,
        );
      ok(
        'hasta 16 luces y las cercanas primero',
        !GPU.hay() || (L.length > 3 && L.length <= 16 && L.every((l, i) => !i || L[i - 1].z <= l.z)),
        L.length,
      );
    }
    golpe(S);
    ok('el choque suelta restos', S.par_.length > 10 && S.imp === 0);
    draw();
    for (let i = 0; i < 90; i++) tick(1 / 60);
    ok('los restos desaparecen', S.par_.length === 0);
    for (const k of ['c', 'g']) {
      motorS = k;
      draw();
    }
    return R;
  });
  expect(r.filter(x => x.startsWith('FAIL'))).toEqual([]);
  expect(err).toEqual([]);
});
