import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { FILMS, drawAt, frameAt, scenesIn } from '../components/film/films.ts';
import { PROBLEMS, STAGES, stateOf } from '../lib/pipeline.ts';

for (const [slug, film] of Object.entries(FILMS)) test(`${slug}: every cut is exactly as long as it says, and every moment draws`, () => {
  for (const cut of film.cuts) {
    const list = scenesIn(film, cut);
    assert.equal(list.reduce((n, s) => n + s.len, 0), cut);
    for (const s of list) assert.ok(s.say.split(' ').length / s.len <= 3.4, `${cut}s ${s.id}: too many words to read in ${s.len}s`);
    for (let t = 0; t <= cut; t += 0.25) {
      const { svg } = drawAt(film, cut, t);
      assert.doesNotMatch(svg, /NaN|undefined|Infinity/, `${cut}s at ${t}`);
      const [, x, y] = svg.match(/film-mark" cx="([-\d.]+)" cy="([-\d.]+)"/).map(Number);
      assert.ok(x >= 0 && x <= 400 && y >= 0 && y <= 320, `${cut}s at ${t}: the marker leaves the frame (${x}, ${y})`);
    }
  }
  assert.equal(frameAt(film, 30, 30).k, 1);
});
test('the numbers in the films are the ones on the pages', () => {
  const pages = ['golden-datasets', 'design-system-checks', 'liquidity-co-pilot'].map((s) => fs.readFileSync(`content/work/${s}.mdx`, 'utf8')).join('\n');
  for (const n of ['90', '20', '137', '39', '1,000', '218', '37', '15']) assert.ok(pages.includes(n), n);
});
test('every problem in the pipeline is noticed, never before it happens', () => {
  const at = (id) => STAGES.findIndex((s) => s.id === id);
  for (const p of PROBLEMS) { assert.ok(at(p.caught) >= at(p.from) && at(p.from) >= 0, p.id); assert.equal(STAGES.filter((s) => stateOf(s.id, p) === 'caught').length, 1); }
});
