import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { makeAnswerer, jobLines, SAMPLE_JOB, TOPICS } from '../lib/ask/evidence.ts';
import { FOLDERS, folderOf, filesIn } from '../lib/ask/folders.ts';
import { train } from '../lib/ask/tiny-model.ts';
import { slots } from '../lib/times.ts';
import { EMPTY, mood, radius, host, guess, nextStep } from '../lib/notice.ts';

execFileSync('node', ['scripts/build-index.mjs']);
const passages = JSON.parse(fs.readFileSync('public/search-index.json', 'utf8'));
const { answer, pick } = makeAnswerer(passages);

test('every hand-picked quote is on the site', () => {
  for (const t of TOPICS) for (const p of t.picks) assert.ok(pick(p), `${t.key}: ${p.join(' / ')}`);
});
test('an answer is always a sentence from the site, word for word', () => {
  for (const q of ['Can you really code?', 'What went wrong?', 'offline sync', 'Tell me about fuel delivery', 'How does he handle scanned documents?'])
    for (const e of answer(q).evidence) assert.ok(passages[e.i].text.includes(e.quote), q);
});
test('the first questions get the right evidence', () => {
  const says = (q, re) => assert.match(answer(q).evidence.map((e) => e.quote).join(' | '), re, q);
  says('Can you really code?', /wrote most of its code/);
  says('What went wrong?', /filled the memory/);
  says('Do people use what you build?', /1,000 designers/);
  says('How much time did it save?', /90 to 20 minutes/);
  says('Would you move to Germany?', /open to relocation/);
  says('When can you start?', /three months/);
  says('How did you start with computers as a kid?', /triangle/);
});
test('it says when there is nothing', () => {
  for (const q of ['Do you know Kubernetes?', 'Ship a native iOS app in Swift', 'Fluent German', 'favourite colour of banana', 'A sense of humour']) assert.equal(answer(q).how, 'none', q);
});
test('the made-up job is read line by line', () => {
  const how = jobLines(SAMPLE_JOB).map((l) => answer(l).how);
  assert.deepEqual(how, ['picked', 'picked', 'picked', 'picked', 'picked', 'picked', 'none', 'none']);
});
test('every passage is in a folder and no folder is empty', () => {
  const n = FOLDERS.map(() => 0); passages.forEach((p) => n[folderOf(p)]++);
  assert.ok(n.every((x) => x > 0), n.join()); assert.equal(n.reduce((a, b) => a + b), passages.length);
  FOLDERS.forEach((_, i) => assert.ok(filesIn(i, passages).length));
});
test('the small model only offers words that followed on the site', () => {
  const m = train(['the dot is yellow.', 'the dot is live.', 'the dot moves.']);
  assert.deepEqual(m.next('the dot').map((x) => x.word), ['is', 'moves']);
  assert.equal(m.next('the dot')[0].share, 2 / 3); assert.deepEqual(m.next('zebra'), []);
});
test('call times fall on weekdays and in both working days', () => {
  const now = Date.UTC(2026, 11, 25, 3);
  for (const offset of [60, 0, 330, -300, -480]) for (const day of slots(now, () => offset)) for (const { at } of day) {
    const local = new Date(at + offset * 60000), india = new Date(at + 330 * 60000);
    assert.ok(at > now && ![0, 6].includes(local.getUTCDay()) && ![0, 6].includes(india.getUTCDay()));
    assert.ok(local.getUTCHours() >= 8 && local.getUTCHours() <= 18, `${offset} ${local.toISOString()}`);
    assert.ok(india.getUTCHours() >= 8 && india.getUTCHours() <= 20);
  }
  assert.ok(slots(now, () => 60).length === 3 && slots(now, () => 0).length === 3);
});
test('the dot reads behaviour, never identity', () => {
  assert.equal(mood(EMPTY), 'new'); assert.equal(mood({ ...EMPTY, tried: 3 }), 'interested'); assert.equal(mood({ ...EMPTY, turns: 6, tried: 9 }), 'lost');
  assert.ok(radius(0) === 8 && radius(3e5) > radius(6e4) && radius(9e9) <= 17);
  assert.equal(host('https://www.linkedin.com/in/someone?x=1', 'a.app'), 'linkedin.com'); assert.equal(host('https://a.app/work', 'a.app'), ''); assert.equal(guess('linkedin.com'), 'recruiter');
  assert.equal(nextStep({ ...EMPTY, who: 'recruiter' }, '/').href, '/cv'); assert.equal(nextStep({ ...EMPTY, who: 'recruiter' }, '/cv').href, '/hire#time');
});
