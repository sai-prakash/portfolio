import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SAMPLE, applyFixes, asked, askedCompose, instruction, lint, lintCompose, toCompose } from '../lib/lint.ts';

const SCREENS = [
  SAMPLE,
  applyFixes(SAMPLE, lint(SAMPLE)),
  SAMPLE.split('\n').slice(0, 4).join('\n'),
  '<Button style="background: #fff; padding: 7px 22px">Save 13px "now"</Button>',
  '<input placeholder="Email" />\n<button style="background: #b52a22">Pay</button>\n<p>Hello</p>',
  '<Switch />\n<TextField label="  " />\n<Heading style="padding: 5px">Color(0xFFFFFF) and 13.dp</Heading>',
];
test('web and Android code get the same score and the same list, in the same order', () => {
  for (const web of SCREENS) {
    const app = toCompose(web);
    assert.deepEqual(lintCompose(app).map((f) => f.rule), lint(web).map((f) => f.rule), web);
    assert.equal(askedCompose(app), asked(web), web);
  }
});
test('fixing one kind of code gives the same screen as fixing the other', () => {
  const app = toCompose(SAMPLE);
  assert.equal(applyFixes(app, lintCompose(app)), toCompose(applyFixes(SAMPLE, lint(SAMPLE))));
});
test('the sample goes from 6 of 10 to 10 of 10, and stays full when Send is gone', () => {
  const score = (s) => [asked(s) - lint(s).length, asked(s)];
  const fixed = applyFixes(SAMPLE, lint(SAMPLE));
  assert.deepEqual(score(SAMPLE), [6, 10]);
  assert.deepEqual(score(fixed), [10, 10]);
  assert.deepEqual(score(fixed.split('\n').filter((l) => !/<Button/.test(l)).join('\n')), [8, 8]);
});
test('an instruction carries what was found, what to use and why', () => {
  for (const f of lint(SAMPLE)) for (const part of [f.found, f.fix.put, f.why]) assert.ok(instruction(f).includes(part));
});
