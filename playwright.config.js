const { defineConfig } = require('@playwright/test');
module.exports = defineConfig({
  testDir: 'pruebas',
  timeout: 90000,
  fullyParallel: true,
  use: {
    baseURL: 'http://127.0.0.1:8125/',
    viewport: { width: 390, height: 700 },
    deviceScaleFactor: 2,
    hasTouch: true,
    isMobile: true,
    launchOptions: {
      args: ['--autoplay-policy=user-gesture-required', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
    },
  },
  webServer: { command: 'npx http-server -s -c-1 -a 127.0.0.1 -p 8125 .', url: 'http://127.0.0.1:8125/', reuseExistingServer: true },
});
