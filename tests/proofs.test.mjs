import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PROOFS } from '../lib/proofs.ts';
import { SAMPLE, applyFixes, lint, read } from '../lib/lint.ts';

for (const [demo, proofs] of Object.entries(PROOFS))
  for (const p of proofs) test(`${demo}: ${p.name}`, () => assert.equal(p.run(), true));

test('The linter copes with half-typed code and never loops', () => {
  for (let i = 0; i <= SAMPLE.length; i++) assert.ok(Array.isArray(lint(SAMPLE.slice(0, i))));
  assert.equal(read('<Button').length, 0);
});

test('Each fix can be applied alone, and removes the problem it belongs to', () => {
  for (const f of lint(SAMPLE)) assert.equal(lint(applyFixes(SAMPLE, [f])).length, lint(SAMPLE).length - 1, f.rule);
});
