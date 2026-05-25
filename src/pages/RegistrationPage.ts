import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';
import { NewUser } from '../utils/userFactory';

/**
 * RegistrationPage — handles ParaBank /register.htm. Wraps all 11 fields
 * + the Register button + the post-submit success message.
 */
export class RegistrationPage extends BasePage {
  private readonly firstName: Locator;
  private readonly lastName: Locator;
  private readonly address: Locator;
  private readonly city: Locator;
  private readonly state: Locator;
  private readonly zipCode: Locator;
  private readonly phone: Locator;
  private readonly ssn: Locator;
  private readonly username: Locator;
  private readonly password: Locator;
  private readonly confirmPassword: Locator;
  private readonly registerButton: Locator;
  private readonly successHeading: Locator;
  private readonly fieldErrors: Locator;

  constructor(page: Page) {
    super(page);
    this.firstName = page.locator('input[id="customer.firstName"]');
    this.lastName = page.locator('input[id="customer.lastName"]');
    this.address = page.locator('input[id="customer.address.street"]');
    this.city = page.locator('input[id="customer.address.city"]');
    this.state = page.locator('input[id="customer.address.state"]');
    this.zipCode = page.locator('input[id="customer.address.zipCode"]');
    this.phone = page.locator('input[id="customer.phoneNumber"]');
    this.ssn = page.locator('input[id="customer.ssn"]');
    this.username = page.locator('input[id="customer.username"]');
    this.password = page.locator('input[id="customer.password"]');
    this.confirmPassword = page.locator('input[id="repeatedPassword"]');
    this.registerButton = page.locator('input[value="Register"]');
    this.successHeading = page.locator('#rightPanel h1.title');
    // ParaBank renders inline validation messages as <span class="error">...</span>
    // immediately after the offending input. We collect them in one locator and
    // expose helpers below.
    this.fieldErrors = page.locator('span.error');
  }

  async open(): Promise<void> {
    await this.goto('register.htm');
  }

  async fillForm(
    user: NewUser,
    opts: { confirmPasswordOverride?: string } = {}
  ): Promise<void> {
    await this.safeFill(this.firstName, user.firstName);
    await this.safeFill(this.lastName, user.lastName);
    await this.safeFill(this.address, user.address);
    await this.safeFill(this.city, user.city);
    await this.safeFill(this.state, user.state);
    await this.safeFill(this.zipCode, user.zipCode);
    await this.safeFill(this.phone, user.phone);
    await this.safeFill(this.ssn, user.ssn);
    await this.safeFill(this.username, user.username);
    await this.safeFill(this.password, user.password);
    await this.safeFill(
      this.confirmPassword,
      opts.confirmPasswordOverride ?? user.password
    );
  }

  async submit(): Promise<void> {
    // Click the Register button and wait for the navigation that the POST triggers.
    // If ParaBank rejects the form (e.g. duplicate user) no navigation happens — we
    // catch that timeout and let the assertion step surface the validation error.
    await Promise.all([
      this.page.waitForLoadState('domcontentloaded'),
      this.registerButton.click()
    ]);
  }

  async assertRegistrationSucceeded(expectedUsername: string): Promise<void> {
    // ParaBank shows "Welcome <username>" + a "Your account was created..." message.
    await expect(this.successHeading).toContainText(`Welcome ${expectedUsername}`, {
      timeout: 20000
    });
  }

  /**
   * Click Register without filling anything. ParaBank stays on /register.htm
   * and renders "<field> is required." inline errors next to every mandatory input.
   */
  async submitEmpty(): Promise<void> {
    await this.registerButton.click();
    // Wait for at least one inline error to render before returning.
    await expect(this.fieldErrors.first()).toBeVisible({ timeout: 10000 });
  }

  /** Returns the trimmed text of every visible inline validation error. */
  async getVisibleErrors(): Promise<string[]> {
    const all = await this.fieldErrors.allTextContents();
    return all.map((t) => t.trim()).filter(Boolean);
  }

  /** Convenience assertion used by TC_04 (duplicate username). */
  async assertDuplicateUsernameError(): Promise<void> {
    await expect(
      this.page.getByText('This username already exists.')
    ).toBeVisible({ timeout: 10000 });
  }

  /** Convenience assertion used by TC_05 (password / confirm mismatch). */
  async assertPasswordMismatchError(): Promise<void> {
    await expect(
      this.page.getByText('Passwords did not match.')
    ).toBeVisible({ timeout: 10000 });
  }
}
