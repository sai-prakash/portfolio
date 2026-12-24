import { test } from 'node:test';
import assert from 'node:assert/strict';
import { START, VISITS, finish, setSignal, visitState, waiting } from '../lib/day.ts';

test('A visit finished with no signal waits on the phone and is never lost', () => {
  let day = finish(finish(START));
  assert.equal(waiting(day), 2);
  assert.deepEqual(VISITS.map((_, i) => visitState(day, i)), ['waiting', 'waiting', 'next']);
  day = setSignal(day, true);
  assert.equal(waiting(day), 0);
  assert.deepEqual(VISITS.map((_, i) => visitState(day, i)), ['sent', 'sent', 'next']);
});

test('Losing the signal keeps what was sent, and the day cannot run past its last visit', () => {
  let day = setSignal(finish(setSignal(START, true)), false);
  assert.equal(day.sent, 1);
  for (let i = 0; i < 5; i++) day = finish(day);
  assert.equal(day.done, VISITS.length);
  assert.equal(waiting(day), 2);
});
