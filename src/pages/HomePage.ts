import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * ParaBank home page — entry point. Has the left-hand login form and a
 * "Register" link that takes the user to the registration page.
 */
export class HomePage extends BasePage {
  private readonly registerLink: Locator;
  private readonly usernameField: Locator;
  private readonly passwordField: Locator;
  private readonly loginButton: Locator;

  constructor(page: Page) {
    super(page);
    this.registerLink = page.locator('a', { hasText: 'Register' });
    this.usernameField = page.locator('input[name="username"]');
    this.passwordField = page.locator('input[name="password"]');
    this.loginButton = page.locator('input[value="Log In"]');
  }

  async open(): Promise<void> {
    await this.goto('index.htm?ConnType=JDBC');
  }

  async clickRegister(): Promise<void> {
    await this.registerLink.click();
    // Wait for the register page to actually load before any caller tries to fill it.
    await this.page.waitForURL(/register\.htm/);
  }

  async login(username: string, password: string): Promise<void> {
    await this.safeFill(this.usernameField, username);
    await this.safeFill(this.passwordField, password);
    await this.loginButton.click();
  }

  /**
   * After a failed sign-in ParaBank re-renders /index.htm with an "Error!"
   * heading and a paragraph stating the credentials could not be verified.
   */
  async assertLoginFailed(): Promise<void> {
    await expect(
      this.page.getByRole('heading', { name: 'Error!' })
    ).toBeVisible({ timeout: 10000 });
    await expect(
      this.page.getByText('The username and password could not be verified.')
    ).toBeVisible({ timeout: 10000 });
  }

  /** Used after logout to verify the public Customer Login panel is back. */
  async assertLoginFormVisible(): Promise<void> {
    await expect(this.usernameField).toBeVisible();
    await expect(this.passwordField).toBeVisible();
    await expect(this.loginButton).toBeVisible();
  }
}
