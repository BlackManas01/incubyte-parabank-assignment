import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * AccountsOverviewPage — landing page after a successful login.
 * Exposes the total account balance and the first account number.
 *
 * Note: ParaBank renders a hidden second <h1 class="title">Error!</h1> that
 * Playwright's strict mode counts. We therefore anchor on the unique
 * #accountTable container that only exists on this page.
 */
export class AccountsOverviewPage extends BasePage {
  private readonly pageHeading: Locator;
  private readonly accountsTable: Locator;
  private readonly totalBalanceCell: Locator;
  private readonly firstAccountBalanceCell: Locator;
  private readonly logoutLink: Locator;

  constructor(page: Page) {
    super(page);
    // Use the visible heading inside the right panel only (avoids the hidden "Error!" h1).
    this.pageHeading = page.getByRole('heading', { name: 'Accounts Overview' });
    this.accountsTable = page.locator('#accountTable');
    // ParaBank renders the "Total" row inside <tbody> (not <tfoot>) as:
    //   <tr><td><b>Total</b></td><td><b>$X.XX</b></td><td>&nbsp;</td></tr>
    // We locate the row that contains "Total" and grab the 2nd <b>.
    this.totalBalanceCell = page
      .locator('#accountTable tbody tr')
      .filter({ hasText: 'Total' })
      .locator('b')
      .nth(1);
    // The first data row's 2nd cell holds the per-account balance.
    this.firstAccountBalanceCell = page
      .locator('#accountTable tbody tr')
      .first()
      .locator('td')
      .nth(1);
    // "Log Out" link lives in the left-hand "Account Services" panel.
    this.logoutLink = page.locator('a', { hasText: 'Log Out' });
  }

  async waitUntilLoaded(): Promise<void> {
    await expect(this.pageHeading).toBeVisible({ timeout: 15000 });
    await this.accountsTable.waitFor({ state: 'visible' });
    // Wait until at least one account row is rendered (ParaBank may take a beat
    // to provision the default account after registration).
    await expect
      .poll(async () => this.page.locator('#accountTable tbody tr').count(), {
        timeout: 15000,
        intervals: [500, 1000, 2000]
      })
      .toBeGreaterThan(0);
  }

  async getTotalBalanceText(): Promise<string> {
    await this.totalBalanceCell.waitFor({ state: 'visible' });
    return (await this.totalBalanceCell.textContent())?.trim() ?? '';
  }

  async getFirstAccountBalance(): Promise<string> {
    await this.firstAccountBalanceCell.waitFor({ state: 'visible' });
    return (await this.firstAccountBalanceCell.textContent())?.trim() ?? '';
  }

  async logout(): Promise<void> {
    await this.logoutLink.click();
    await this.page.waitForLoadState('domcontentloaded');
  }
}
