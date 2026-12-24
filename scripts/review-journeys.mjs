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
    const sample = page.locator('.sample');
    assert.ok(await page.getByRole('link', { name: 'Try PromptForge' }).isVisible());
    await press('Check the source');
    assert.match(await sample.getByRole('status').innerText(), /Clause 4.3/);
    await sample.locator('summary').press('Enter');
    await press('Run checks');
    assert.match(await sample.locator('.sample-checks').innerText(), /Fail/);
    await press('Use clause 4.2');
    assert.doesNotMatch(await sample.locator('.sample-checks').innerText(), /Fail/);
    assert.match(await sample.getByRole('status').innerText(), /Corrected to 30 days/);
    const decision = JSON.parse(await sample.locator('pre code').first().innerText());
    assert.equal(decision.proposal.paragraphId, 'keep60');
    assert.equal(decision.decision.paragraphId, 'pay30');
    await press('Reset example');
    assert.equal(JSON.parse(await sample.locator('pre code').first().innerText()).decision, null);
    // A stray key press must not change the page.
    await page.keyboard.press('a');
    assert.equal(await page.evaluate(() => document.documentElement.dataset.view ?? ''), '');
    await visit('/work/liquidity-co-pilot');
    assert.equal(await page.locator('.tries del').count(), 2);
    await page.getByRole('checkbox', { name: /Amendment 1/ }).press('Space');
    await page.locator('.ct-value', { hasText: '15 business days' }).waitFor();
    const why = page.locator('.case-hero');
    await why.getByRole('switch', { name: 'Show the work' }).press('Space');
    assert.match((await why.locator('[data-ran]').allInnerTexts()).join(), /did: 'not in force'/);
    await visit('/work/sap-field-sales');
    assert.equal(await page.locator('.tries li').count(), 3);
    await press('Finish this visit');
    assert.match(await page.locator('.rd').getByRole('status').innerText(), /saved on the phone/);
    assert.match(await page.locator('.rd .ct-value').innerText(), /0 of 3/);
    await page.getByRole('checkbox', { name: /has a signal/ }).press('Space');
    assert.match(await page.locator('.rd .ct-value').innerText(), /1 of 3/);
    await visit('/work/design-systems-for-agents#release');
    const panel = page.locator('.br-panel');
    for (const name of ['Release version 2', 'Run the migration', 'It failed', 'It is blocked', 'In this app']) {
      await panel.getByText(name, { exact: true }).press('Enter');
    }
    assert.match(await panel.innerText(), /6 uses/);
    await press('Roll back to version 1');
    await panel.getByText('Release version 2').waitFor();

    await visit('/work/design-system-checks');
    const check = page.locator('.sc');
    const work = page.locator('.case-hero .work');
    await page.locator('.case-hero').getByRole('switch', { name: 'Show the work' }).press('Space');
    await press('Run the check');
    assert.match(await check.getByRole('status').innerText(), /5 issues found/);
    assert.ok(await check.getByRole('status').evaluate(el => el === document.activeElement), 'Focus follows the result');
    assert.match(await work.locator('[data-ran]').innerText(), /add\('spacing'/);
    await press('Fix all 5');
    await press('Delete the Send button');
    assert.match(await check.innerText(), /Still nothing to find[\s\S]*Nobody can send money/);
    await check.getByRole('textbox').fill('<button>Pay</button>');
    assert.match(await check.innerText(), /1 issue found/);
    await work.getByRole('button', { name: 'Run the tests' }).press('Enter');
    assert.match(await work.getByRole('status').innerText(), /6 of 6 passed/);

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
