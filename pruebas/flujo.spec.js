/* Una partida completa con toques, como en un telefono */
const { test, expect } = require('@playwright/test');
test('partida completa', async ({ page: p, context: c }) => {
  const err = [];
  p.on('pageerror', e => err.push(e.message));
  await p.goto('/');
  await p.waitForTimeout(700);
  await p.tap('#emp');
  await p.waitForTimeout(600);
  await p.tap('#c');
  const ev = f => p.evaluate(f),
    ok = (n, v) => expect.soft(v, n).toBeTruthy();

  const tab = n => p.tap('#tabs button:nth-child(' + n + ')');
  await tab(1);
  await p.tap('#looks .look:nth-child(6)');
  ok('cuerpo', await ev(() => me().body === 5));
  await tab(3);
  await p.tap('#looks .look:nth-child(5)');
  await p.tap('#cols .sw:nth-child(8)');
  ok('pelo y color', await ev(() => me().hair === 4 && me().hc === 7 && me().body === 5));
  await tab(8);
  ok('nombre parte vacio', await ev(() => $('nombre').value === ''));
  await tab(9);
  await ev(() => {
    const e = $('sueldo');
    e.value = 4000000;
    e.dispatchEvent(new Event('input'));
  });
  ok('sueldo', await ev(() => $('sout').textContent === '$4.000.000'));
  await p.tap('#azar');
  ok('al azar', await ev(() => PARTES.every(q => !q.o || me()[q.k] < q.o.length)));
  await tab(9);
  await p.tap('#sig');
  await p.tap('#o-con button:nth-child(5)');
  ok('solo', await ev(() => !eq()));
  await p.tap('#o-con button:nth-child(4)');
  await p.tap('#start');
  ok('tarjeta', await ev(() => mode === 'card'));
  await p.waitForTimeout(500);
  await p.tap('#btns button');
  const hold = async (q, ms) => {
    const r = await p.locator(q).boundingBox();
    await p.mouse.move(r.x + r.width / 2, r.y + r.height / 2);
    await p.mouse.down();
    await p.waitForTimeout(ms);
    await p.mouse.up();
  };
  await p.waitForTimeout(3600);
  let x = await ev(() => S.px);
  await hold('#kl', 600);
  let y = await ev(() => S.px);
  ok('izquierda ' + x.toFixed(2) + '→' + y.toFixed(2), y < x - 0.1);
  await hold('#kr', 600);
  ok('derecha', (await ev(() => S.px)) > y + 0.1);
  await p.waitForTimeout(300);
  ok('se suelta', await ev(() => key.r === 0 && key.l === 0));
  await p.waitForTimeout(3500);
  ok('audio andando', await ev(() => ac && ac.state === 'running'));
  await p.tap('#mute');
  ok('silencio', await ev(() => snd === false));
  await ev(() => {
    clearKeys();
    go(1);
  });
  await p.waitForTimeout(200);
  await p.tap('#btns button');
  await p.waitForTimeout(300);
  {
    const cd = await c.newCDPSession(p),
      t = (type, x, y) => cd.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
    const q = await ev(() => {
      const u = W / innerWidth,
        k = S.pz.find(k => k.f.length !== k.f[0].length) || S.pz[0];
      window.K = k;
      window.F0 = JSON.stringify(k.f);
      return [k.sx / u, k.sy / u];
    });
    await p.touchscreen.tap(q[0], q[1]);
    await p.waitForTimeout(80);
    ok('toque gira', await ev(() => JSON.stringify(K.f) !== F0 && !K.in));
    const d = await ev(() => {
      const u = W / innerWidth,
        [a, b] = aP(S, K.f[0].length / 2, K.f.length / 2);
      return [a / u, b / u + 46];
    });
    await t('touchStart', q[0], q[1]);
    await t('touchMove', q[0] - 20, q[1] - 40);
    await t('touchMove', d[0], d[1]);
    await t('touchEnd');
    await p.waitForTimeout(80);
    ok('arrastre pone en la esquina', await ev(() => K.in && K.x === 0 && K.y === 0 && G.box === 1));
    const e = await ev(() => {
      const u = W / innerWidth,
        [a, b] = aP(S, 0.5, 0.5);
      return [a / u, b / u];
    });
    await t('touchStart', ...e);
    await t('touchMove', e[0] + 30, e[1] + 200);
    await t('touchMove', 200, 560);
    await t('touchEnd');
    await p.waitForTimeout(80);
    ok('sacar la caja', await ev(() => !K.in && G.box === 0));
    const f = await ev(() => {
      S.cold = 0.8;
      return S.fg.map(v => (v * innerWidth) / W);
    });
    await p.touchscreen.tap(...f);
    await p.waitForTimeout(500);
    ok('fuego calienta', await ev(() => S.cold < 0.7));
  }
  await ev(() => {
    G.box = 4;
    go(2);
  });
  await p.waitForTimeout(200);
  await p.tap('#btns button');
  await ev(() => {
    S.cd = 0;
    S.pos = S.n * 200 * 0.7;
    S.cars = [];
  });
  await p.waitForTimeout(300);
  ok('aparece visera', await p.locator('#ka').isVisible());
  await p.tap('#ka');
  await p.waitForTimeout(400);
  ok('baja visera', await ev(() => S.visor === 1 && S.vis > 0.7));
  await ev(() => {
    S.pos = S.n * 200 - 3000;
  });
  await p.waitForTimeout(4500);
  ok('llega y abre el turno', await ev(() => mode === 'mini' && G.stage === 3));
  const T = async (x, y) => p.touchscreen.tap(x, y),
    cs = (x, y) => [x, y];
  for (const [i, n] of [
    [1, 'tickets'],
    [3, 'fibras'],
    [4, 'bodega'],
    [5, 'baño'],
  ]) {
    await p.tap(`.tareas button:nth-child(${i})`);
    await p.waitForTimeout(150);
    await p.tap('.ficha .go');
    await p.waitForTimeout(200);
    if (i === 1) {
      for (let k = 0; k < 3; k++) {
        const q = await ev(() => M.q[1]);
        await p.tap(`.mbot button:nth-child(${q + 1})`);
        await p.waitForTimeout(60);
      }
      ok('tickets con toques', await ev(() => M.pts === 3));
    }
    if (i === 3) {
      const q = await ev(() => M.j.pto(M, M.act, 1).map(v => v / M.u));
      await T(...q);
      await p.waitForTimeout(60);
      ok('fibra con toque', await ev(() => M.ok === 1));
    }
    if (i === 4) {
      const q = await ev(() => {
        const g = a => {
          const r = M.j.geo(M, a);
          return [r.x / M.u, r.yb / M.u - 20];
        };
        return [g(0), g(M.E.length - 1)];
      });
      await T(...q[0]);
      await T(...q[1]);
      await p.waitForTimeout(60);
      ok('mueve una caja', await ev(() => M.mv === 1));
      await p.tap('#mg .alt');
      ok('deshacer', await ev(() => M.E[M.E.length - 1].length === 0));
    }
    if (i === 5) {
      const q = await ev(() => {
        const k = M.pu.find(q => q.e === 'oc' && q.i > 2);
        k.e = 'li';
        k.t = 9;
        const [x, y, w, h] = M.z;
        return [(x + w * M.j.px(k.i)) / M.u, (y + h * 0.3) / M.u];
      });
      await T(...q);
      await p.waitForTimeout(5200);
      ok('llega al baño', await ev(() => M.ok === 1));
    }
    if (i === 1) {
      await ev(() => {
        M.pts = 30;
        M.t = 0;
      });
      await p.waitForTimeout(200);
      await p.tap('.ficha .go');
    } else await p.tap('#mx');
    await p.waitForTimeout(150);
  }
  ok('estrellas guardadas', await ev(() => G.mini.tickets === 3));
  await p.tap('#mg .go');
  await p.waitForTimeout(200);
  ok('termina en el observatorio', await ev(() => mode === 'fin' && /Estrellas del turno: 3/.test($('cd').textContent)));
  await p.tap('#btns button');
  ok('otra subida reinicia', await ev(() => G.stage === 0 && G.mon === 0 && G.lost === 0 && G.min === 375 && !G.mini));

  expect(err).toEqual([]);
});
