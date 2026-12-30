import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FORMS } from '../components/ground/forms.ts';
import { chance, kolamOf, trace, weave } from '../components/ground/kolam.ts';

const visit = { stops: [{ id: 'me', ms: 4000 }, { id: 'datasets', ms: 9000 }, { id: 'tyres', ms: 6000 }, { id: 'datasets', ms: 3000 }].map((s) => ({ ...s, name: s.id, short: s.id })), ms: 22000, corrected: false, prints: 0, marks: 0 };

test('every form can be drawn as one unbroken line', () => {
  for (const f of FORMS) for (let seed = 0; seed < 12; seed++) {
    const k = weave(f.rows, chance(seed)); assert.ok(k, `${f.name} with seed ${seed}`);
    assert.equal(trace(k.dots, k.shut).loops.length, 1, f.name); assert.ok(k.dots.size >= 13, `${f.name} lost its dots`);
  }
});
test('the same visit almost never gives the same kolam', () => {
  const seen = new Set(Array.from({ length: 300 }, (_, i) => kolamOf(visit, i * 7919).loop.d)); assert.ok(seen.size > 280, `only ${seen.size} of 300 differ`);
});
test('a kolam always belongs to something they stopped at', () => {
  for (let i = 0; i < 200; i++) { const { form } = kolamOf(visit, i); assert.ok(FORMS.find((f) => f.name === form).for.some((id) => visit.stops.some((s) => s.id === id)), form); }
});
test('any shape at all can be joined into one line', () => {
  for (let i = 0; i < 200; i++) { const r = chance(i); assert.ok(weave(Array.from({ length: 9 }, () => Array.from({ length: 11 }, () => (r() < 0.6 ? '#' : '.')).join('')), r)); }
});
test('a corrected answer is one dot of the kolam, and is never claimed otherwise', () => {
  for (let i = 0; i < 40; i++) { const k = kolamOf({ ...visit, corrected: true }, i); assert.ok(k.dots.has(k.kept)); assert.equal(kolamOf(visit, i).kept, null); }
});
