import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ANSWERS, CLAUSES, boast, isWrong } from '../lib/catch.ts';
import { jobBrief } from '../lib/ask/email.ts';

test('exactly one answer is wrong, and it quotes a real number from the wrong clause', () => {
  const wrong = ANSWERS.filter((a) => isWrong(a.id));
  assert.equal(wrong.length, 1);
  const mark = (id) => CLAUSES.find((c) => c.id === id).mark;
  assert.equal(mark(wrong[0].cites), wrong[0].value);
  assert.notEqual(mark(wrong[0].settles), wrong[0].value);
});
test('the result is honest about tries, and leaves out a time that means nothing', () => {
  assert.equal(boast(9, 1), 'caught it in 9 seconds');
  assert.equal(boast(1, 1), 'caught it in 1 second');
  assert.equal(boast(4000, 1), 'caught it');
  assert.equal(boast(9, 2), 'caught it on try 2');
});
test('a brief quotes related work and never hides the gaps', () => {
  const text = jobBrief('https://x.test', [{ need: 'React', how: 'found', quote: 'I built it.', from: 'CV', url: '/cv' }, { need: 'Swift', how: 'none' }]);
  assert.match(text, /React\n {2}“I built it.” \(CV: https:\/\/x\.test\/cv\)/);
  assert.match(text, /TO ASK SAI ABOUT\n- Swift/);
});
