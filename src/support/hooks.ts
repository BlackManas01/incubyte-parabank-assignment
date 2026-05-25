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

const VIDEO_DIR = path.join(process.cwd(), 'reports', 'videos');
const SCREENSHOT_DIR = path.join(process.cwd(), 'reports', 'screenshots');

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
    ignoreHTTPSErrors: true,
    // Record an .webm video of every scenario so we have an audit trail of what
    // the browser actually did. Saved + renamed in the After hook below.
    recordVideo: {
      dir: VIDEO_DIR,
      size: { width: 1366, height: 768 }
    }
  });
  this.page = await this.context.newPage();
});

After(async function (this: CustomWorld, { result, pickle }) {
  // Snap a full-page screenshot on failure so it's easier to debug afterwards.
  if (result?.status === Status.FAILED && this.page) {
    if (!fs.existsSync(SCREENSHOT_DIR)) fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
    const name = pickle.name.replace(/[^a-z0-9]/gi, '_').toLowerCase();
    const file = path.join(SCREENSHOT_DIR, `${name}_${Date.now()}.png`);
    const buf = await this.page.screenshot({ path: file, fullPage: true });
    this.attach(buf, 'image/png');
  }

  // Capture the video handle BEFORE closing the page (page.close() ends the recording).
  const video = this.page?.video();

  if (this.page) await this.page.close();
  if (this.context) await this.context.close();

  // Once the context is closed Playwright finalises the .webm; rename it to a
  // readable file with the scenario name + status.
  if (video) {
    if (!fs.existsSync(VIDEO_DIR)) fs.mkdirSync(VIDEO_DIR, { recursive: true });
    const safeName = pickle.name.replace(/[^a-z0-9]/gi, '_').toLowerCase();
    const status = result?.status === Status.PASSED ? 'PASSED' : 'FAILED';
    const target = path.join(VIDEO_DIR, `${status}_${safeName}_${Date.now()}.webm`);
    try {
      await video.saveAs(target);
      await video.delete();
      this.attach(
        `Video saved to ${path.relative(process.cwd(), target)}`,
        'text/plain'
      );
    } catch {
      // Best effort — don't fail the scenario just because video handling hiccupped.
    }
  }
});
