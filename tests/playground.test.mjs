import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PRESETS, runChecks, taskChecks, paymentExample, feedbackFor, parseUI } from '../lib/playground.ts';

for (const reference of [false,true]) for (const approve of [false,true]) {
  test('Payment components: reference=' + reference + ', approve=' + approve, () => {
    const tree = paymentExample(reference, approve);
    assert.equal(runChecks(tree).filter(c => c.ok).length, 6);
    const checks = taskChecks(tree, PRESETS[0].prompt);
    assert.deepEqual(checks.map(c => c.ok), [reference, approve]);
    if (!approve) assert.match(feedbackFor(checks), /Approve payment/);
  });
}

for (const [i, preset] of PRESETS.entries()) {
  test('Sample pair ' + i, () => {
    const [a,b] = preset.attempts;
    assert.equal(runChecks(a).filter(c => c.ok).length, [2,3,3][i]);
    assert.ok(runChecks(b).every(c => c.ok));
    assert.deepEqual(taskChecks(b,preset.prompt).map(c => c.ok), Array(i === 2 ? 3 : 2).fill(true));
    assert.ok(taskChecks({type:'Stack'},preset.prompt).every(c => !c.ok));
  });
}
test('Custom prompts remain unscored', () => assert.deepEqual(taskChecks(paymentExample(true,true),'Unrelated task'),[]));
test('Reject unsupported output', () => {
  for (const value of ['null','{}','{"type":"Card","children":[null]}','{"type":"Text","props":{"label":{}}}']) assert.equal(parseUI(value), null);
  assert.ok(parseUI(JSON.stringify(PRESETS[0].attempts[1])));
});
test('A heading or hidden subtree cannot substitute for a button', () => {
  const tree = {type:'Text',children:[{type:'Button',children:'Approve payment'}]};
  assert.equal(taskChecks(tree,PRESETS[0].prompt)[1].ok,false);
});

import { controlStudy } from '../lib/playground.ts';

test('Each omission produces precisely the expected failures without changing the reference examples', () => {
  const original = JSON.stringify(PRESETS);
  const groups = controlStudy();
  assert.deepEqual(groups.map(g => g.trials.length), [4, 4, 8]);
  for (const { trials } of groups) {
    assert.equal(new Set(trials.map(t => t.missing.join(','))).size, trials.length);
    for (const t of trials) {
      assert.equal(t.system.length, 6);
      assert.equal(t.systemPass, true);
      assert.deepEqual(t.task.filter(c => !c.ok).map(c => c.id), t.missing);
      assert.equal(t.taskPass, !t.missing.length);
    }
  }
  assert.equal(JSON.stringify(PRESETS), original);
});
