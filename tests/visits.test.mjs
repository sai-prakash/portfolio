import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { codeIn, measured, placeOf } from '../lib/visits.ts';

test('An application link carries a short code and nothing else', () => {
  assert.equal(codeIn('?for=Berlin-1'), 'berlin-1');
  for (const bad of ['', '?for=', '?for=a@b.com', '?for=Jane Doe', '?for=' + 'x'.repeat(60), '?for=<b>']) assert.equal(codeIn(bad), '', bad);
});
test('A click never carries the text of an email or a question', () => {
  const here = 'https://site.test/work?for=x';
  assert.equal(placeOf('mailto:a@b.com?subject=Hi&body=Swift%20German', here), 'email');
  assert.equal(placeOf('/Sai-Prakash-CV.pdf', here), 'cv');
  assert.equal(placeOf('/work/golden-datasets?q=secret#try', here), '/work/golden-datasets#try');
  assert.equal(placeOf('https://www.linkedin.com/in/someone', here), 'linkedin.com');
});
test('Without an account nothing is measured, and no key is written in the code', () => {
  assert.equal(measured, false);
  assert.doesNotMatch(fs.readFileSync('lib/visits.ts', 'utf8') + fs.readFileSync('.env.example', 'utf8'), /phc_\w{8}/);
});
test('Recording waits for a yes and hides what people type', () => {
  const code = fs.readFileSync('lib/visits.ts', 'utf8');
  for (const rule of ["cookieless_mode: 'on_reject'", 'opt_out_capturing_by_default: true', 'autocapture: false', 'maskAllInputs: true']) assert.ok(code.includes(rule), rule);
});
