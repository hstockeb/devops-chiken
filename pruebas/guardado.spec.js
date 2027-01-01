/* Seguir una subida a medias y jugar sin internet */
const { test, expect } = require('@playwright/test');
test('guardado y sin internet', async ({ page: p, context: c }) => {
  const ok = (n, v) => expect.soft(v, n).toBeTruthy();
  await p.goto('/');
  await p.waitForFunction(() => navigator.serviceWorker.controller, null, { timeout: 20000 });
  ok('sin partida no ofrece seguir', await p.isHidden('#sigue'));
  await p.evaluate(() => {
    home();
    G.dif = 0;
    G.con = 2;
    fresh();
    go(0);
    G.min = 388;
    G.mon = 33;
    G.vid = 3;
    go(1);
    G.box = 5;
    G.tot = 7;
    go(2);
  });
  await p.reload();
  await p.waitForTimeout(600);
  ok('ofrece seguir', (await p.textContent('#sigue')) === 'Seguir: la subida');
  await p.tap('#emp');
  await p.waitForTimeout(200);
  await p.evaluate(() => {
    IN.t = 12.5;
  });
  await p.waitForTimeout(500);
  await p.tap('#sigue');
  await p.waitForTimeout(400);
  ok('retoma', await p.evaluate(() => mode === 'card' && G.stage === 2 && G.mon === 33 && G.vid === 3 && G.box === 5 && G.dif === 0 && G.con === 2));
  await p.evaluate(() => {
    turno();
    G.mini = { tickets: 2 };
    go(3);
  });
  await p.reload();
  await p.waitForTimeout(500);
  ok('turno', (await p.textContent('#sigue')) === 'Seguir: el turno');
  await p.tap('#sigue');
  ok('estrellas', await p.evaluate(() => mode === 'mini' && estre() === 2));
  await p.evaluate(() => {
    G.stage = 3;
    fin();
  });
  ok('al terminar se borra', await p.evaluate(() => !guardada()));
  await c.setOffline(true);
  await p.reload();
  await p.waitForTimeout(900);
  ok('sin internet abre', await p.evaluate(() => mode === 'intro' && document.fonts.check('8px "Press Start 2P"')));
  await p.tap('#emp');
  await p.waitForTimeout(1200);
  ok(
    'sin internet suena',
    await p.evaluate(async () => {
      const b = await Musica.archivo('ciudad');
      return b.duration > 20;
    }),
  );
});
