import { test, expect } from '../fixtures/test-fixtures';
import { uniqueTicket, uniqueUser } from '../utils/test-data';
import { ADMIN, AGENT, loginAs, openRowMenu, clickMenuItem } from '../utils/accounts';

const stamp = () => `${Date.now()}-${Math.floor(Math.random() * 100_000)}`;

test.describe('Admin — categories', () => {
  test.beforeEach(async ({ page }) => {
    await loginAs(page, ADMIN.email, ADMIN.password);
  });

  test('TC-CAT-01 admin can create, edit and delete a category', async ({ page }) => {
    const name = `E2E Category ${stamp()}`;
    const renamed = `${name} Renamed`;
    await page.goto('/categories');
    await page.getByRole('button', { name: /Add Category/ }).click();
    await page.getByPlaceholder('Category name').first().fill(name);
    await page.getByRole('button', { name: 'Save', exact: true }).first().click();
    await expect(page.getByText('Category created successfully!').first()).toBeVisible();
    await expect(page.getByRole('row').filter({ hasText: name })).toBeVisible();

    await openRowMenu(page, name);
    await clickMenuItem(page, 'Edit');
    await page.getByPlaceholder('Category name').nth(1).fill(renamed);
    await page.getByRole('button', { name: 'Save changes' }).first().click();
    await expect(page.getByText('Category updated successfully!').first()).toBeVisible();

    await openRowMenu(page, renamed);
    await clickMenuItem(page, 'Delete');
    await expect(page.getByText('Delete category?')).toBeVisible();
    await page.getByRole('button', { name: 'Delete', exact: true }).last().click();
    await expect(page.getByText('Category deleted successfully!').first()).toBeVisible();
    await expect(page.getByRole('row').filter({ hasText: renamed })).toHaveCount(0);
  });

  test('TC-CAT-02 duplicate category name is rejected', async ({ page }) => {
    await page.goto('/categories');
    await page.getByRole('button', { name: /Add Category/ }).click();
    await page.getByPlaceholder('Category name').first().fill('Technical');
    await page.getByRole('button', { name: 'Save', exact: true }).first().click();
    await expect(page.getByText(/name has already been taken/i)).toBeVisible();
  });

  test('TC-CAT-03 empty category name is rejected', async ({ page }) => {
    await page.goto('/categories');
    await page.getByRole('button', { name: /Add Category/ }).click();
    await page.getByRole('button', { name: 'Save', exact: true }).first().click();
    await expect(page.getByText(/name field is required/i)).toBeVisible();
  });
});

test.describe('Admin — users', () => {
  test.beforeEach(async ({ page }) => {
    await loginAs(page, ADMIN.email, ADMIN.password);
  });

  test('TC-USR-01 admin can create a user and find it via search', async ({ page }) => {
    const u = uniqueUser();
    await page.goto('/users');
    await page.getByRole('button', { name: /Add User/ }).click();
    await expect(page.getByLabel('Name', { exact: true }).first()).toBeVisible();
    await page.getByLabel('Name', { exact: true }).first().fill(u.name);
    await page.getByLabel('Email', { exact: true }).first().fill(u.email);
    await page.getByLabel('Password', { exact: true }).first().fill(u.password);
    await page.locator('select').nth(1).selectOption('agent');
    await page.getByRole('button', { name: 'Save', exact: true }).first().click();
    await expect(page.getByText('User created successfully!').first()).toBeVisible();
    await page.getByPlaceholder('Search name or email...').fill(u.email);
    await page.waitForTimeout(800);
    await page.waitForLoadState('networkidle');
    const row = page.getByRole('row').filter({ hasText: u.email }).first();
    await expect(page.locator('tr:visible').filter({ hasText: u.email }).first()).toBeVisible();
    await expect(row.getByText('Agent', { exact: true })).toBeVisible();
  });

  test('TC-USR-02 admin can edit a user role and delete the user', async ({ page }) => {
    const u = uniqueUser();
    await page.goto('/users');
    await page.getByRole('button', { name: /Add User/ }).click();
    await expect(page.getByLabel('Name', { exact: true }).first()).toBeVisible();
    await page.getByLabel('Name', { exact: true }).first().fill(u.name);
    await page.getByLabel('Email', { exact: true }).first().fill(u.email);
    await page.getByLabel('Password', { exact: true }).first().fill(u.password);
    await page.locator('select').nth(1).selectOption('user');
    await page.getByRole('button', { name: 'Save', exact: true }).first().click();
    await expect(page.getByText('User created successfully!').first()).toBeVisible();

    await page.getByPlaceholder('Search name or email...').fill(u.email);
    await page.waitForTimeout(800);
    await page.waitForLoadState('networkidle');
    await openRowMenu(page, u.email);
    await clickMenuItem(page, 'Edit');
    await page.locator('select').last().selectOption('agent');
    await page.getByRole('button', { name: 'Save changes' }).first().click();
    await expect(page.getByText('User updated successfully!').first()).toBeVisible();

    await page.getByPlaceholder('Search name or email...').fill(u.email);
    await page.waitForTimeout(800);
    await page.waitForLoadState('networkidle');
    await openRowMenu(page, u.email);
    await clickMenuItem(page, 'Delete');
    await expect(page.getByText('Delete user?')).toBeVisible();
    await page.getByRole('button', { name: 'Delete', exact: true }).last().click();
    await expect(page.getByText('User deleted successfully!').first()).toBeVisible();
  });

  test('TC-USR-03 creating a user with duplicate email is rejected', async ({ page }) => {
    await page.goto('/users');
    await page.getByRole('button', { name: /Add User/ }).click();
    await expect(page.getByLabel('Name', { exact: true }).first()).toBeVisible();
    await page.getByLabel('Name', { exact: true }).first().fill('Duplicate Admin');
    await page.getByLabel('Email', { exact: true }).first().fill(ADMIN.email);
    await page.getByLabel('Password', { exact: true }).first().fill('Playwright#2026');
    await page.getByRole('button', { name: 'Save', exact: true }).first().click();
    await expect(page.getByText(/email has already been taken/i)).toBeVisible();
  });

  test('TC-USR-04 role filter narrows the user list', async ({ page }) => {
    await page.goto('/users');
    await page.locator('select').filter({ has: page.locator('option[value="admin"]') }).first().selectOption('admin');
    await page.waitForLoadState('networkidle');
    await expect(page.getByRole('row').filter({ hasText: ADMIN.email })).toBeVisible();
    await expect(page.getByRole('row').filter({ hasText: AGENT.email })).toHaveCount(0);
  });
});

test.describe('RBAC & misc', () => {
  test('TC-RBAC-01 agent cannot open admin pages', async ({ page }) => {
    await loginAs(page, AGENT.email, AGENT.password);
    expect((await page.goto('/users'))?.status()).toBe(403);
    expect((await page.goto('/categories'))?.status()).toBe(403);
  });

  test('TC-RBAC-02 regular user cannot open categories page', async ({ page, registeredUser }) => {
    void registeredUser;
    expect((await page.goto('/categories'))?.status()).toBe(403);
  });

  test('TC-AUTH-09 logout returns to login and dashboard is protected again', async ({ page, registeredUser }) => {
    void registeredUser;
    await page.goto('/dashboard');
    // Profile dropdown in the sidebar (desktop) — click the user name trigger.
    await page.getByText(registeredUser.name).first().click();
    await page.getByRole('menuitem', { name: /Logout/ }).click();
    await expect(page).toHaveURL(/\/login/);
    await page.goto('/dashboard');
    await expect(page).toHaveURL(/\/login/);
  });

  test('TC-AUTH-10 login is rate limited after repeated failures', async ({ page, loginPage }) => {
    const email = `ratelimit.${stamp()}@example.test`;
    await loginPage.goto();
    for (let i = 0; i < 6; i++) {
      await loginPage.login(email, 'WrongPassword#1');
      await page.waitForTimeout(400);
    }
    await expect(page.getByText(/too many attempts/i)).toBeVisible();
  });

  test('TC-AUTH-11 register rejects invalid email format', async ({ page, registerPage }) => {
    await registerPage.goto();
    await registerPage.register('Bad Email', 'not-an-email', 'Playwright#2026');
    await expect(page).toHaveURL(/\/register/);
  });

  test('TC-DASH-01 dashboard shows stats and latest tickets', async ({ page, registeredUser, ticketsPage }) => {
    void registeredUser;
    const t = uniqueTicket();
    await ticketsPage.goto();
    await ticketsPage.createTicket(t.title, t.description);
    await page.goto('/dashboard');
    await expect(page.getByText('Latest tickets')).toBeVisible();
    await expect(page.getByText(t.title).first()).toBeVisible();
  });

  test('TC-BUG-02 known bug: how-to-use page loads without Flux Pro', async ({ page, registeredUser }) => {
    test.fail(true, 'Known app bug: flux:accordion is Pro-only; /how-to-use returns 500 on free Flux');
    void registeredUser;
    const response = await page.goto('/how-to-use');
    expect(response?.status()).toBe(200);
  });
});
