// Whatever someone lays the site on, the words come first.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { colours, MATERIALS, mix, NAMES, title } from '../components/ground/materials.ts';
import { colors } from '../lib/tokens.ts';

const lum = (c) => { const [r, g, b] = c.map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255), rgb = (s) => s.match(/\d+/g).map((v) => v / 255);
const lays = NAMES.flatMap((a) => [{ a }, ...NAMES.filter((b) => b !== a).flatMap((b) => [0.15, 0.3, 0.5, 0.7, 0.85].map((k) => ({ a, b, k })))]);
const ink = (name, dark) => hex(colors.find((c) => c.name === name)[dark ? 'dark' : 'light']);

test('text passes AA on every surface and every mix, by day and by night', () => {
  for (const l of lays) for (const dark of [true, false]) for (const [name, bg] of Object.entries(colours(mix(l), dark))) for (const t of ['ink', 'ink-2']) {
    const r = ratio(ink(t, dark), rgb(bg)); assert.ok(r >= 4.5, `${t} on ${title(l)} ${name}, ${dark ? 'night' : 'day'}: ${r.toFixed(2)}`);
  }
});
test('and it still passes where the lamp is brightest', () => {
  for (const l of lays) { const m = mix(l), lit = m.night.map((v, i) => v + [0.036, 0.031, 0.021][i] + m.shine * 0.24 * 1.8 * [0.085, 0.078, 0.062][i]); assert.ok(ratio(ink('ink-2', true), lit) >= 4.5, title(l)); }
});
test('a mix keeps some of both, and has its own name and voice', () => {
  const m = mix({ a: 'stone', b: 'brass', k: 0.5 }); assert.ok(m.fleck > 0.5 && m.grain > 0.5); assert.equal(m.voice.ring.length, MATERIALS.stone.voice.ring.length + MATERIALS.brass.voice.ring.length);
  assert.equal(title({ a: 'stone', b: 'brass', k: 0.5 }), 'Stone and brass'); assert.equal(title({ a: 'stone', b: 'brass', k: 0.8 }), 'Brass with a little stone');
});
