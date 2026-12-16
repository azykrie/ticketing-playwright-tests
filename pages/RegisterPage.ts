import { expect, type Page } from '@playwright/test';

export class RegisterPage {
  constructor(private page: Page) {}

  async goto() {
    await this.page.goto('/register');
    await expect(this.page.getByRole('button', { name: 'Sign up' })).toBeVisible();
  }

  async register(name: string, email: string, password: string, confirmation = password) {
    await this.page.locator('input:not([type="email"]):not([type="password"])').first().fill(name);
    await this.page.locator('input[type="email"]').fill(email);
    const passwords = this.page.locator('input[type="password"]');
    await passwords.nth(0).fill(password);
    await passwords.nth(1).fill(confirmation);
    await this.page.getByRole('button', { name: 'Sign up' }).click();
  }
}
