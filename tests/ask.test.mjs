import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { makeAnswerer, makeChecker, jobLines, SAMPLE_JOB, TOPICS } from '../lib/ask/evidence.ts';
import { jobEmail } from '../lib/ask/email.ts';
import { PLACES, pageOf, placeOf } from '../lib/ask/places.ts';
import { STARTS } from '../lib/ask/starts.ts';
import { arrange } from '../lib/ask/field.ts';
import { makeLive, sentences } from '../lib/ask/find.ts';
import { train } from '../lib/ask/tiny-model.ts';
import { slots } from '../lib/times.ts';
import { EMPTY, mood, radius, host, guess, nextStep } from '../lib/notice.ts';

execFileSync('node', ['scripts/build-index.mjs']);
const passages = JSON.parse(fs.readFileSync('public/search-index.json', 'utf8'));
const { answer, pick } = makeAnswerer(passages), check = makeChecker({ answer, pick });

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
  says('Would you move to Dubai?', /open to relocation/);
  says('Are you open to roles in Riyadh?', /open to relocation/);
  says('Can you relocate to the UK?', /open to relocation/);
  says('When can you start?', /60-day notice/);
  says('Do you need visa sponsorship?', /need visa sponsorship/);
  says('How did you start with computers as a kid?', /triangle/);
});
test('it says when there is nothing', () => {
  for (const q of ['Do you know Kubernetes?', 'Ship a native iOS app in Swift', 'Fluent German', 'favourite colour of banana', 'A sense of humour']) assert.equal(answer(q).how, 'none', q);
});
test('the made-up job is read line by line', () => {
  assert.deepEqual(jobLines(SAMPLE_JOB).map((l) => check(l).how), ['near', 'found', 'found', 'found', 'found', 'found', 'none', 'none']);
});
test('the job check never claims what the site can’t show', () => {
  const how = { ask: ['Must be authorised to work in the UK without sponsorship.', 'Ten years of experience building production AI applications.', '5+ years of front-end experience', 'You have managed a team of 10 designers', 'On-site in Berlin 3 days a week', 'Comfortable with ambiguity'],
    none: ['German B2', 'Fluent German', 'PhD in computer science', 'Train foundation models from scratch', 'Deep expertise in PyTorch and CUDA', 'Experience with GraphQL', 'Experience in healthcare', 'Ship a native iOS app in Swift'], near: ['Experience with React, TypeScript and AWS.'], found: ['Experience with React and TypeScript.'] };
  for (const [want, lines] of Object.entries(how)) for (const l of lines) assert.equal(check(l).how, want, l);
  assert.match(check('Experience with React, TypeScript and AWS.').note, /Nothing here about AWS/);
  assert.match(check('Experience with React and TypeScript.').evidence.quote, /React, TypeScript/);
});
test('proof has to fit the claim, or the answer says what is missing', () => {
  const daily = check('Build AI products that people use every day'); assert.equal(daily.how, 'near'); assert.match(daily.note, /daily use/);
  const node = check('Experience with Node.js'); assert.equal(node.how, 'near'); assert.match(node.note, /doesn’t mention Node/);
  assert.equal(check('Products with millions of users').how, 'none');
  for (const w of ['React', 'TypeScript', 'Python', 'FastAPI', 'Figma plugins', 'MCP']) { const r = check(`Experience with ${w}`); assert.equal(r.how, 'found', w); assert.match(r.evidence.quote, new RegExp(w.replace(/s$/, ''), 'i')); }
});
test('a line about work permits gets the plain answer', () => assert.match(check('Must be authorised to work in the UK without sponsorship.').evidence.quote, /need visa sponsorship/));
test('each kind of requirement gets the right proof', () => {
  const says = (line, re) => assert.match(check(line).evidence?.quote ?? 'nothing', re, line);
  says('Prototype Figma plugins and agent workflows', /Figma plugin/);
  says('AI-assisted audits and linting for token misuse', /compliance check/);
  says('Build and maintain MCP integrations', /MCP/);
  says('Micro-frontends and motion work is preferred', /micro-frontends/);
  says('Raise AI proficiency through workshops', /workshops/);
  says('Grow a design system used by many teams', /design system/);
  says('Work closely with product managers and engineers', /link between/);
  for (const l of ['Experience with right-to-left Arabic products', 'Experience with Vue, Kafka or Tailwind', 'Knowledge of accounting', 'Embed yourself in the community']) assert.equal(check(l).how, 'none', l);
});
test('a long ad does not get one sentence again and again', () => {
  const used = new Map(), lines = ['Build AI products', 'Write production code', 'Strong React skills', 'Ship features end to end', 'Use AI coding tools'];
  const quotes = lines.map((l) => check(l, used).evidence.quote);
  assert.ok(new Set(quotes).size >= 4, quotes.join(' | '));
});
test('perks are not requirements', () => { assert.deepEqual(jobLines('Private health insurance\n30 days of holiday\nReact skills'), ['React skills']); });
test('the email holds the lines and stays short', () => {
  const lines = Array(30).fill({ need: 'x'.repeat(200) + ' y', how: 'found' }).concat({ need: 'Fluent German', how: 'none' }), href = jobEmail('a@b.c', lines);
  assert.ok(href.length < 1900, String(href.length)); assert.match(decodeURIComponent(href), /and 25 more[\s\S]*Fluent German/);
});
test('reading a job keeps its numbers and every line', () => {
  assert.deepEqual(jobLines('5+ years of React\n1. Ship things well\n- React\n2) Mentor people\n3 days on site'), ['5+ years of React', 'Ship things well', 'React', 'Mentor people', '3 days on site']);
  assert.equal(jobLines(Array(40).fill('Build good things').join('\n')).length, 40);
});
test('every passage has a place in the journey and no place is empty', () => {
  const n = PLACES.map(() => 0); passages.forEach((p) => n[placeOf(p)]++);
  assert.ok(n.every((x) => x > 0), n.join()); assert.equal(n.reduce((a, b) => a + b), passages.length);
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

const lines = passages.flatMap((p) => sentences(p.text).map((t) => ({ len: t.length, place: placeOf(p), page: pageOf(p) })));
for (const box of [{ x: 20, y: 40, w: 346, h: 300 }, { x: 0, y: 0, w: 358, h: 96 }, { x: 600, y: 90, w: 620, h: 600 }, { x: 0, y: 0, w: 280, h: 280 }])
  for (const kind of ['page', 'time', 'project', 'triangle', 'temple', 'monster']) {
    if (box.h < 300 && (kind === 'time' || kind === 'project')) continue;
    test(`${lines.length} sentences as “${kind}” in ${box.w} by ${box.h}: all inside, none overlapping`, () => {
      const { at } = arrange(kind, lines, box, PLACES); assert.equal(at.filter(Boolean).length, lines.length);
      for (const b of at) assert.ok(b.w > 0.3 && b.h > 0.5 && b.x >= box.x - 0.5 && b.y >= box.y - 0.5 && b.x + b.w <= box.x + box.w + 0.5 && b.y + b.h <= box.y + box.h + 0.5, JSON.stringify(b));
      const rows = new Map(); for (const b of at) { const k = Math.round(b.y * 4); (rows.get(k) ?? rows.set(k, []).get(k)).push(b); }
      for (const r of rows.values()) { r.sort((a, b) => a.x - b.x); for (let i = 1; i < r.length; i++) assert.ok(r[i].x >= r[i - 1].x + r[i - 1].w - 0.05); }
    });
  }

test('typing lights up the sentences that contain the words, even half a word', () => {
  const live = makeLive(passages.flatMap((p) => sentences(p.text)));
  assert.equal(live('').any, 0); assert.equal(live('can you').any, 0); assert.equal(live('zzqx').any, 0);
  assert.ok(live('designers').full > 5); assert.ok(live('designer').full >= live('designers').full); assert.ok(live('design system').full < live('design').full);
});

test('every sentence that glows on the home page is still on the site, word for word', () => {
  const all = passages.flatMap((p) => sentences(p.text)); for (const s of STARTS) assert.ok(all.includes(s), s);
});

test('no sentence is cut short or runs into the next one', () => {
  const site = passages.filter((p) => p.kind === 'case study' || p.kind === 'article').flatMap((p) => sentences(p.text));
  assert.deepEqual(site.filter((s) => !/[.!?)”]$/.test(s) || / - |[a-z]\. [A-Z]/.test(s)), []);
});
