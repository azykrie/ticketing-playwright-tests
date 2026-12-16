import { expect, type Page } from '@playwright/test';

export class TicketsPage {
  constructor(private page: Page) {}

  async goto() {
    await this.page.goto('/tickets');
    await expect(this.page.getByRole('heading', { name: 'Tickets' })).toBeVisible();
  }

  async createTicket(
    title: string,
    description: string,
    opts: { priority?: string; file?: { name: string; mimeType: string; buffer: Buffer } } = {},
  ) {
    await this.page.getByRole('button', { name: /New Ticket/ }).click();
    await expect(this.page.getByText('Create ticket')).toBeVisible();
    await this.page.getByPlaceholder('Short summary of the problem').first().fill(title);
    if (opts.priority) {
      await this.page
        .getByRole('combobox', { name: 'Priority', exact: true }).first()
        .selectOption(opts.priority);
    }
    if (opts.file) {
      await this.page.locator('input[type="file"]').first().setInputFiles(opts.file);
    }
    // Category select: free Flux renders a native <select>, Flux Pro a custom
    // listbox. Support both — try selectOption first, fall back to clicking.
    const category = this.page.getByRole('combobox', { name: 'Category', exact: true }).first();
    try {
      await category.selectOption({ index: 1 }, { timeout: 3_000 });
    } catch {
      await category.click();
      await this.page.getByRole('option').nth(1).click();
    }
    await this.page.getByPlaceholder('Explain the problem in detail...').first().fill(description);
    await this.page.getByRole('button', { name: 'Submit Ticket' }).click();
    // .first(): the app layout renders <flux:toast /> twice, so every toast is
    // duplicated in the DOM — a real app bug tracked by TC-BUG-01.
    await expect(this.page.getByText('Ticket created successfully!').first()).toBeVisible();
  }

  async openTicket(title: string) {
    await this.search(title);
    await this.page.locator('tr:visible').filter({ hasText: title }).first().getByRole('link').first().click();
    await expect(this.page).toHaveURL(/\/tickets\/\d+/);
    await expect(this.page.getByText(title).first()).toBeVisible();
  }

  async search(term: string) {
    await this.page.getByPlaceholder('Search title or code...').fill(term);
    // Livewire search is debounced (300ms); wait for the network to settle.
    await this.page.waitForTimeout(800);
    await this.page.waitForLoadState('networkidle');
  }

  async expectTicketVisible(title: string) {
    await expect(this.page.locator('tr:visible').filter({ hasText: title }).first()).toBeVisible();
  }

  async expectTicketHidden(title: string) {
    await expect(this.page.locator('tr:visible').filter({ hasText: title })).toHaveCount(0);
  }
}
