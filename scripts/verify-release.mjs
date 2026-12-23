// Run from the repository root after building. Check the output recruiters and
// the search assistant actually receive, including previews with draft flags.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import assert from 'node:assert/strict';
import matter from 'gray-matter';

const read = path => readFileSync(path, 'utf8');
const root = '.next/server/app';
const page = route => read(root + (route === '/' ? '/index' : route) + '.html');
const sitemap = read(root + '/sitemap.xml.body');
const index = read('public/search-index.json');
const llms = read(root + '/llms.txt.body');
const feed = read(root + '/feed.xml.body');
const pages = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => new URL(m[1]).pathname);
for (const route of ['/', '/hire', '/cv', '/about', '/work', '/playground', '/work/promptforge', '/work/design-system-checks']) {
  assert.ok(pages.includes(route), 'Missing sitemap route ' + route);
}
for (const route of pages) {
  const html = page(route);
  assert.equal((html.match(/<h1[ >]/g) ?? []).length, 1, 'Main heading on ' + route);
  assert.doesNotMatch(html, /Unknown demo|Fix with feedback|NaN%|EditorNote/, route);
}
for (const [dir, prefix] of [['work','work'], ['posts','writing']]) {
  for (const file of readdirSync('content/' + dir).filter(f => f.endsWith('.mdx'))) {
    const {data} = matter(read('content/' + dir + '/' + file));
    const route = '/' + prefix + '/' + file.slice(0, -4);
    if (data.status === 'published') {
      assert.ok(pages.includes(route), 'Missing published page ' + route);
    } else {
      assert.ok(!existsSync(root + route + '.html'), 'Draft rendered at ' + route);
      for (const output of [index, llms, sitemap, feed]) assert.ok(!output.includes(route), 'Draft linked at ' + route);
    }
  }
}
for (const passage of JSON.parse(index)) {
  const [route, anchor] = passage.url.split('#');
  assert.ok(pages.includes(route), 'Missing search result ' + route);
  if (anchor) assert.ok(page(route).includes('id="' + anchor + '"'), 'Missing heading ' + passage.url);
}
assert.match(page('/cv'), /href="\/Sai-Prakash-CV.pdf"/);
assert.match(page('/hire'), /href="mailto:/);
assert.ok(readFileSync('public/Sai-Prakash-CV.pdf').subarray(0, 5).toString() === '%PDF-');
console.log('Release checks passed for ' + pages.length + ' indexed pages and ' + JSON.parse(index).length + ' search passages.');
