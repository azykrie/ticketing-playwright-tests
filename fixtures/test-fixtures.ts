import { test as base } from '@playwright/test';
import { DashboardPage } from '../pages/DashboardPage';
import { LoginPage } from '../pages/LoginPage';
import { RegisterPage } from '../pages/RegisterPage';
import { TicketsPage } from '../pages/TicketsPage';
import { uniqueUser } from '../utils/test-data';

type Fixtures = {
  loginPage: LoginPage;
  registerPage: RegisterPage;
  dashboardPage: DashboardPage;
  ticketsPage: TicketsPage;
  /** A freshly registered, logged-in user (role: user), unique per test. */
  registeredUser: ReturnType<typeof uniqueUser>;
};

export const test = base.extend<Fixtures>({
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  registerPage: async ({ page }, use) => use(new RegisterPage(page)),
  dashboardPage: async ({ page }, use) => use(new DashboardPage(page)),
  ticketsPage: async ({ page }, use) => use(new TicketsPage(page)),
  registeredUser: async ({ page, registerPage, dashboardPage }, use) => {
    const user = uniqueUser();
    await registerPage.goto();
    await registerPage.register(user.name, user.email, user.password);
    await dashboardPage.expectLoaded(user.name);
    await use(user);
    void page;
  },
});

export { expect } from '@playwright/test';
