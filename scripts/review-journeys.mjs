// Optional browser checks against a locally built site (npm run build, then npm start).
// npm install --no-save --package-lock=false playwright@1.66.1
// npx playwright install chromium
// node scripts/review-journeys.mjs
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const baseURL = 'http://127.0.0.1:' + (process.env.PORT || 3000);
try {
  for (const [width, colorScheme] of [[320, 'dark'], [390, 'light'], [640, 'dark'], [1280, 'light']]) {
    const page = await browser.newPage({ baseURL, colorScheme, viewport: { width, height: 844 }, reducedMotion: 'reduce' });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.setDefaultTimeout(6000);
    const visit = async path => {
      const response = await page.goto(path);
      assert.equal(response.status(), 200, path);
      await page.evaluate(() => document.fonts.ready);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), path + ' overflows');
    };
    const press = name => page.getByRole('button', { name, exact: true }).press('Enter');

    await visit('/');
    assert.equal(await page.locator('.posts time').count(), 0);
    const claims = page.locator('.check-text button');
    assert.match(await page.locator('.check-status').innerText(), /One number below is wrong/);
    await claims.nth(0).press('Enter');
    await page.getByText('This one matches.').waitFor();
    await claims.nth(2).press('Enter');
    await page.getByText('That’s the wrong one.').waitFor();
    assert.equal((await claims.nth(2).innerText()).trim(), '218 minutes to 37', 'Copied text carries the correct figure once');
    assert.match(await page.locator('.check-status').innerText(), /corrected/);
    assert.match((await page.locator('.results .result').first().textContent()).replace(/\s+/g, ' '), /^From 90 to 20 min per document$/);
    const chosen = await claims.nth(2).boundingBox();
    assert.ok(chosen.y >= 60, 'The pressed number stays on screen');
    const verdict = await page.locator('.check-verdict').boundingBox();
    assert.ok(verdict.y + verdict.height <= 844, 'The source is on screen after a press');
    await visit('/work/design-systems-for-agents#release');
    const panel = page.locator('.br-panel');
    for (const name of ['Release version 2', 'Run the migration', 'It failed', 'It is blocked', 'In this app']) {
      await panel.getByText(name, { exact: true }).press('Enter');
    }
    assert.match(await panel.innerText(), /6 uses/);
    await press('Roll back to version 1');
    await panel.getByText('Release version 2').waitFor();

    await visit('/work/promptforge');
    await page.locator('.wb-pick').press('Enter');
    assert.ok(await page.locator('.wb-say').evaluate(el => el === document.activeElement));
    assert.match(await page.locator('.wb-say').innerText(), /Corrected to 30/);
    await page.locator('.wb-pages button').last().click();
    await page.getByText('Retry page 6').click();
    assert.match(await page.locator('.wb-fields').innerText(), /Corrected/);

    await visit('/playground');
    const form = page.locator('.trial').first();
    for (const checkbox of await form.getByRole('checkbox').all()) await checkbox.check();
    await form.getByRole('button', { name: 'Approve payment' }).press('Enter');
    assert.match(await form.innerText(), /Enter a reference/);
    await form.getByRole('textbox').fill('INV-204');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    await form.getByText(/Simulated approval for INV-204/).waitFor();

    await visit('/cv');
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('link', { name: 'Download PDF' }).click(),
    ]);
    assert.equal(download.suggestedFilename(), 'Sai-Prakash-CV.pdf');
    assert.equal(await download.failure(), null);
    assert.deepEqual(errors, []);
    console.log('Journeys passed', width, colorScheme);
    await page.close();
  }
} finally {
  await browser.close();
}
