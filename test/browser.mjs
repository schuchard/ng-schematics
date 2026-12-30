import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from 'playwright-core';

export async function checkProductionApp(dist) {
  const files = new Set(readdirSync(dist));
  assert.ok(files.has('index.html'), 'Expected an Angular production build');
  const browser = await chromium.launch(
    process.env.CHROME_BIN ? { executablePath: process.env.CHROME_BIN } : { channel: 'chrome' }
  );
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text());
    });

    // Load the actual production files without starting a development server.
    await page.route('**/*', (route) => {
      const { origin, pathname } = new URL(route.request().url());
      const file = pathname === '/' ? 'index.html' : pathname.slice(1);
      if (origin !== 'http://localhost' || !files.has(file)) return route.abort();
      return route.fulfill({ path: join(dist, file) });
    });
    await page.goto('http://localhost/');
    await page.getByRole('heading', { name: 'Hello, sandbox' }).waitFor();
    await page.getByRole('button', { name: 'Welcome back' }).click();
    await page.getByRole('heading', { name: 'Hello, developer' }).waitFor();
    assert.deepEqual(errors, []);
    console.log('Chrome rendered the production app and the generated button changed the heading.');
  } finally {
    await browser.close();
  }
}
