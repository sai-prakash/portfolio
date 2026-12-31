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
    // The dot keeps quiet on the first screen of a long page.
    await page.waitForTimeout(400);
    assert.equal(await page.locator('.dot').evaluate((el) => getComputedStyle(el).opacity), '0', 'One yellow dot on the first screen');
    // The agreement says what is wrong before anyone touches it. One button checks it, with or without WebGL.
    const sheet = page.locator('.agree');
    assert.match(await sheet.getByRole('status').innerText(), /60 days\. It read the wrong clause/);
    const tool = sheet.getByRole('link', { name: 'Explore the workbench' });
    for (let i = 0; i < 4 && !(await tool.count()); i++) { await sheet.locator('.agree-say button').press('Enter'); await page.waitForTimeout(700); }
    assert.equal(await tool.getAttribute('href'), '/work/golden-datasets#reviewed');
    assert.match(await sheet.locator('.doc-says').innerText(), /30 days/);
    // Then it checks me against a job, and the email carries the lines.
    await press('Try a made-up job');
    const mail = page.getByRole('link', { name: 'Email me these lines' });
    assert.match(decodeURIComponent(await mail.getAttribute('href')), /related work for:[\s\S]*React[\s\S]*ask you about:[\s\S]*Swift[\s\S]*German/);
    assert.equal(await page.locator('.jc-sheet li[data-how=none]').count(), 2);
    await press('Check another ad');
    assert.equal(await page.locator('.home-end .pick-time li a').count(), 3);
    // The page ends with one invitation, and the kolam always answers. The gift opens only when it is asked for.
    const end = page.locator('.yours'), gift = page.locator('#gift');
    assert.equal(await end.getByRole('link', { name: 'email me' }).count(), 1);
    await end.scrollIntoViewIfNeeded(); await press('Draw my kolam');
    await end.getByRole('heading', { name: /^Yours is/ }).waitFor(); assert.ok(!(await gift.isVisible()));
    await press('Send it to me');
    assert.match(decodeURIComponent(await gift.getByRole('link', { name: 'Say hello' }).getAttribute('href')), /My kolam was/);
    await gift.getByRole('button', { name: 'Suggest a call' }).press('Enter'); assert.equal(await gift.locator('#gift-times a').count(), 3);
    await page.keyboard.press('Escape'); await gift.waitFor({ state: 'hidden' });

    await visit('/break');
    // The visitor breaks the real page. It is measured, and it puts itself right.
    const slip = page.locator('.brk-slip'), seen = i => slip.locator(`[data-part=${['fade', 'shrink', 'tilt'][i]}] output`).innerText();
    const whole = [await seen(0), await seen(1), await seen(2)];
    for (const [i, part, bad] of [[0, 'Fade the headline', /^1\.\d to 1$/], [1, 'Shrink the button', /^2\d px$/], [2, 'Tilt the page', /^5\.0°$/]]) {
      await slip.getByRole('slider', { name: part }).press('Enter');
      await slip.getByText('You broke it.').waitFor();
      assert.match(await seen(i), bad);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), part + ' overflows');
      await slip.getByText(i === 2 ? 'Still standing.' : 'It fixed itself.').waitFor();
      assert.equal(await seen(i), whole[i], part + ' is put right');
    }
    assert.equal(await page.locator('#main').evaluate(el => getComputedStyle(el).transform), 'none');
    // The design check scores the example, fixes what it can, and shares counts without the code.
    await visit('/check');
    const ck = page.locator('.ck');
    assert.match(await ck.locator('.ck-score').innerText(), /2 of 13/);
    await ck.getByRole('button', { name: /^Field has no label/ }).press('Enter');
    await ck.getByRole('button', { name: 'Show it in the code' }).press('Enter');
    assert.match(await page.locator('#ck-box').evaluate(el => el.value.slice(el.selectionStart, el.selectionEnd)), /^<input placeholder/);
    await ck.getByRole('button', { name: /^Fix \d+ for me/ }).press('Enter');
    assert.match(await page.locator('#ck-box').inputValue(), /<button type="button"/);
    assert.ok(await ck.locator('.ck-score').evaluate(el => el === document.activeElement));
    await page.locator('#ck-box').fill('nothing here');
    await ck.getByText('I found nothing to check').waitFor();
    await page.locator('#ck-box').fill('<img src="secret.png">');
    await ck.getByText('Image has no description').waitFor();
    await page.goto('/check#r=9-14.colour-2.label-3'); await page.reload();
    await page.getByRole('button', { name: 'Check mine' }).press('Enter');
    assert.equal(await page.locator('#ck-box').inputValue(), '');
    await visit('/catch');
    // Three answers, one mistake. A right answer explains itself, and nobody is scored or timed.
    const slipOf = page.locator('.catch');
    await slipOf.getByRole('button', { name: /Delivery records/ }).press('Enter');
    await slipOf.getByText('Clause 4.3 says the same, so that one is right.').waitFor();
    await slipOf.getByRole('button', { name: /Payment due/ }).press('Enter');
    await slipOf.getByText('You caught it.').waitFor();
    assert.match(await slipOf.locator('[data-state=fixed]').innerText(), /60 days 30 days/);
    assert.equal(await slipOf.getByRole('link', { name: 'See the tool' }).getAttribute('href'), '/work/golden-datasets#reviewed');

    await visit('/ask');
    // Every sentence is a bar. Typing lights some up, and a question answers in the site's own words.
    const home = page.locator('.ask');
    await home.getByRole('textbox', { name: 'Ask about my work' }).fill('design system');
    await home.getByText(/^\d+ sentences match\./).waitFor();
    await home.getByRole('textbox', { name: 'Ask about my work' }).fill('What went wrong?');
    await page.keyboard.press('Enter');
    await home.getByText('They filled the memory and stalled.').waitFor();
    assert.ok(await home.locator('.ask-passage[data-to]').count() >= 2);
    await press('Show the data');
    assert.match(await home.getByLabel('The messages behind this answer').innerText(), /updateComponents/);
    await home.getByRole('textbox', { name: 'Ask about my work' }).fill('Do you know Kubernetes?');
    await page.keyboard.press('Enter');
    await home.getByText(/I won’t make something up/).waitFor();
    await press('Back to the start');
    // Five steps explain the search, and the field acts them out.
    // On a phone that button waits until there is an answer to explain.
    const phone = width <= 640;
    if (phone) { await home.getByRole('textbox', { name: 'Ask about my work' }).fill('What went wrong?'); await page.keyboard.press('Enter'); await home.getByText('They filled the memory and stalled.').waitFor(); }
    await press('See how it works');
    await home.getByRole('heading', { name: 'My site is cut into pieces' }).waitFor();
    for (const title of ['Your question becomes search words', 'Every passage gets a score', 'The best ones win', 'Then I stop, on purpose']) {
      await press('Next');
      assert.equal(await page.evaluate(() => document.activeElement.textContent), title);
    }
    await press('Ask your own question');
    await press('recruiter');
    await press('Check your job description');
    await press('Try a made-up job');
    await home.getByRole('link', { name: 'Ask me about the 2 open lines' }).waitFor();
    assert.match(decodeURIComponent(await home.getByRole('link', { name: 'Ask me about the 2 open lines' }).getAttribute('href')), /Swift[\s\S]*German/);
    await press('Back to the start');
    // Choosing who you are must not move anything else on the page.
    const spot = () => page.evaluate(() => ['.ask-title', '.ask-field', '.ask-who'].map(q => Math.round(document.querySelector(q).getBoundingClientRect().top + scrollY)));
    const before = await spot();
    await press('recruiter');
    await home.getByText('Needs sponsorship').waitFor();
    assert.deepEqual(await spot(), before, 'The page stays still');
    await press('Show the bars again');
    assert.deepEqual(await spot(), before);
    assert.equal(await page.evaluate(() => document.activeElement.textContent), 'recruiter', 'Focus goes back to the choice');
    if (phone) assert.equal(await home.getByRole('button', { name: 'Sort by year' }).count(), 0, 'Phones get the simple map');
    else {
      await press('Sort by year');
      await home.getByText('SAP, 2012 to 2023').waitFor();
      await press('Sort by project');
      await press('Draw a picture');
      await home.getByRole('link', { name: 'See that day' }).waitFor();
      await press('Draw another');
      await home.getByText('A temple on my road to school').waitFor();
    }
    await press('Open one for me');
    const line = home.locator('.field-read[data-how=kept]');
    await line.waitFor();
    const first = await line.locator('p').innerText();
    await line.getByRole('button', { name: 'Next sentence' }).press('Enter');
    await page.waitForFunction(t => document.querySelector('.field-read p').innerText !== t, first);
    await page.keyboard.press('Escape');
    await line.waitFor({ state: 'detached' });
    if (!phone) { await press('Draw one more'); await press('Back to a page'); }
    // The dot says in words what it does, shows what it noticed, and forgets on request.
    const dot = page.locator('.dot');
    await page.evaluate(() => scrollTo(0, innerHeight));
    await page.getByRole('button', { name: /Your visit|Need a hand|Shall we talk/ }).press('Enter');
    const said = page.getByRole('dialog', { name: 'This dot is you' });
    assert.match(await said.innerText(), /You told me you’re a recruiter/);
    await said.getByRole('button', { name: 'Forget my visit' }).press('Enter');
    assert.doesNotMatch(await said.innerText(), /recruiter/);
    await page.keyboard.press('Escape');
    assert.ok(await dot.evaluate(el => el === document.activeElement), 'Focus returns to the dot');
    // A stray key press must not change the page.
    await page.keyboard.press('a');
    assert.equal(await page.evaluate(() => document.documentElement.dataset.view ?? ''), '');
    await visit('/playground#lesson');
    const lesson = page.locator('.lesson');
    await lesson.getByRole('button', { name: 'A person…' }).press('Enter');
    await lesson.getByRole('button', { name: 'Let it finish' }).press('Enter');
    await lesson.getByText('Nobody checked if it’s true').waitFor();
    // The big chart has to be there before any script runs, not only after.
    const still = await browser.newPage({ baseURL, javaScriptEnabled: false, viewport: { width, height: 844 } });
    await still.goto('/work/price-dashboard');
    assert.ok((await still.locator('.pc-sheet path').getAttribute('d')).length > 5000, 'The price chart is drawn on first paint');
    await still.close();

    await visit('/work/liquidity-co-pilot');
    // The floating button moves aside when it would sit on the film's slider.
    const slider = page.getByRole('slider', { name: 'Move through the film' }).first();
    await slider.evaluate(el => scrollTo(0, el.getBoundingClientRect().bottom + scrollY - innerHeight + 24));
    await page.waitForTimeout(700);
    assert.ok(await page.evaluate(() => {
      const dot = document.querySelector('.dot'), a = dot.getBoundingClientRect(), b = document.querySelector('.film-scrub input').getBoundingClientRect();
      return getComputedStyle(dot).opacity === '0' || a.left >= b.right || a.top >= b.bottom;
    }), 'The floating button leaves the slider free');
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
    const score = () => check.getByRole('status').first().innerText();
    assert.match(await score(), /6 of 10/);
    for (const place of ['In the code', 'Android app', 'AI agent', 'On the live site']) {
      await press(place);
      assert.match(await score(), /6 of 10/, `${place} has the same score`);
      assert.equal(await check.locator('.sc-list li').count(), 4, `${place} has the same list`);
    }
    assert.match(await work.locator('[data-ran]').first().innerText(), /add\('spacing'/);
    await press('Fix 3 by rule');
    assert.match(await score(), /9 of 10/);
    assert.ok(await check.getByRole('status').first().evaluate(el => el === document.activeElement), 'Focus follows the score');
    await press('Hand the last one to an agent');
    assert.match(await check.locator('.oc-code').innerText(), /Use: <Switch label="Save this payee"/);
    await press('Use the prepared change');
    assert.match(await score(), /10 of 10/);
    await press('Delete the Send button');
    assert.match(await check.innerText(), /8 of 8[\s\S]*Nobody can send money/);
    await press('In the code'); await press('Edit this code');
    await check.getByRole('textbox').fill('<button>Pay</button>');
    assert.match(await score(), /0 of 1/);
    await check.getByRole('textbox').fill('<Button>Send');
    assert.match(await check.innerText(), /couldn’t check this/);
    await work.getByRole('button', { name: 'Run the tests' }).press('Enter');
    assert.match(await work.getByRole('status').innerText(), /9 of 9 passed/);

    await visit('/work/fuel-delivery');
    const phones = page.locator('.dl');
    await phones.getByRole('radio', { name: /Lab/ }).check();
    assert.match(await phones.getByRole('status').innerText(), /Waiting for the customer/);
    for (const name of ['Pick up the customer’s phone', 'Report a problem', 'Pick up the driver’s phone', 'Send my answer', 'Pick up the transporter’s phone', 'Pass it to the terminal', 'Pick up the terminal’s phone', 'Ask the lab to test it', 'Pick up the lab’s phone', 'The fuel is not fine']) {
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

    await page.goto(new URL('/work/promptforge', page.url()).href);
    assert.match(page.url(), /golden-datasets$/, 'the old address still works');
    await visit('/work/golden-datasets');
    await page.locator('#pf-film summary').click();
    const film = page.locator('.film');
    await film.getByRole('radio', { name: '90 seconds' }).check();
    await film.getByRole('slider').fill('45');
    assert.match(await film.locator('figcaption').innerText(), /second model/);
    await film.getByRole('button', { name: 'Play', exact: true }).press('Enter');
    await film.getByRole('button', { name: 'Pause' }).press('Enter');
    await page.locator('#pf-build summary').click();
    const pipe = page.locator('.pipe');
    await pipe.getByRole('button', { name: 'The two models disagree' }).press('Enter');
    await pipe.getByRole('button', { name: /30 days/ }).press('Enter');
    assert.match(await pipe.innerText(), /Clause 4.2 is about payment/);
    // On a phone the page opens as readable text. The drawn page is one press away.
    if (width <= 560) {
      assert.ok(await page.locator('.wb-sheet').evaluate(el => parseFloat(getComputedStyle(el).fontSize) >= 16));
      await page.getByRole('button', { name: 'As text', exact: true }).press('Enter');
    }
    for (const tool of ['Select text', 'Draw a box']) {
      await page.getByRole('button', { name: tool, exact: true }).click();
      await page.locator('.pf-window').scrollIntoViewIfNeeded();
      const paper = await page.locator('.pf-paper').boundingBox();
      const point = (x, y) => [paper.x + x * paper.width / 460, paper.y + y * paper.height / 550];
      await page.mouse.move(...point(208, 249));
      await page.mouse.down();
      await page.mouse.move(...point(250, 269), { steps: 6 });
      await page.mouse.up();
      assert.match(await page.locator('.pf-caption').innerText(), /30 days/);
      if (tool === 'Select text') await page.getByRole('button', { name: 'Clear selection' }).click();
    }
    await page.locator('.wb-pick').press('Enter');
    assert.ok(await page.locator('.wb-say').evaluate(el => el === document.activeElement));
    assert.match(await page.locator('.wb-say').innerText(), /Corrected to 30/);
    await page.locator('.wb-pages button').last().click();
    await page.getByText('Retry page 6').click();
    assert.match(await page.locator('.wb-fields').innerText(), /Corrected/);
    assert.match(await page.locator('.wb-gold').innerText(), /30 days\s+AI said 60 days/);

    const prompts = page.locator('.gt');
    assert.match(await prompts.getByRole('status').innerText(), /5 of 8 right/);
    await prompts.getByRole('radio', { name: 'Version 2' }).check();
    assert.match(await prompts.getByRole('status').innerText(), /6 of 8 right, up from 5[\s\S]*broke start date and renewal notice/);
    await prompts.getByRole('checkbox').uncheck();
    assert.match(await prompts.getByRole('status').innerText(), /5 of 6 right, up from 3/);

    // A menu link turns the page: it starts at the top and the lines of text are gone again.
    await visit('/work');
    await page.getByRole('button', { name: 'Menu', exact: true }).click();
    const menu = page.getByRole('dialog', { name: 'Menu' });
    assert.equal(await menu.getByRole('link').count(), 8);
    await page.keyboard.press('Escape');
    assert.equal(await page.evaluate(() => document.activeElement.getAttribute('aria-label')), 'Menu', 'Focus goes back to the menu button');
    await page.getByRole('button', { name: 'Menu', exact: true }).click();
    await menu.getByRole('button', { name: 'Search' }).click();
    await page.getByRole('combobox', { name: 'Search commands' }).waitFor();
    await page.keyboard.press('Escape');
    await page.getByRole('button', { name: 'Menu', exact: true }).click();
    await menu.getByRole('link', { name: 'About', exact: true }).click();
    await page.waitForURL('**/about'); await page.waitForTimeout(1400);
    assert.equal(await page.evaluate(() => scrollY), 0, 'About starts at the beginning');
    assert.equal(await page.evaluate(() => document.documentElement.dataset.turn ?? ''), '');
    assert.equal(await page.getByRole('dialog').count(), 0, 'The menu has closed');
    // Testimonials can be read without watching anything.
    assert.ok(await page.locator('#said').evaluate((el) => el.getBoundingClientRect().top < 1000), 'What colleagues said is near the top');
    // The film plays only when someone asks. It can be paused, moved and closed.
    const tale = page.getByRole('dialog', { name: 'My story' }), scene = (text) => tale.locator('li[data-on]', { hasText: text }).waitFor();
    await press('Play my story 1 min');
    await scene('This is how I got here');
    await scene('New calculator');
    await tale.getByRole('button', { name: 'Pause' }).press('Enter');
    const bar = tale.getByRole('slider', { name: 'Move through my story' });
    await bar.press('ArrowRight'); await scene('I drew cards by hand');
    await bar.press('End'); await tale.getByRole('link', { name: 'Suggest a call' }).waitFor();
    await tale.getByRole('button', { name: 'Close' }).press('Enter');
    assert.equal(await page.evaluate(() => document.activeElement.className), 'play', 'Focus goes back to the play button');
    assert.equal(await page.evaluate(() => scrollY), 0, 'The page has not moved');
    // A link to one part of the story opens it there, and waits.
    await page.goto('about:blank');
    await visit('/about#marquee');
    await scene('Scolded again');
    await tale.getByRole('button', { name: 'Play', exact: true }).waitFor();
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => !location.hash);
    await page.goto('about:blank'); await visit('/about#next');
    await tale.getByRole('link', { name: 'Suggest a call' }).press('Enter');
    await page.waitForURL('**/hire#time');
    assert.equal(await page.getByRole('dialog').count(), 0);

    await visit('/playground');
    const tv = page.locator('.tv-room');
    await tv.getByRole('button', { name: 'OK', exact: true }).press('Enter');
    await tv.getByText(/The balcony is in the sun/).waitFor();
    await tv.locator('.tv-screen').press('Escape');
    for (const key of ['ArrowRight', 'ArrowRight', 'Enter', 'Enter', 'ArrowRight', 'Enter']) await tv.locator('.tv-screen').press(key);
    await tv.getByText(/You made green/).waitFor();
    // The longer experiments stay closed until someone opens one.
    assert.equal(await page.locator('.fold[open]').count(), 0);
    await page.locator('#form > summary').press('Enter');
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
