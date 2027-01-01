/* El suelo de la tarjeta grafica y el del procesador deben verse iguales */
const { test, expect } = require('@playwright/test');
test('los dos suelos coinciden', async ({ page: p }) => {
  await p.goto('/');
  await p.waitForTimeout(700);
  const d = await p.evaluate(() => {
    if (!GPU.hay()) return null;
    GPU.quieto = true; /* sin las luces extra, que solo existen en la tarjeta grafica */
    window.requestAnimationFrame = () => 0;
    const o = [];
    for (const [e, fs] of [
      [0, [0.02, 0.2, 0.51, 0.73, 0.9]],
      [2, [0.05, 0.225, 0.45, 0.6, 0.84, 0.95]],
    ]) {
      go(e);
      $('btns').firstChild.click();
      size();
      S.cd = 0;
      for (const f of fs) {
        S.pos = S.n * SL * f;
        const q = ['c', 'g'].map(k => {
          motorS = k;
          drDrive(S);
          return X.getImageData(0, 0, W, H).data;
        });
        let n = 0;
        for (let i = 0; i < q[0].length; i += 4)
          if (Math.abs(q[0][i] - q[1][i]) + Math.abs(q[0][i + 1] - q[1][i + 1]) + Math.abs(q[0][i + 2] - q[1][i + 2]) > 12) n++;
        o.push((400 * n) / q[0].length);
      }
    }
    return o;
  });
  test.skip(d === null, 'sin WebGL2');
  expect(Math.max(...d)).toBeLessThan(0.2);
});
