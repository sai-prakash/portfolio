import { test } from 'node:test';
import assert from 'node:assert/strict';
import { decisionRecord, advance, passages } from '../lib/review-example.ts';

test('Looking up a real paragraph does not verify its meaning', () => {
  const checking = advance('proposed');
  const record = decisionRecord(checking);
  const source = passages.find(p => p.id === record.proposal.paragraphId);
  assert.equal(source.days, record.proposal.days);
  assert.match(source.before, /delivery record/);
  assert.equal(record.decision, null);
});

test('Correction links a different paragraph and leaves the original intact', () => {
  const stage = advance(advance('proposed'));
  const { proposal, decision } = decisionRecord(stage);
  assert.equal(proposal.days, 60);
  assert.equal(decision.days, 30);
  assert.notEqual(proposal.paragraphId, decision.paragraphId);
  assert.match(passages.find(p => p.id === decision.paragraphId).before, /Payment/);
  assert.equal(advance(stage), 'proposed');
  assert.equal(decisionRecord(advance(stage)).decision, null);
});
