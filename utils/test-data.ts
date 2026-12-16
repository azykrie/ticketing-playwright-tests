/** Unique-per-run test data so repeated runs never collide on unique constraints. */
export function uniqueUser() {
  const stamp = `${Date.now()}-${Math.floor(Math.random() * 100_000)}`;
  return {
    name: `QA Tester ${stamp}`,
    email: `qa.tester.${stamp}@example.test`,
    password: 'Playwright#2026',
  };
}

export function uniqueTicket() {
  const stamp = `${Date.now()}-${Math.floor(Math.random() * 100_000)}`;
  return {
    title: `[E2E] Login page issue ${stamp}`,
    description: `Automated test ticket created by Playwright (${stamp}). Safe to delete.`,
  };
}
