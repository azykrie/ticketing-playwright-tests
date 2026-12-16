import { defineConfig, devices } from '@playwright/test';

/**
 * The app under test is ticketing-laravel-realtime (Laravel + Livewire).
 * Point BASE_URL at a running instance, e.g. `php artisan serve` locally.
 */
// Some sandboxed/CI networks only allow egress through a proxy given in
// HTTPS_PROXY. Playwright does not read that variable by itself, so pass it
// through when present. On a normal machine the variable is unset (or the
// target is localhost) and no proxy is used.
function proxyFromEnv() {
  const raw = process.env.HTTPS_PROXY ?? process.env.https_proxy;
  const base = process.env.BASE_URL ?? '';
  if (!raw || /127\.0\.0\.1|localhost/.test(base)) return undefined;
  try {
    const url = new URL(raw);
    return {
      server: `${url.protocol}//${url.host}`,
      ...(url.username
        ? { username: decodeURIComponent(url.username), password: decodeURIComponent(url.password) }
        : {}),
    };
  } catch {
    return undefined;
  }
}

export default defineConfig({
  testDir: './tests',
  timeout: 30_000,
  expect: { timeout: 10_000 },
  fullyParallel: false, // tests share one seeded app instance; keep serial for stability
  retries: process.env.CI ? 1 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: process.env.BASE_URL ?? 'http://127.0.0.1:8000',
    proxy: proxyFromEnv(),
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
  ],
});
