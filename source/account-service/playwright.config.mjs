import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir:'./tests/browser', workers:1, fullyParallel:false, reporter:'list',
  use:{ baseURL:'http://127.0.0.1:8788', trace:'retain-on-failure', locale:'ru-RU',
    launchOptions:{ executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE || undefined } },
  projects:[{ name:'chromium', use:{...devices['Desktop Chrome']} }],
  webServer:{command:`"${process.execPath}" scripts/dev-test.mjs`, url:'http://127.0.0.1:8788/account/', reuseExistingServer:false, timeout:30000},
});
