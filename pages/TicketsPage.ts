import { expect, type Page } from '@playwright/test';

export class TicketsPage {
  constructor(private page: Page) {}

  async goto() {
    await this.page.goto('/tickets');
    await expect(this.page.getByRole('heading', { name: 'Tickets' })).toBeVisible();
  }

  async createTicket(title: string, description: string) {
    await this.page.getByRole('button', { name: /New Ticket/ }).click();
    await expect(this.page.getByText('Create ticket')).toBeVisible();
    await this.page.getByPlaceholder('Short summary of the problem').fill(title);
    // Category is a Flux custom select: open it and pick the first real option.
    await this.page.getByText('Choose category...').click();
    await this.page.getByRole('option').first().click();
    await this.page.getByPlaceholder('Explain the problem in detail...').fill(description);
    await this.page.getByRole('button', { name: 'Submit Ticket' }).click();
    await expect(this.page.getByText('Ticket created successfully!')).toBeVisible();
  }

  async search(term: string) {
    await this.page.getByPlaceholder('Search title or code...').fill(term);
    // Livewire search is debounced (300ms); wait for the network to settle.
    await this.page.waitForLoadState('networkidle');
  }

  async expectTicketVisible(title: string) {
    await expect(this.page.getByText(title)).toBeVisible();
  }

  async expectTicketHidden(title: string) {
    await expect(this.page.getByText(title)).toHaveCount(0);
  }
}
