import { test } from 'node:test';
import assert from 'node:assert/strict';
import { balconyInSun, mixPaint, nameOf, sunAt } from '../components/tv/shows.ts';

test('the sun rises in the east, sets in the west and is high at noon', () => {
  for (const month of [0, 3, 5, 8, 11]) { assert.ok(sunAt(8, month)[0] > 0.5); assert.ok(sunAt(16, month)[0] < -0.5); assert.ok(sunAt(12, month)[2] > sunAt(9, month)[2]); assert.ok(sunAt(3, month)[2] < 0); }
  assert.ok(sunAt(12, 11)[1] < 0 && sunAt(12, 5)[1] > 0, 'south of overhead in December, north of it in June');
});
test('a south balcony gets winter sun and no sun at noon in June', () => { assert.ok(balconyInSun(12, 11)); assert.ok(!balconyInSun(12, 5)); });
test('paint mixes like paint', () => {
  assert.equal(nameOf(0, 1, 1, 0), 'green'); assert.equal(nameOf(1, 1, 0, 0), 'orange'); assert.equal(nameOf(1, 0, 0, 1), 'pink'); assert.equal(nameOf(1, 1, 1, 0), 'brown');
  const g = mixPaint(0, 1, 1, 0); assert.ok(g[1] > g[0] && g[1] > g[2]);
});
