import { Given, When, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { CustomWorld } from '../support/world';
import { HomePage } from '../pages/HomePage';
import { RegistrationPage } from '../pages/RegistrationPage';
import { generateUser } from '../utils/userFactory';

Given('I am on the ParaBank home page', async function (this: CustomWorld) {
  const home = new HomePage(this.page);
  await home.open();
  await expect(this.page).toHaveTitle(/ParaBank/i);
});

When('I navigate to the registration page', async function (this: CustomWorld) {
  const home = new HomePage(this.page);
  await home.clickRegister();
  await expect(this.page).toHaveURL(/register\.htm/);
});

When('I submit the registration form with valid details', async function (this: CustomWorld) {
  const user = generateUser();
  this.testData.username = user.username;
  this.testData.password = user.password;
  this.testData.firstName = user.firstName;
  this.testData.lastName = user.lastName;

  const register = new RegistrationPage(this.page);
  await register.fillForm(user);
  await register.submit();
});

Then('I should see a confirmation that my account was created', async function (this: CustomWorld) {
  const register = new RegistrationPage(this.page);
  await register.assertRegistrationSucceeded(this.testData.username as string);
});

Then(
  'my generated credentials should be stored for the next test',
  async function (this: CustomWorld) {
    // We keep the credentials on the World's testData so any subsequent step in the
    // SAME scenario can reuse them. We deliberately do NOT persist across scenarios:
    // each scenario should be self-contained per BDD best practice.
    expect(this.testData.username, 'username must be generated').toBeTruthy();
    expect(this.testData.password, 'password must be generated').toBeTruthy();
  }
);

/* ---------- Negative scenarios ---------- */

When(
  'I submit the registration form re-using the existing username',
  async function (this: CustomWorld) {
    // Re-use the username from the previous "I have a newly registered ParaBank user"
    // step; everything else can be fresh.
    const existingUsername = this.testData.username as string;
    expect(existingUsername, 'expected an already-registered username on testData').toBeTruthy();

    const reuser = { ...generateUser(), username: existingUsername };
    const register = new RegistrationPage(this.page);
    await register.fillForm(reuser);
    await register.submit();
  }
);

Then('I should see a duplicate-username error', async function (this: CustomWorld) {
  const register = new RegistrationPage(this.page);
  await register.assertDuplicateUsernameError();
});

When(
  'I submit the registration form with mismatched password and confirm',
  async function (this: CustomWorld) {
    const user = generateUser();
    const register = new RegistrationPage(this.page);
    await register.fillForm(user, { confirmPasswordOverride: user.password + '_X' });
    await register.submit();
  }
);

Then('I should see a password-mismatch error', async function (this: CustomWorld) {
  const register = new RegistrationPage(this.page);
  await register.assertPasswordMismatchError();
});

When('I submit an empty registration form', async function (this: CustomWorld) {
  const register = new RegistrationPage(this.page);
  await register.submitEmpty();
});

Then(
  'I should see required-field errors for the mandatory inputs',
  async function (this: CustomWorld) {
    const register = new RegistrationPage(this.page);
    const errors = await register.getVisibleErrors();
    // ParaBank shows several "<field> is required." messages; assert on a few we
    // know are mandatory rather than every single one (the exact set has shifted
    // between ParaBank versions in the past).
    const joined = errors.join(' | ');
    expect(joined, `inline errors were: "${joined}"`).toMatch(/First name is required\./i);
    expect(joined).toMatch(/Last name is required\./i);
    expect(joined).toMatch(/Address is required\./i);
    expect(joined).toMatch(/Username is required\./i);
    expect(joined).toMatch(/Password is required\./i);
  }
);

