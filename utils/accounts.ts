import type { Page } from '@playwright/test';

/** Seeded QA accounts on the test instance (override via env). */
export const ADMIN = {
  email: process.env.ADMIN_EMAIL ?? 'qa.admin@example.test',
  password: process.env.ADMIN_PASSWORD ?? 'Playwright#2026',
};
export const AGENT = {
  email: process.env.AGENT_EMAIL ?? 'qa.agent@example.test',
  password: process.env.AGENT_PASSWORD ?? 'Playwright#2026',
};

export async function loginAs(page: Page, email: string, password: string) {
  await page.context().clearCookies();
  await page.goto('/login');
  await page.locator('input[type="email"]').fill(email);
  await page.locator('input[type="password"]').first().fill(password);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.waitForURL(/\/dashboard/);
}

/** Open the row action menu (ellipsis) for the table row containing `text`. */
export async function openRowMenu(page: Page, text: string) {
  const row = page.locator('tr:visible').filter({ hasText: text }).first();
  await row.getByRole('button').last().click();
}

export async function clickMenuItem(page: Page, name: string) {
  await page.getByRole('menuitem', { name, exact: true }).click();
}
