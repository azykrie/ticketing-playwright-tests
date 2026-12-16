import { expect, type Page } from '@playwright/test';

export class DashboardPage {
  constructor(private page: Page) {}

  async expectLoaded(userName?: string) {
    await expect(this.page).toHaveURL(/\/dashboard/);
    // The user's name also appears in the sidebar profile/menu, so match the
    // welcome heading by role instead of plain text (strict-mode safe).
    const heading = userName
      ? this.page.getByRole('heading', { name: `Welcome, ${userName}` })
      : this.page.getByRole('heading', { name: /Welcome,/ });
    await expect(heading).toBeVisible();
    for (const stat of ['Total', 'Open', 'In Progress', 'Resolved', 'Closed']) {
      await expect(this.page.getByText(stat, { exact: true }).first()).toBeVisible();
    }
  }
}
