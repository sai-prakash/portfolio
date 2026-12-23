import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { CLAIMS } from '../lib/summary.ts';

const cv = fs.readFileSync('app/(site)/cv/page.tsx', 'utf8');
test('Every source line on Home is a real line in the CV', () => {
  for (const c of CLAIMS) assert.ok(cv.includes(c.quote.join('').replace(/\.$/, '')), c.quote.join(''));
});
test('Exactly one number is wrong, and the correction is what the CV says', () => {
  const wrong = CLAIMS.filter((c) => c.says !== c.quote[1]);
  assert.equal(wrong.length, 1);
  assert.equal(wrong[0].right.now, wrong[0].quote[1]);
  assert.ok(CLAIMS.some((c) => c !== wrong[0] && c.says.startsWith(wrong[0].right.struck)), 'the wrong number belongs to another project');
});
