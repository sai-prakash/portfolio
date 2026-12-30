import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { retrieve } from '../lib/ai/retrieve.ts';

test('Recruiter queries avoid unrelated passages and recover after failed index reads', async t => {
  const facts = JSON.parse(fs.readFileSync('content/about.json', 'utf8')).facts;
  const docs = facts.map(f => ({ ...f, kind: 'about', heading: f.topic, title: 'About Sai', url: '/about' }));
  docs.unshift({ kind: 'article', title: 'Build', heading: 'AI', text: 'What did Sai personally build? Does he need visa sponsorship?', url: '/writing' });
  const request = t.mock.method(globalThis, 'fetch', async () => Response.json(docs));
  request.mock.mockImplementationOnce(async () => new Response(null, {status:503}));
  assert.equal((await retrieve('Where can I find his CV?'))[0].url, '/cv');
  assert.deepEqual(await retrieve('What salary does he want?'), []);
  await assert.rejects(retrieve('What did Sai personally build?'));
  assert.match((await retrieve('What did Sai personally build?'))[0].text, /golden dataset/i);
  const visa = await retrieve('Does he need visa sponsorship?');
  assert.equal(visa.length, 1); assert.match(visa[0].text, /need visa sponsorship/);
  assert.equal(request.mock.callCount(), 2);
});
