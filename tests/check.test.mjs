import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { EXAMPLE, LONGEST, RULES, check, fixAll, fromLink, toLink, written } from '../lib/check.ts';

const rules = (code) => check(code).problems.map((p) => p.rule);

test('each rule finds its own problem and passes the good version', () => {
  const pairs = {
    colour: ['<p style="color: #123456">Hi</p>', '<p style="color: var(--text)">Hi</p>'],
    spacing: ['<div style="padding: 13px">Hi</div>', '<div style="padding: 12px 1px">Hi</div>'],
    contrast: ['p { color: #999; background: #fff; }', 'p { color: #333; background: #fff; }'],
    control: ['<div onClick={() => go()}>Go</div>', '<button onClick={() => go()}>Go</button>'],
    label: ['<input placeholder="Email">', '<label for="e">Email</label><input id="e">'],
    name: ['<button><TrashIcon /></button>', '<button aria-label="Delete"><TrashIcon /></button>'],
    alt: ['<img src="a.png">', '<img src="a.png" alt="">'],
    size: ['<button style="height: 20px">Go</button>', '<button style="height: 44px">Go</button>'],
    heading: ['<h1>A</h1><h3>B</h3>', '<h1>A</h1><h2>B</h2>'],
    focus: ['a:focus { outline: none; }', 'a:focus { outline: none; } a:focus-visible { box-shadow: 0 0 0 3px blue; }'],
  };
  assert.deepEqual(Object.keys(pairs).sort(), Object.keys(RULES).sort());
  for (const [rule, [bad, good]] of Object.entries(pairs)) {
    assert.ok(rules(bad).includes(rule), `${rule} misses ${bad}`);
    const r = check(good);
    assert.ok(!r.problems.some((p) => p.rule === rule), `${rule} is wrong about ${good}`);
    assert.ok(r.byRule.some((x) => x.rule === rule && x.asked > 0), `${rule} didn't count ${good}`);
  }
});

test('it reads React without tripping on expressions, types or comments', () => {
  const code = `const box = useRef<HTMLDivElement>(null);
const [n, setN] = useState<string>('');
{/* <img src="old.png"> */}
return <Card onPress={() => a > b}>
  <button onClick={() => setN(n > 3 ? '}' : "{")}>Save</button>
  <div style={{ padding: 13, color: '#fff', background: '#1f6feb' }}>{n}</div>
  <Field label="Name"><input value={n} onChange={(e) => setN(e.target.value)} /></Field>
  <button>{label}</button>
  <input {...register('email')} />
  <p className="p-[13px] text-[#ff0000] mt-4">x</p>
  <div onClick={(e) => e.stopPropagation()}>x</div>
</Card>`;
  assert.deepEqual(rules(code), ['spacing', 'colour', 'colour', 'spacing', 'colour']);
});

test('icons are drawings, ids are not colours, and tokens may hold values', () => {
  assert.deepEqual(rules('<svg fill="#fff"><path d="M0" fill="#123"/></svg><a href="#abc">Top</a>'), []);
  assert.deepEqual(rules(':root { --blue: #1f6feb; --gap: 13px; } a { color: var(--blue); }'), []);
});

test('a finding points at the exact text, on the right line', () => {
  for (const p of check(EXAMPLE).problems) {
    assert.equal(EXAMPLE.slice(p.at, p.end), p.found);
    assert.ok(EXAMPLE.split('\n')[p.line - 1].includes(p.found.split('\n')[0]));
  }
});

test('fixing removes what a rule can fix, adds nothing new, and leaves the rest alone', () => {
  const before = check(EXAMPLE), code = fixAll(EXAMPLE, before.problems), after = check(code);
  assert.ok(after.problems.length && after.problems.every((p) => !p.edits));
  assert.equal(after.problems.length, before.problems.filter((p) => !p.edits).length);
  assert.match(code, /padding: 20px/); assert.match(code, /<button type="button" onclick="send\(\)"[^>]*>Send<\/button>/); assert.match(code, /aria-label="Amount"/);
  const mine = ':root { --brand: #1a6be0; }\na { color: #1A6BE0; }';
  assert.match(fixAll(mine, check(mine).problems), /a \{ color: var\(--brand\); \}/);
  const role = '<div role="button" tabIndex={0} onClick={go}>Go</div>';
  assert.equal(fixAll(role, check(role).problems), '<button type="button" onClick={go}>Go</button>');
});

test('the shared link holds counts only, and a made-up one is refused', () => {
  const r = check(EXAMPLE), link = toLink(r), back = fromLink(link);
  assert.match(link, /^[a-z0-9.-]+$/);
  assert.equal(back.total, r.total); assert.equal(back.pass, r.total - r.problems.length);
  for (const bad of ['', '9', '5-4', '3-5.colour-1', '1-2.nope-1', '0-0', '<b>', '1-3.colour-1.colour-1', '4-5.constructor-1']) assert.equal(fromLink(bad), null, bad);
});

test('the written report names every line, and odd input never breaks it', () => {
  const r = check(EXAMPLE);
  for (const p of r.problems) assert.ok(written(r).includes(`Line ${p.line}.`));
  for (const odd of ['', '<', '<div', '<div style="', '<a b={', '</p></p>', 'hello', '{{{', '<div '.repeat(3000)]) assert.ok(check(odd).total >= 0);
  const long = check('<img src="a.png">\n'.repeat(9000)); assert.ok(long.total > 1000 && long.total <= LONGEST / 17);
});

test('it reads this site’s own components without false alarms', () => {
  const seen = [];
  let total = 0;
  for (const f of readdirSync('components', { recursive: true }).filter((f) => f.endsWith('.tsx'))) {
    const r = check(readFileSync(`components/${f}`, 'utf8')); total += r.total;
    for (const p of r.problems.filter((x) => ['label', 'name', 'alt', 'control'].includes(x.rule))) seen.push(`${f} ${p.rule}`);
  }
  assert.ok(total > 200, `only ${total}`);
  // ChecksCompare prints bad code on purpose. The field has buttons for the same actions beside it.
  assert.deepEqual([...new Set(seen)].filter((x) => !/^(demos\/ChecksCompare|ask\/Field)/.test(x)), []);
});
