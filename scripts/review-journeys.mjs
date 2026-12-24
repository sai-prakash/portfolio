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
    const feature = page.locator('.eng-feature');
    const saved = async () => (await page.waitForTimeout(80), JSON.parse(await feature.getByLabel('Data behind the example').innerText()));
    await feature.getByRole('switch', { name: 'Show the work' }).press('Space');
    assert.equal((await saved()).decision, null);
    await press('Use clause 4.2');
    assert.match(await sample.getByRole('status').innerText(), /Corrected to 30 days/);
    assert.equal((await saved()).proposal.paragraphId, 'keep60');
    assert.equal((await saved()).decision.paragraphId, 'pay30');
    await press('Run the tests');
    assert.match(await feature.locator('.work').getByRole('status').innerText(), /5 of 5 passed/);
    await press('Reset example');
    assert.equal((await saved()).decision, null);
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
    await check.getByText(/Still nothing to find/).first().waitFor();
    assert.match(await check.innerText(), /Still nothing to find[\s\S]*Nobody can send money/);
    await check.getByRole('textbox').fill('<button>Pay</button>');
    assert.match(await check.innerText(), /1 issue found/);
    await check.getByRole('textbox').fill('<Button>Send');
    assert.match(await check.innerText(), /couldn’t check this/);
    await work.getByRole('button', { name: 'Run the tests' }).press('Enter');
    assert.match(await work.getByRole('status').innerText(), /8 of 8 passed/);

    await visit('/work/fuel-delivery');
    const phones = page.locator('.dl');
    await phones.getByRole('radio', { name: /Lab/ }).check();
    assert.match(await phones.getByRole('status').innerText(), /Waiting for the customer/);
    for (const name of ['Pick up the customer’s phone', 'Report a problem', 'Pick up the driver’s phone', 'Send my answer', 'Pick up the carrier’s phone', 'Pass it to the depot', 'Pick up the depot’s phone', 'Ask the lab to test it', 'Pick up the lab’s phone', 'The fuel is not fine']) {
      assert.match(await phones.innerText(), /Has to wait/);
      await press(name);
      if (name === 'Send my answer') { await press('Send that again'); assert.match(await phones.innerText(), /One copy arrived and changed nothing/); }
    }
    assert.match(await phones.innerText(), /Can leave/);

    await visit('/work/price-dashboard');
    const chart = page.locator('.pc');
    assert.match(await chart.getByRole('status').innerText(), /hiding a crash/);
    await chart.getByRole('radio', { name: /Lowest and highest/ }).check();
    for (let i = 0; i < 4; i++) {
      assert.match(await chart.getByRole('status').innerText(), /crash to 61 is on the chart/);
      await press('Move the crash');
    }

    await visit('/work/tyre-portal');
    const tyres = page.locator('.ty');
    const slowRows = await tyres.locator('.ty-rows').innerText();
    assert.match(await tyres.getByRole('status').innerText(), /8,000 tyres travelled/);
    await tyres.getByRole('radio', { name: /Ask for/ }).check();
    assert.equal(await tyres.locator('.ty-rows').innerText(), slowRows, 'The screen stays the same');
    assert.match(await tyres.getByRole('status').innerText(), /0\.2 seconds to wait/);
    await press('Tarn 185/60 R15');
    assert.match(await tyres.locator('.ty-rows').innerText(), /Tarn/);
    await tyres.getByRole('searchbox').fill('nothing here');
    assert.match(await tyres.innerText(), /No tyre matches/);

    await visit('/work/theme-manager');
    const theme = page.locator('.th');
    await press('Copy the next file');
    assert.match(await theme.getByRole('status').innerText(), /Test is half finished/);
    await theme.getByRole('radio', { name: 'Send one package' }).check();
    await press('Send to Test and Staging');
    await press('Send to Production');
    assert.match(await theme.getByRole('status').innerText(), /All four systems match after 2 clicks/);

    await visit('/work/promptforge');
    await page.locator('.wb-pick').press('Enter');
    assert.ok(await page.locator('.wb-say').evaluate(el => el === document.activeElement));
    assert.match(await page.locator('.wb-say').innerText(), /Corrected to 30/);
    await page.locator('.wb-pages button').last().click();
    await page.getByText('Retry page 6').click();
    assert.match(await page.locator('.wb-fields').innerText(), /Corrected/);

    const prompts = page.locator('.gt');
    assert.match(await prompts.getByRole('status').innerText(), /5 of 8 right/);
    await prompts.getByRole('radio', { name: 'Version 2' }).check();
    assert.match(await prompts.getByRole('status').innerText(), /6 of 8 right, up from 5[\s\S]*broke start date and renewal notice/);
    await prompts.getByRole('checkbox').uncheck();
    assert.match(await prompts.getByRole('status').innerText(), /5 of 6 right, up from 3/);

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
