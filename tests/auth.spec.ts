import { test, expect } from '../fixtures/test-fixtures';
import { uniqueUser } from '../utils/test-data';

test.describe('Authentication', () => {
  test('TC-AUTH-01 register with valid data lands on dashboard', async ({
    registerPage,
    dashboardPage,
  }) => {
    const user = uniqueUser();
    await registerPage.goto();
    await registerPage.register(user.name, user.email, user.password);
    await dashboardPage.expectLoaded(user.name);
  });

  test('TC-AUTH-02 register rejects password shorter than 8 characters', async ({
    page,
    registerPage,
  }) => {
    const user = uniqueUser();
    await registerPage.goto();
    await registerPage.register(user.name, user.email, 'short', 'short');
    await expect(page).toHaveURL(/\/register/);
    // Laravel's validation message (not the always-visible field hint
    // "Must be at least 8 characters long.").
    await expect(page.getByText(/password field must be at least 8 characters/i)).toBeVisible();
  });

  test('TC-AUTH-03 register rejects mismatched password confirmation', async ({
    page,
    registerPage,
  }) => {
    const user = uniqueUser();
    await registerPage.goto();
    await registerPage.register(user.name, user.email, user.password, 'Different#2026');
    await expect(page).toHaveURL(/\/register/);
    await expect(page.getByText(/confirmation does not match/i)).toBeVisible();
  });

  test('TC-AUTH-04 register rejects duplicate email', async ({ page, registerPage, dashboardPage }) => {
    const user = uniqueUser();
    await registerPage.goto();
    await registerPage.register(user.name, user.email, user.password);
    await dashboardPage.expectLoaded(user.name);

    await page.context().clearCookies();
    await registerPage.goto();
    await registerPage.register('Copy Cat', user.email, user.password);
    await expect(page).toHaveURL(/\/register/);
    await expect(page.getByText(/email has already been taken/i)).toBeVisible();
  });

  test('TC-AUTH-05 login with valid credentials lands on dashboard', async ({
    page,
    registeredUser,
    loginPage,
    dashboardPage,
  }) => {
    await page.context().clearCookies();
    await loginPage.goto();
    await loginPage.login(registeredUser.email, registeredUser.password);
    await dashboardPage.expectLoaded(registeredUser.name);
  });

  test('TC-AUTH-06 login with wrong password shows error and stays on login', async ({
    page,
    registeredUser,
    loginPage,
  }) => {
    await page.context().clearCookies();
    await loginPage.goto();
    await loginPage.login(registeredUser.email, 'WrongPassword#1');
    await expect(page).toHaveURL(/\/login/);
    await loginPage.expectError('Email or password is incorrect.');
  });

  test('TC-AUTH-07 guest is redirected from dashboard to login', async ({ page }) => {
    await page.goto('/dashboard');
    await expect(page).toHaveURL(/\/login/);
  });

  test('TC-AUTH-08 regular user cannot open admin-only users page', async ({
    page,
    registeredUser,
  }) => {
    void registeredUser; // fixture registers + logs in
    const response = await page.goto('/users');
    expect(response?.status()).toBe(403);
  });
});
