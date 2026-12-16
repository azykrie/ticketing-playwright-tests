import { test, expect } from '../fixtures/test-fixtures';
import { uniqueTicket } from '../utils/test-data';

test.describe('Tickets', () => {
  test('TC-TKT-01 user can create a ticket and see it in the list', async ({
    registeredUser,
    ticketsPage,
  }) => {
    void registeredUser;
    const ticket = uniqueTicket();
    await ticketsPage.goto();
    await ticketsPage.createTicket(ticket.title, ticket.description);
    await ticketsPage.expectTicketVisible(ticket.title);
  });

  test('TC-TKT-02 search finds ticket by title and hides non-matching tickets', async ({
    registeredUser,
    ticketsPage,
  }) => {
    void registeredUser;
    const ticket = uniqueTicket();
    await ticketsPage.goto();
    await ticketsPage.createTicket(ticket.title, ticket.description);

    await ticketsPage.search(ticket.title);
    await ticketsPage.expectTicketVisible(ticket.title);

    await ticketsPage.search('zzz-no-such-ticket-zzz');
    await ticketsPage.expectTicketHidden(ticket.title);
  });

  test('TC-TKT-03 create ticket validation: empty title is rejected', async ({
    page,
    registeredUser,
    ticketsPage,
  }) => {
    void registeredUser;
    await ticketsPage.goto();
    await page.getByRole('button', { name: /New Ticket/ }).click();
    await expect(page.getByText('Create ticket')).toBeVisible();
    await page.getByPlaceholder('Explain the problem in detail...').first().fill('Description without a title.');
    await page.getByRole('button', { name: 'Submit Ticket' }).click();
    // Modal stays open and a validation error is shown.
    await expect(page.getByText('Create ticket')).toBeVisible();
    await expect(page.getByText(/title field is required/i)).toBeVisible();
  });

  test('TC-TKT-04 opening a ticket shows its detail and reply form', async ({
    page,
    registeredUser,
    ticketsPage,
  }) => {
    void registeredUser;
    const ticket = uniqueTicket();
    await ticketsPage.goto();
    await ticketsPage.createTicket(ticket.title, ticket.description);
    await ticketsPage.openTicket(ticket.title);
    await expect(page).toHaveURL(/\/tickets\/\d+/);
    await expect(page.getByText(ticket.title).first()).toBeVisible();
    await expect(page.getByText(ticket.description)).toBeVisible();
    await expect(page.getByPlaceholder('Write your reply...')).toBeVisible();
  });
});
