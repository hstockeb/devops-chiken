/* Reglas de la pista: obstaculos, semaforos, tiempo y dolares */
const { test, expect } = require('@playwright/test');
test('reglas de la pista', async ({ page: p }) => {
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
      S.cd = -2;
      S.next = 999;
      S.told.z = undefined;
    };
    const limpia = () =>
      S.seg.forEach(s => {
        s.hz = 0;
        s.sem = 0;
        s.lomo = 0;
        s.muro = 0;
      });
    const paso = (f, v = VM) => {
      S.v = v;
      const n = Math.floor((S.pos + 1500) / 200) + 15;
      f(S.seg[n]);
      S.seg.forEach(s => (s.c = 0));
      for (let i = 0; i < 60; i++) {
        S.v = Math.min(S.v, v);
        tick(1 / 60);
      }
    };
    const t = (n, f, mon, px, ck, v) => {
      ini();
      limpia();
      G.mon = mon;
      S.px = px;
      paso(f, v);
      ok(n, ck(), JSON.stringify([G.mon, G.vid, S.v | 0]));
    };
    t(
      'asaltante roba 10',
      s => {
        s.hz = 'ladron';
        s.hx = 0.5;
      },
      30,
      0.5,
      () => G.mon === 20 && G.vid === 6,
    );
    t(
      'asaltante sin monedas quita vida',
      s => {
        s.hz = 'ladron';
        s.hx = 0.5;
      },
      0,
      0.5,
      () => G.vid === 5,
    );
    t(
      'bache no quita vida',
      s => {
        s.hz = 'bache';
        s.hx = 0.5;
      },
      5,
      0.5,
      () => G.vid === 6 && S.seg.some(q => q.used === 2),
    );
    t(
      'lomo rapido cuesta 3',
      s => {
        s.lomo = 2;
      },
      10,
      0.5,
      () => G.mon === 7,
    );
    t(
      'lomo lento gratis',
      s => {
        s.lomo = 2;
      },
      10,
      0.5,
      () => G.mon === 10,
      VM * 0.4,
    );
    t(
      'roja multa',
      s => {
        s.sem = 1;
        s.rojo = 9;
      },
      30,
      0.5,
      () => G.mon === 20 && G.rojos === 1,
    );
    t(
      'verde premia',
      s => {
        s.sem = 1;
        s.rojo = 0;
      },
      30,
      0.5,
      () => G.mon === 32 && !G.rojos,
    );
    t(
      'completo protege',
      s => {
        s.hz = 'completo';
        s.hx = 0.5;
      },
      30,
      0.5,
      () => S.esc > 0,
    );
    S.seg[Math.floor((S.pos + 1500) / 200) + 3].hz = 'roca';
    S.seg[Math.floor((S.pos + 1500) / 200) + 3].hx = S.px;
    for (let i = 0; i < 20; i++) tick(1 / 60);
    ok('choque con completo', G.vid === 6);
    t(
      'perro choca',
      s => {
        s.hz = 'perro';
        s.hx = 0.5;
      },
      30,
      0.5,
      () => G.vid === 5,
    );
    ini();
    limpia();
    key.a = 1;
    for (let i = 0; i < 60 * 140 && mode === 'play'; i++) tick(1 / 60);
    ok('se acaba el tiempo', mode === 'muerto' && $('ct').textContent === '¡Llegaste tarde!', $('hora').textContent + ' ' + $('cp').textContent);
    $('btns').firstChild.click();
    $('btns').firstChild.click();
    ok('repite etapa', mode === 'play' && G.min === 375 && G.vid === 6);
    G.usd = 1;
    let pasa = 0;
    for (let i = 0; i < 40; i++) {
      ini(2);
      S.pos = S.n * 200 * 0.93 - 9000;
      S.inv = 99;
      S.esc = 99;
      S.v = VM;
      S.px = -1.4 + i * 0.068;
      for (let k = 0; k < 200 && mode === 'play'; k++) tick(1 / 60);
      if (mode !== 'muerto') pasa++;
    }
    ok('dolares imposible', pasa === 0, $('cp').textContent);
    G.usd = 0;
    return R;
  });

  expect(r.filter(x => x.startsWith('FAIL'))).toEqual([]);
  expect(err).toEqual([]);
});
