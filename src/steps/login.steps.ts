import { Given, When, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { CustomWorld } from '../support/world';
import { HomePage } from '../pages/HomePage';
import { RegistrationPage } from '../pages/RegistrationPage';
import { AccountsOverviewPage } from '../pages/AccountsOverviewPage';
import { generateUser } from '../utils/userFactory';

Given('I have a newly registered ParaBank user', async function (this: CustomWorld) {
  // Each scenario is self-contained: register a brand-new user inline, then sign
  // out so the subsequent "sign in" steps can exercise the login form from scratch.
  const user = generateUser();
  const home = new HomePage(this.page);
  await home.open();
  await home.clickRegister();

  const register = new RegistrationPage(this.page);
  await register.fillForm(user);
  await register.submit();
  await register.assertRegistrationSucceeded(user.username);

  // ParaBank logs the user in automatically after registration. Log out so the
  // login feature really tests the login flow end-to-end.
  await this.page.locator('a', { hasText: 'Log Out' }).click();
  await this.page.waitForLoadState('domcontentloaded');

  this.testData.username = user.username;
  this.testData.password = user.password;
});

When("I sign in with that user's credentials", async function (this: CustomWorld) {
  const home = new HomePage(this.page);
  // After logout ParaBank lands on the home page already, but call open() to be safe.
  await home.open();
  await home.login(this.testData.username as string, this.testData.password as string);
});

Then('the Accounts Overview page should be displayed', async function (this: CustomWorld) {
  const overview = new AccountsOverviewPage(this.page);
  await overview.waitUntilLoaded();
  await expect(this.page).toHaveURL(/overview\.htm/);
});

Then(
  'the account balance should be visible and printed to the test log',
  async function (this: CustomWorld) {
    const overview = new AccountsOverviewPage(this.page);
    const firstBalance = await overview.getFirstAccountBalance();
    const totalBalance = await overview.getTotalBalanceText();

    // Required by the assignment: log/print the balance after login.
    // eslint-disable-next-line no-console
    console.log('\n===== ParaBank Account Balance =====');
    // eslint-disable-next-line no-console
    console.log(`First account balance : ${firstBalance}`);
    // eslint-disable-next-line no-console
    console.log(`Total balance         : ${totalBalance}`);
    // eslint-disable-next-line no-console
    console.log('====================================\n');

    // Also attach to the Cucumber HTML report.
    this.attach(
      `First account balance: ${firstBalance}\nTotal balance: ${totalBalance}`,
      'text/plain'
    );

    expect(firstBalance).toMatch(/\$/);
  }
);

/* ---------- Negative login ---------- */

When('I sign in with invalid credentials', async function (this: CustomWorld) {
  const home = new HomePage(this.page);
  // Random gibberish — extremely unlikely to clash with any real account.
  await home.login('does_not_exist_' + Date.now(), 'wrong-password');
});

Then('I should see a login error message', async function (this: CustomWorld) {
  const home = new HomePage(this.page);
  await home.assertLoginFailed();
});
