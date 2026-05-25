import { setWorldConstructor, World, IWorldOptions } from '@cucumber/cucumber';
import { Browser, BrowserContext, Page } from '@playwright/test';

/**
 * Custom Cucumber World — carries the Playwright browser/context/page and a
 * small per-scenario data bag so steps can share things like the generated
 * username/password between Given/When/Then.
 */
export interface TestData {
  username?: string;
  password?: string;
  firstName?: string;
  lastName?: string;
  [key: string]: unknown;
}

export class CustomWorld extends World {
  public browser!: Browser;
  public context!: BrowserContext;
  public page!: Page;
  public testData: TestData = {};

  constructor(options: IWorldOptions) {
    super(options);
  }
}

setWorldConstructor(CustomWorld);
