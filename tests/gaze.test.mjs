import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { learn, look, miss, steady, tally } from '../lib/gaze.ts';

const rnd = (() => { let s = 7; return () => ((s = (s * 16807) % 2147483647) / 2147483647 - 0.5); })();
/** A made-up face: the eyes turn towards the place, and the head drifts a little on its own. */
const face = (x, y, noise = 0.004) => { const h = rnd() * 0.02, v = rnd() * 0.02; return [x / 9000 + h * 0.4, y / 12000 + v * 0.4, x / 1500, -y / 1400, h, v, 0.6 + h, 0.5 + v, 0.2 + rnd() * 0.002, 0.5].map((q) => q + rnd() * noise); };
const grid = [0.08, 0.5, 0.92].flatMap((x) => [0.1, 0.5, 0.9].map((y) => ({ x: x * 1280, y: y * 800 })));

test('nine dots are enough to find a part of the page', () => {
  const m = learn(grid.flatMap((at) => Array.from({ length: 12 }, () => ({ f: face(at.x, at.y), at }))));
  const off = miss([[400, 240], [900, 260], [880, 560], [410, 540]].map(([x, y]) => { const calm = steady(); let got; for (let i = 0; i < 7; i++) got = calm(look(m, face(x, y))); return { at: { x, y }, got }; }));
  assert.ok(off < 120, `off by ${off}`);
});
test('it will not guess from too few looks', () => assert.equal(learn([{ f: [1, 2], at: { x: 1, y: 1 } }]), null));
test('one odd frame changes nothing', () => { const calm = steady(5); for (let i = 0; i < 4; i++) calm({ x: 100, y: 100 }); assert.deepEqual(calm({ x: 9000, y: -50 }), { x: 100, y: 100 }); });
test('time goes to the part looked at, and a gap is not counted', () => {
  const parts = [{ name: 'a', x0: 0, y0: 0, x1: 100, y1: 100 }, { name: 'b', x0: 0, y0: 200, x1: 100, y1: 300 }], seen = [0, 100, 200, 300].map((t) => ({ x: 50, y: 50, t })).concat([5000, 5100].map((t) => ({ x: 50, y: 180, t })));
  assert.deepEqual(tally(seen, parts, 60), [{ name: 'a', ms: 300 }, { name: 'b', ms: 100 }]);
});
test('the eye library has nobody to report to', () => {
  const at = 'node_modules/@mediapipe/tasks-vision/', all = ['vision_bundle.mjs', 'wasm/vision_wasm_internal.js'].map((f) => fs.readFileSync(at + f, 'utf8')).join('');
  assert.doesNotMatch(all, /https?:\/\/[\w.]*(googleapis|gstatic)|sendBeacon|v1\/log/); // later versions send usage logs to Google
});
test('the camera is asked for in one place, without sound', () => { const c = fs.readFileSync('components/eyes/camera.ts', 'utf8'); assert.match(c, /audio: false/); assert.doesNotMatch(c, /fetch\(|toDataURL|MediaRecorder|toBlob/); });
