// The site obeys its own design system. A size, corner or colour that isn't a token fails here.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ts = fs.readFileSync('lib/tokens.ts', 'utf8');
const block = (name) => ts.split(`export const ${name} =`)[1].split('] as const')[0];
const pairs = (name) => [...block(name).matchAll(/name: '([\w-]+)', value: '([^']+)'/g)].map((m) => [m[1], m[2]]);
const themed = [...`${block('colors')}${block('fixed')}`.matchAll(/name: '([\w-]+)', light: '(#\w+)', dark: '(#\w+)'/g)];

const walk = (dir, ext) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name), ext) : e.name.endsWith(ext) ? [path.join(dir, e.name)] : []));
const css = [...walk('app/(site)', '.css'), ...walk('components', '.css')];

// Exceptions, each with a reason. Adding one should be an argument, not a reflex.
const allowed = [
  { match: /\.sc-send\b/, why: 'The review demo teaches that this blue is hard-coded.' },
  { match: /mask/, why: 'Mask gradients need any opaque colour. It is never seen.' },
];

/** Every declaration outside print styles, with its selector. */
function declarations(file) {
  const text = fs.readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  const out = []; const stack = []; let buf = '';
  const flush = () => {
    const at = buf.indexOf(':');
    if (at > 0 && stack.length && !stack.some((s) => /@media[^{]*print/.test(s))) out.push({ file, selector: stack.at(-1), prop: buf.slice(0, at).trim(), value: buf.slice(at + 1).trim() });
    buf = '';
  };
  for (const ch of text) {
    if (ch === '{') { stack.push(buf.trim()); buf = ''; } else if (ch === '}') { flush(); stack.pop(); } else if (ch === ';') flush(); else buf += ch;
  }
  return out;
}
const all = css.flatMap(declarations);
const excused = (d) => allowed.some((a) => a.match.test(d.selector) || a.match.test(d.prop));
const report = (bad) => bad.map((d) => `${d.file}: ${d.selector} { ${d.prop}: ${d.value} }`).join('\n');

test('the test reads the stylesheets', () => assert.ok(all.length > 500, `only ${all.length} declarations found`));

test('lib/tokens.ts and the stylesheet hold the same values', () => {
  const globals = fs.readFileSync('app/(site)/globals.css', 'utf8');
  const [light, rest] = [globals.slice(0, globals.indexOf('/* Dark theme')), globals.slice(globals.indexOf('/* Dark theme'))];
  for (const [, name, l, d] of themed) {
    assert.ok(light.includes(`--${name}: ${l};`), `--${name} light`);
    if (l !== d) assert.equal(rest.split(`--${name}: ${d};`).length - 1, 2, `--${name} dark, in both dark blocks`);
  }
  for (const [n, v] of pairs('type')) assert.ok(light.includes(`--fs-${n}: ${v};`), `--fs-${n}`);
  for (const [n, v] of pairs('radius')) assert.ok(light.includes(`--r-${n}: ${v};`), `--r-${n}`);
});

test('every text size is a token', () => {
  const ok = /^(var\(--fs-[\w]+\)|inherit|[\d.]+em)$/;
  const bad = all.filter((d) => !excused(d) && ((d.prop === 'font-size' && !ok.test(d.value)) || (d.prop === 'font' && d.value !== 'inherit' && !/var\(--fs-\w+\)/.test(d.value))));
  assert.equal(bad.length, 0, report(bad));
});

test('every corner is a token', () => {
  const bad = all.filter((d) => !excused(d) && /radius$/.test(d.prop) && !d.value.split(/\s+/).every((v) => /^(0|!important|var\(--r-\w+\))$/.test(v)));
  assert.equal(bad.length, 0, report(bad));
});

test('every colour is a token', () => {
  const defines = (d) => d.prop.startsWith('--') && /^:root/.test(d.selector);
  const bad = all.filter((d) => !excused(d) && !defines(d) && /#[0-9a-f]{3,8}\b|\brgba?\(|\bhsla?\(|(?<![\w-])(white|black)(?![\w-])/i.test(d.value.replace(/url\([^)]*\)/g, '')));
  assert.equal(bad.length, 0, report(bad));
});

test('no stylesheet uses a token that does not exist', () => {
  const names = new Set([...themed.map((m) => m[1]), ...pairs('type').map(([n]) => `fs-${n}`), ...pairs('radius').map(([n]) => `r-${n}`)]);
  for (const d of all) for (const [, n] of d.value.matchAll(/var\(--((?:fs|r)-[\w]+)\)/g)) assert.ok(names.has(n), `${d.file}: --${n}`);
  const defined = new Set(all.filter((d) => d.prop.startsWith('--')).map((d) => d.prop));
  const inline = [...walk('app/(site)', '.tsx'), ...walk('components', '.tsx')].flatMap((f) => [...fs.readFileSync(f, 'utf8').matchAll(/['"`]var\((--[\w-]+)\)/g)].map((m) => m[1]));
  const used = [...all.flatMap((d) => [...d.value.matchAll(/var\((--[\w-]+)\)/g)].map((m) => m[1])), ...inline];
  for (const n of used) assert.ok(defined.has(n), `${n} is used but never defined`);
});

test('inline styles use tokens too', () => {
  const bad = [];
  // og.tsx draws the share image, where CSS variables do not exist.
  for (const f of [...walk('app/(site)', '.tsx'), ...walk('components', '.tsx')].filter((x) => !x.endsWith('og.tsx'))) {
    for (const [s] of fs.readFileSync(f, 'utf8').matchAll(/(fontSize|borderRadius): ('[\d.]+(rem|px)'|\d+)/g)) bad.push(`${f}: ${s}`);
  }
  assert.deepEqual(bad, []);
});
