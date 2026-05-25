import {
  Before,
  After,
  BeforeAll,
  AfterAll,
  Status,
  setDefaultTimeout
} from '@cucumber/cucumber';
import { Browser, chromium } from '@playwright/test';
import { CustomWorld } from './world';
import * as fs from 'fs';
import * as path from 'path';

// ParaBank is sometimes slow under load, bump the per-step timeout.
setDefaultTimeout(60 * 1000);

let browser: Browser;

BeforeAll(async function () {
  const headed = process.env.HEADED === 'true';
  browser = await chromium.launch({
    headless: !headed,
    slowMo: headed ? 150 : 0
  });
});

AfterAll(async function () {
  if (browser) {
    await browser.close();
  }
});

Before(async function (this: CustomWorld) {
  this.browser = browser;
  this.context = await browser.newContext({
    viewport: { width: 1366, height: 768 },
    ignoreHTTPSErrors: true
  });
  this.page = await this.context.newPage();
});

After(async function (this: CustomWorld, { result, pickle }) {
  // Snap a full-page screenshot on failure so it's easier to debug afterwards.
  if (result?.status === Status.FAILED && this.page) {
    const dir = path.join(process.cwd(), 'reports', 'screenshots');
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    const name = pickle.name.replace(/[^a-z0-9]/gi, '_').toLowerCase();
    const file = path.join(dir, `${name}_${Date.now()}.png`);
    const buf = await this.page.screenshot({ path: file, fullPage: true });
    this.attach(buf, 'image/png');
  }

  if (this.page) await this.page.close();
  if (this.context) await this.context.close();
});
