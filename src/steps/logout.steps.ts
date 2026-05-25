import { Given, When, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { CustomWorld } from '../support/world';
import { HomePage } from '../pages/HomePage';
import { RegistrationPage } from '../pages/RegistrationPage';
import { AccountsOverviewPage } from '../pages/AccountsOverviewPage';
import { generateUser } from '../utils/userFactory';

Given('I am signed in to ParaBank', async function (this: CustomWorld) {
  // Self-contained setup: register + log in fresh, just like the login feature does.
  const user = generateUser();
  const home = new HomePage(this.page);
  await home.open();
  await home.clickRegister();

  const register = new RegistrationPage(this.page);
  await register.fillForm(user);
  await register.submit();
  await register.assertRegistrationSucceeded(user.username);

  // After registration ParaBank shows a "Welcome / account created" page rather
  // than jumping straight to /overview.htm. Navigate to Accounts Overview so the
  // logout step starts from a known location.
  await this.page.goto('https://parabank.parasoft.com/parabank/overview.htm', {
    waitUntil: 'domcontentloaded'
  });
  const overview = new AccountsOverviewPage(this.page);
  await overview.waitUntilLoaded();

  this.testData.username = user.username;
});

When('I log out', async function (this: CustomWorld) {
  const overview = new AccountsOverviewPage(this.page);
  await overview.logout();
});

Then(
  'I should be back on the public home page with the login form visible',
  async function (this: CustomWorld) {
    await expect(this.page).toHaveURL(/index\.htm/);
    const home = new HomePage(this.page);
    await home.assertLoginFormVisible();
  }
);

Then(
  'visiting the Accounts Overview directly should not show my account data',
  async function (this: CustomWorld) {
    // After logout ParaBank routes /overview.htm to its public error page
    // ("Error!" — "An internal error has occurred and has been logged.") rather
    // than serving the account data. Either way we should NOT see the Accounts
    // Overview heading nor the accounts table.
    await this.page.goto(
      'https://parabank.parasoft.com/parabank/overview.htm',
      { waitUntil: 'domcontentloaded' }
    );
    await expect(
      this.page.getByRole('heading', { name: 'Accounts Overview' })
    ).toHaveCount(0);
    await expect(this.page.locator('#accountTable')).toHaveCount(0);
  }
);
