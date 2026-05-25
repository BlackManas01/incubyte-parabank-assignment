import { Page, Locator } from '@playwright/test';

/**
 * BasePage — every page object extends this so we have one place for
 * common helpers (navigation, waiting, title checks, etc.).
 */
export abstract class BasePage {
  protected readonly baseUrl = 'https://parabank.parasoft.com/parabank';

  constructor(protected readonly page: Page) {}

  async goto(pathSuffix: string): Promise<void> {
    await this.page.goto(`${this.baseUrl}/${pathSuffix.replace(/^\//, '')}`, {
      waitUntil: 'domcontentloaded'
    });
  }

  async title(): Promise<string> {
    return this.page.title();
  }

  protected async safeFill(locator: Locator, value: string): Promise<void> {
    await locator.waitFor({ state: 'visible' });
    await locator.fill(value);
    // Belt-and-braces: occasionally a fill lands as an empty string when the
    // browser is still settling. Re-fill if that happened.
    const current = await locator.inputValue();
    if (current !== value) {
      await locator.fill(value);
    }
  }
}
