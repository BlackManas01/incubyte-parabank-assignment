# ParaBank Automation Assignment

End-to-end automation for the ParaBank sign-up + sign-in flow, written with Playwright and Cucumber on top of TypeScript. UI interactions go through the Page Object Model.

Site under test: <https://parabank.parasoft.com/parabank/index.htm?ConnType=JDBC>

## What the suite does

The assignment asks for one happy path (register → sign in → log the balance). That's covered, plus a handful of negative scenarios pulled from the test plan so the suite actually exercises ParaBank's validation:

1. Register a brand-new user with valid details.
2. Sign in with those credentials and land on **Accounts Overview**.
3. Read and print the account balance to the console (and attach it to the HTML report).
4. Reject registration when the username is already taken.
5. Reject registration when password and confirm don't match.
6. Reject registration when mandatory fields are empty.
7. Reject login with bad credentials.
8. Log out and confirm protected pages are no longer reachable.

## Project structure

```
features/                       Gherkin feature files (BDD)
  register.feature
  login.feature
  logout.feature
src/
  pages/                        Page Object Model
    BasePage.ts
    HomePage.ts
    RegistrationPage.ts
    AccountsOverviewPage.ts
  steps/                        Cucumber step definitions
    registration.steps.ts
    login.steps.ts
    logout.steps.ts
  support/                      World + hooks
    world.ts
    hooks.ts
  utils/
    userFactory.ts              Generates a unique user per run
cucumber.js                     Cucumber config
tsconfig.json
package.json
```

## Prerequisites

- Node.js 18+
- npm 9+

## Getting started

```bash
npm install
npm test
```

The `postinstall` hook downloads the Chromium build Playwright needs, so the first install is a little slow.

### Watch the browser

```bash
npm run test:headed
```

### HTML report

A Cucumber HTML report is written to `reports/cucumber-report.html` after every run.

### Video + screenshots

Every scenario records a `.webm` video to `reports/videos/` (named
`PASSED_<scenario>_<timestamp>.webm` or `FAILED_...`). Failed scenarios also drop
a full-page screenshot in `reports/screenshots/`. Both folders are git-ignored —
they're build outputs, kept around for proof-of-execution / debugging.

## What a successful run looks like

```
===== ParaBank Account Balance =====
First account balance : $8000.00
Total balance         : $8000.00
====================================

7 scenarios (7 passed)
28 steps (28 passed)
```

## A few design choices worth flagging

- **Page Object Model.** Step definitions never touch raw selectors — they call methods on page objects. If ParaBank changes their markup, the only files that need touching live under `src/pages/`.
- **Each scenario registers its own user.** I started off sharing credentials between scenarios via a cache file, but it made the suite order-dependent and fragile. Now every scenario that needs a logged-in user creates one inline.
- **Unique usernames are kept short on purpose.** ParaBank silently rejects usernames longer than about 16 characters and returns the misleading error *"This username already exists."* That cost me a good half hour of debugging — `userFactory.ts` keeps usernames at 14 characters using a UUID slice.
- **Failure screenshots.** `src/support/hooks.ts` snaps a full-page screenshot on every failed step and attaches it to the HTML report, so reviewing a red run doesn't mean re-running it locally.
