// Guards the words on the site: links resolve, demos exist, and known-wrong facts never come back.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';

const read = (dir) => fs.readdirSync(`content/${dir}`).filter((f) => f.endsWith('.mdx')).map((f) => ({ dir, slug: f.replace('.mdx', ''), ...matter(fs.readFileSync(path.join('content', dir, f), 'utf8')) }));
const work = read('work');
const posts = read('posts');
const live = [...work, ...posts].filter((d) => d.data.status === 'published');
const demos = new Set([...fs.readFileSync('components/demos/registry.ts', 'utf8').matchAll(/^\s+'([\w-]+)':/gm)].map((m) => m[1]));
const pages = new Set(['/', '/work', '/writing', '/about', '/hire', '/cv', '/playground', '/system', '/catch', '/break', '/check', '/accessibility', '/privacy', '/llms.txt', ...live.map((d) => `/${d.dir === 'work' ? 'work' : 'writing'}/${d.slug}`)]);

for (const d of live) {
  test(`${d.dir}/${d.slug}: links and demos exist`, () => {
    for (const [, href] of d.content.matchAll(/\]\((\/[^)#?]*)/g)) assert.ok(pages.has(href), `broken link ${href}`);
    for (const [, name] of d.content.matchAll(/<Demo name="([^"]+)"/g)) assert.ok(demos.has(name), `unknown demo ${name}`);
    if (d.data.hero) assert.ok(demos.has(d.data.hero), `unknown hero ${d.data.hero}`);
    assert.ok(!/EditorNote|TODO|TBD|lorem/i.test(d.content), 'unfinished text');
  });
}

test('titles and dates match the confirmed record', () => {
  const all = [...live.map((d) => d.content + JSON.stringify(d.data)), fs.readFileSync('content/about.json', 'utf8')].join('\n');
  for (const wrong of [/Innovation Architect/, /Lead Product Designer/, /Senior UX Engineer/, /eleven years at SAP/i]) assert.doesNotMatch(all, wrong);
});
