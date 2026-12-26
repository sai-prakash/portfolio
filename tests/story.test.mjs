import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { SCENES } from '../components/story/scenes.ts';
import { SIDE, tone } from '../components/story/portrait.ts';

test('every part of the story has a scene, and the yellow dot is always somewhere', () => {
  const ids = SCENES.map((s) => s.id); assert.equal(new Set(ids).size, ids.length);
  const page = fs.readFileSync('app/(site)/about/page.tsx', 'utf8');
  for (const id of ids.slice(1, -1)) assert.ok(page.includes(`id: '${id}'`), `${id} has no words`);
  for (const stop of JSON.parse(fs.readFileSync('content/journey.json', 'utf8')).stops) for (const f of stop.files) assert.ok(page.includes(`text('${f.id}')`), `${f.id} is missing from the film`);
  for (const s of SCENES) for (let p = 0; p <= 1; p += 0.05) { const d = s.dot(p); assert.ok(d.every(Number.isFinite) && d[2] > 1, `${s.id} at ${p}`); }
});
test('the portrait map is complete, has light and dark, and leaves the background out', () => {
  let out = 0, dark = 0, light = 0;
  for (let y = 0; y < SIDE; y++) for (let x = 0; x < SIDE; x++) { const t = tone((x + 0.5) / SIDE, (y + 0.5) / SIDE); assert.ok(t === -1 || (t >= 0 && t <= 1)); if (t < 0) out++; else if (t > 0.7) dark++; else if (t < 0.3) light++; }
  assert.ok(out > 4000 && dark > 2000 && light > 2000, `${out} ${dark} ${light}`); assert.equal(tone(0.01, 0.01), -1);
});
