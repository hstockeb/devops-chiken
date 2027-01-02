/* Minijuego del baño: mandos reales con el dedo y el teclado, reglas y señor del aseo */
const { test, expect } = require('@playwright/test');
test('el baño', async ({ page: p, context: c }) => {
  const err = [];
  p.on('pageerror', e => err.push(e.message));
  const ev = (f, a) => p.evaluate(f, a),
    ok = (n, v) => expect.soft(v, n).toBeTruthy();
  await p.goto('/');
  await p.waitForTimeout(700);
  const abreB = async () => {
    await ev(() => {
      show('intro', 0);
      turno(2);
    });
    await p.tap('.tareas button:nth-child(5)');
    await p.tap('.ficha .go');
    await ev(() => (M.tir = 999));
  };
  await abreB();
  const cd = await c.newCDPSession(p),
    t = (type, ...q) => cd.send('Input.dispatchTouchEvent', { type, touchPoints: q.map(([x, y], id) => ({ x, y, id })) });
  const z = await p.locator('.cruz').boundingBox(),
    s = await p.locator('.salta').boundingBox(),
    en = (x, y) => [z.x + z.width * (0.5 + x * 0.35), z.y + z.height * (0.5 + y * 0.35)],
    sal = [s.x + s.width / 2, s.y + s.height / 2];
  const x0 = await ev(() => M.p.x);
  await t('touchStart', en(1, 0));
  await p.waitForTimeout(400);
  ok('camina con la cruz', (await ev(() => M.p.x)) > x0 + 8);
  await t('touchStart', en(1, 0), sal);
  await p.waitForTimeout(120);
  ok('salta mientras camina', await ev(() => M.p.h > 2 && joy.x === 1));
  await t('touchMove', en(-1, 0), sal);
  await p.waitForTimeout(60);
  ok('deslizar el pulgar cambia de lado', await ev(() => joy.x === -1));
  await t('touchEnd');
  await p.waitForTimeout(700);
  ok('soltar detiene', await ev(() => !joy.x && !joy.y && M.p.h === 0));
  await ev(() => (M.p.x = M.es[0].x + 3));
  await p.keyboard.down('ArrowUp');
  await p.waitForTimeout(1700);
  await p.keyboard.up('ArrowUp');
  ok('sube la escalera con teclado', await ev(() => M.p.f === 1 && !M.p.es));
  const r = await ev(() => {
    window.requestAnimationFrame = () => 0;
    const R = [],
      o = (n, v, x = '') => R.push((v ? 'ok   ' : 'FAIL ') + n + ' ' + x),
      pasa = s => {
        for (let i = 0; i < s * 60 && !M.fin; i++) upMini(1 / 60);
      },
      pon = q => Object.assign(M.p, { es: null, h: 0, vy: 0, inv: 0, cae: 0 }, q),
      rollo = (f, x) => M.ro.push({ f, x, h: 0, v: 50, g: 0, vi: {} });
    pon({ f: 1, x: M.w * 0.5 });
    M.rob = [];
    const v = M.vid;
    rollo(1, M.p.x - 24);
    pasa(0.9);
    o('un rollo golpea', M.vid === v - 1 && M.gol === 1);
    pasa(3.5);
    M.ro = [];
    pon({ f: 1, x: M.w * 0.5 });
    rollo(1, M.p.x - 24);
    pasa(0.22);
    joy.s = 0.14;
    pasa(0.9);
    o('se puede saltar', M.vid === v - 1 && M.sal === 1, M.vid + ' ' + M.sal);
    M.ro = [];
    pon({ f: 1, x: M.sop.x });
    pasa(0.05);
    rollo(1, M.p.x + 30);
    M.p.c = 1;
    M.ro[0].x = M.p.x + 12;
    pasa(0.1);
    o('el sopapo rompe rollos', M.ro.length === 0 && M.vid === v - 1);
    M.as.c = 0;
    M.as.t = 99;
    pon({ f: 5, x: M.w * 0.35 });
    pasa(0.1);
    o('el señor del aseo cierra al llegar', M.as.c === 1);
    M.as.bal = null;
    joy.x = 1;
    pasa(2);
    o('cerrado no se entra', !M.ok && M.p.x < M.w * B_PTA - 20);
    pasa(4);
    o('cuando abre se entra', M.ok > 0);
    pasa(4);
    o('termina con estrellas', M.fin === 1 && jBano.est(M) === 2 && G.mini.bano === 2, $('mg').textContent);
    /* sin vidas */
    abre('bano', jBano);
    medMini(M);
    M.ini = 1;
    jBano.ini(M);
    for (let i = 0; i < 9; i++) {
      M.p.inv = M.p.cae = 0;
      jBano.golpe(M);
    }
    pasa(2);
    o('sin vidas termina en cero', M.fin === 1 && jBano.est(M) === 0);
    return R;
  });
  expect(r.filter(x => x.startsWith('FAIL'))).toEqual([]);
  expect(err).toEqual([]);
});
