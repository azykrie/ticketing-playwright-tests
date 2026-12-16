import { test, expect } from '@playwright/test';

/**
 * HTTP-level checks via Playwright's request context.
 * Note: the app exposes no REST API (routes are web + broadcast channels only),
 * so these cover status codes, auth redirects, and error pages instead.
 */
test.describe('HTTP behaviour', () => {
  test('TC-HTTP-01 login page returns 200', async ({ request }) => {
    const response = await request.get('/login');
    expect(response.status()).toBe(200);
    expect(await response.text()).toContain('Login');
  });

  test('TC-HTTP-02 protected pages redirect guests to login', async ({ request }) => {
    for (const path of ['/dashboard', '/tickets', '/users', '/categories']) {
      const response = await request.get(path, { maxRedirects: 0 });
      expect(response.status(), path).toBe(302);
      expect(response.headers()['location'], path).toContain('/login');
    }
  });

  test('TC-HTTP-03 unknown URL returns 404', async ({ request }) => {
    const response = await request.get('/this-page-does-not-exist-e2e');
    expect(response.status()).toBe(404);
  });
});
