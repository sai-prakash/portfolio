// The two openings: the sheet bends without tearing, and the check tells the truth in the right order.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { CLAUSES, CORNER, curlTo, LENGTH, onCurl, pose, SAYS, TALL } from '../lib/hero-lab.ts';

test('the corner goes where the hand takes it', () => {
  for (const to of [{ x: 0.45, y: -0.6 }, { x: 0.2, y: -0.3 }, { x: -0.3, y: 0.2 }, { x: -0.5, y: 0.5 }]) { const p = onCurl(CORNER, curlTo(to)); assert.ok(Math.hypot(p.x - to.x, p.y - to.y) < 0.002, JSON.stringify([to, p])); }
});
test('a sheet nobody has touched is flat, and a bent one never stretches', () => {
  const flat = onCurl({ x: 0.1, y: 0.2 }, curlTo(CORNER)); assert.deepEqual(flat, { x: 0.1, y: 0.2, z: 0 });
  const c = curlTo({ x: -0.2, y: 0.1 }), e = 0.001; for (let x = -0.5; x < 0.49; x += 0.05) for (let y = -TALL / 2; y < TALL / 2; y += 0.05) { const a = onCurl({ x, y }, c), b = onCurl({ x: x + e, y }, c); assert.ok(Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z) < e * 1.01); }
});
test('the check starts and ends with the sheets together', () => {
  for (const t of [0, LENGTH]) assert.ok(pose(t).open < 0.001); assert.equal(pose(0).say, 'rest'); const end = pose(LENGTH); assert.equal(end.say, 'done'); assert.deepEqual([end.right, end.strike, end.slip, end.print, end.wrong], [1, 1, 1, 1, 0]);
});
test('the wrong clause is let go before the right one is marked', () => {
  for (let t = 0; t < LENGTH; t += 0.02) { const p = pose(t); assert.ok(p.wrong < 0.001 || p.right < 0.001, `both at ${t}`); if (p.slip > 0) assert.ok(p.move > 0.99, `corrected too soon at ${t}`); }
});
test('the words match the made-up agreement', () => {
  const by = Object.fromEntries(CLAUSES.map((c) => [c.n, c.value])); assert.equal(by['4.2'], '30 days'); assert.equal(by['4.3'], '60 days'); assert.match(SAYS.wrong, /60 days from clause 4\.3/); assert.match(SAYS.right, /clause 4\.2, and it is 30 days/);
});
test('neither opening is offered to search engines yet', () => {
  for (const f of ['page', 'document/page', 'drawing/page']) assert.match(fs.readFileSync(`app/(site)/lab/${f}.tsx`, 'utf8'), /index: false/); assert.doesNotMatch(fs.readFileSync('app/sitemap.ts', 'utf8'), /\/lab/);
});
test('the chart still shows what its data does', async () => {
  const { landscape, ROWS, COLUMNS } = await import('../lib/landscape.ts'), { lowest } = await import('../lib/series.ts'), l = landscape();
  assert.equal(l.rows.length, ROWS); assert.equal(l.thin.length, COLUMNS); assert.equal(lowest(l.thin).toFixed(1), '83.1'); assert.equal(lowest(l.whole), 61); assert.equal(l.whole.length, 2000); assert.equal(l.close.filter((p) => p === 61).length, 3);
  assert.ok(Math.min(...l.rows.flatMap((r) => [...r])) > 80, 'averaging hides the fall in every row');
});
test('the workbench is only told about a correction someone made', () => {
  assert.doesNotMatch(fs.readFileSync('components/lab/DocumentHero.tsx', 'utf8'), /#reviewed/); assert.match(fs.readFileSync('components/lab/DrawingHero.tsx', 'utf8'), /decision \? '\/work\/golden-datasets#reviewed'/);
});
