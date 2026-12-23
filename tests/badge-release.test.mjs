import { test } from 'node:test';
import assert from 'node:assert/strict';
import { APPS, V1, V2, answer, check, migrate, registryLine, uses } from '../lib/badge-release.ts';

const before = JSON.stringify(APPS);
test('Both apps work on version 1 and all six uses break on version 2', () => {
  assert.equal(APPS.flatMap(uses).length, 6);
  assert.equal(check(APPS, V1).length, 0);
  assert.equal(check(APPS, V2).length, 6);
});
test('The migration moves what it is sure of and asks about the rest', () => {
  const { apps, moved, questions } = migrate(APPS);
  assert.equal(moved, 3);
  assert.deepEqual(questions.map((q) => q.text), ['Card declined', 'Waiting on legal', '{step.name}']);
  assert.deepEqual(check(apps, V2).map((p) => p.source), questions.map((q) => q.source), 'unanswered uses still fail');
});
test('Every combination of answers ends with nothing broken, and text never changes', () => {
  for (let mask = 0; mask < 8; mask++) {
    let { apps, questions } = migrate(APPS);
    questions.forEach((q, i) => { apps = answer(apps, q, q.options[(mask >> i) & 1].code); });
    assert.equal(check(apps, V2).length, 0);
    assert.deepEqual(apps.flatMap(uses).map((u) => u.text), APPS.flatMap(uses).map((u) => u.text));
  }
});
test('Running it twice changes nothing the second time', () => {
  const once = migrate(APPS);
  assert.deepEqual(migrate(once.apps).apps, once.apps);
  assert.equal(migrate(once.apps).moved, 0);
});
test('The original files are untouched, so rolling back is putting them back', () => assert.equal(JSON.stringify(APPS), before));
test('An agent reading the old line writes code the new version rejects', () => {
  assert.match(registryLine(V1), /tone: info \| success \| warning \| danger/);
  assert.match(registryLine(V2), /status: .*failed \| blocked/);
  assert.equal(check([{ file: 'x', team: 'x', code: '<Badge tone="success">Paid</Badge>' }], V2)[0].why, 'Badge v2 has no “tone” prop');
});
