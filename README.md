# Ticketing App — Playwright E2E Test Suite

End-to-end and HTTP-level tests for [ticketing-laravel-realtime](https://github.com/azykrie/ticketing-laravel-realtime),
a real-time support ticketing system built with Laravel, Livewire, Flux UI, Reverb, and Spatie Permission
(roles: admin / agent / user).

> **About this project:** a self-initiated QA portfolio project by Dhikri Haikal
> ([github.com/azykrie](https://github.com/azykrie)). The application under test is also my own
> Laravel project, so the suite covers a real codebase — authentication, role-based access,
> ticket workflows, search, validation, and HTTP behaviour — rather than a generic demo site.

## Tech stack

- [Playwright Test](https://playwright.dev) + TypeScript
- Page Object Model (`pages/`), custom fixtures (`fixtures/`), unique-per-run test data (`utils/`)
- Chromium + Firefox projects
- Screenshot, video, and trace captured automatically on failure; HTML report included
- GitHub Actions workflow (`.github/workflows/playwright.yml`)

## Current status

**44 test cases** covering auth (register/login/logout/rate-limit/validation), RBAC
(admin/agent/user), ticket CRUD + reply/close/reopen/edit/delete, search and
status/priority filters, attachments, admin category & user management, dashboard,
HTTP behaviour, and two known-bug tests.

Latest full run — **2026-12-16, Chromium, against a VPS instance** (Flux free edition
workaround, SQLite, seeded roles + categories, QA admin/agent accounts):
**42 expected / 2 unexpected / 0 skipped** in ~92 seconds. One of the 42 is
`TC-BUG-02`, an expected-fail documenting the `/how-to-use` Flux Pro bug below.
The 2 unexpected failures are `TC-TKT-14` (disallowed `.exe` attachment) and
`TC-TKT-16` (agent first reply sets In Progress); the agent-reply behaviour was
verified manually in the browser (status changed to In Progress, assignee set),
so both are tracked as test-stability issues to fix, not hidden. Firefox is
configured but a full Firefox run has not been done yet.

## Running the tests

Prerequisites: Node.js 20+, and a running instance of the app
(see the app repo's README; it needs PHP 8.3+, MySQL, and a Flux UI Pro license).

```bash
npm install
npx playwright install --with-deps chromium firefox
BASE_URL=http://127.0.0.1:8000 npm test
npm run report   # open the HTML report
```

## Test cases

| ID | Module | Scenario | Expected result |
|---|---|---|---|
| TC-AUTH-01 | Auth | Register with valid data | Redirected to dashboard, welcome message shown |
| TC-AUTH-02 | Auth | Register with password < 8 chars | Validation error, stays on register |
| TC-AUTH-03 | Auth | Register with mismatched confirmation | Validation error, stays on register |
| TC-AUTH-04 | Auth | Register with duplicate email | "Email has already been taken" error |
| TC-AUTH-05 | Auth | Login with valid credentials | Redirected to dashboard |
| TC-AUTH-06 | Auth | Login with wrong password | "Email or password is incorrect." error |
| TC-AUTH-07 | Auth | Guest opens /dashboard | Redirected to /login |
| TC-AUTH-08 | Auth/RBAC | Regular user opens admin-only /users | HTTP 403 |
| TC-TKT-01 | Tickets | Create ticket (title, category, description) | Success toast, ticket appears in list |
| TC-TKT-02 | Tickets | Search by title; search with no match | Ticket found, then hidden |
| TC-TKT-03 | Tickets | Create ticket with empty title | Validation error, modal stays open |
| TC-TKT-04 | Tickets | Open ticket detail | Title, description, reply form visible |
| TC-HTTP-01 | HTTP | GET /login | 200 |
| TC-HTTP-02 | HTTP | Guest GET protected pages | 302 redirect to /login |
| TC-HTTP-03 | HTTP | GET unknown URL | 404 |

## Findings so far (from test design / code review)

1. **README references a missing seeder.** The app README says to run
   `php artisan db:seed --class=CategorySeeder`, but `database/seeders/` only contains
   `DatabaseSeeder` and `RoleSeeder`. A fresh install following the README fails at that step,
   and without categories the "Create ticket" form cannot be submitted
   (`category_id` is `required|exists:categories,id`).
   *Reproduce:* clone the app, follow the README installation steps.
2. **Fresh clone cannot install dependencies without a Flux UI Pro license.**
   `composer.json` requires `livewire/flux-pro` from a local artifact repository
   (`./packages`) that is not in the repo. This blocks CI from building the app from source,
   so this suite's CI currently targets an already-running instance via `BASE_URL`.
3. **`/how-to-use` returns HTTP 500 without Flux Pro.** The help page uses
   `flux:accordion` / `flux:accordion.item`, which are Pro-only components; with the free
   Flux edition the page crashes with "Unable to locate a class or view for component
   [flux::accordion]." It is the only Pro-only component among the 56 `flux:*` components
   used in the views — everything else renders on free Flux.
   *Reproduce:* install with `livewire/flux` (free) instead of `livewire/flux-pro`,
   log in, open `/how-to-use`.
4. **Success toast rendered twice.** `resources/views/layouts/app.blade.php` includes
   `<flux:toast />` twice (once plain, once inside `@persist('toast')`), so success
   messages can appear duplicated. Found by Playwright strict-mode violations on the
   toast assertion. Fix: remove the plain one, keep the `@persist` one.
5. **No REST API surface.** Routes are web + broadcast channels only, so "API testing"
   here is HTTP-level checks (status codes, auth redirects, error pages) via Playwright's
   request context.

## Roadmap

- [x] Full run against a live instance (42/44 expected, 2026-12-16)
- [x] Replies, close/reopen, edit, delete (admin), status/priority filters
- [x] Role matrix: agent vs user vs admin visibility and permissions
- [x] Attachment upload; login rate-limit test
- [ ] Stabilise TC-TKT-14 and TC-TKT-16; authorized attachment download checks
- [ ] Sorting checks; full Firefox run
- [ ] Realtime/Reverb notification tests (Reverb not running on the test instance)
- [ ] CI badge once the workflow runs against a hosted instance
