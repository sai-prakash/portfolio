import { test } from 'node:test';
import assert from 'node:assert/strict';
import { kolamOf } from '../components/ground/kolam.ts';
import { FORMS } from '../components/ground/forms.ts';

test('every project has kolams, and each is one line that never breaks', () => {
  for (const p of ['golden-datasets', 'design-system-checks', 'fuel-delivery']) {
    assert.ok(FORMS.filter((f) => f.for === p).length >= 3, p); let last = '';
    for (let seed = 1; seed <= 40; seed++) { const k = kolamOf(p, last, seed); assert.notEqual(k.form, last); last = k.form; assert.equal(k.loop.d.match(/M/g).length, 1); assert.equal(FORMS.find((f) => f.name === k.form).for, p); assert.ok(k.dots.size >= 13); }
  }
});
