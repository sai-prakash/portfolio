/* A small design system check. It reads markup as text, finds four kinds of problem and works out
   a fix for each. The system and its rules are made up. The checking is real: edit the code and see. */
export const TOKENS = { '--action': '#1f6feb', '--danger': '#b3261e', '--text': '#17191e', '--surface': '#ffffff' } as const;
export const SPACE = [4, 8, 12, 16, 24, 32] as const;
const STEPS: readonly number[] = SPACE;
const PARTS = ['Heading', 'TextField', 'Switch', 'Button'];
const WHY = {
  colour: 'A fixed colour won’t change with the theme.',
  spacing: `Spacing comes in set steps: ${SPACE.join(', ')}.`,
  component: 'This isn’t from the library, so it may miss keyboard support.',
  label: 'A placeholder disappears as soon as someone types.',
};
const INSTEAD: Record<string, string> = { button: 'Button', input: 'TextField', h1: 'Heading', h2: 'Heading' };

export const SAMPLE = `<Heading>Send money</Heading>
<TextField label="Amount" style="padding: 13px" />
<TextField placeholder="Note" />
<div class="my-toggle">Save this payee</div>
<Button style="background: #1a6be0">Send</Button>`;

export type Element = { tag: string; attrs: Record<string, string>; text: string; at: number; end: number };
export type Finding = { rule: string; at: number; end: number; line: number; found: string; why: string; fix: { at: number; end: number; put: string } };

/** Reads one element per tag. Enough for flat markup like the sample; it is not an HTML parser. */
export function read(source: string): Element[] {
  return [...source.matchAll(/<([A-Za-z][\w-]*)((?:\s+[\w-]+(?:="[^"]*")?)*)\s*(?:\/>|>([^<]*)<\/\1>)/g)].map((m) => ({
    tag: m[1],
    attrs: Object.fromEntries([...m[2].matchAll(/([\w-]+)(?:="([^"]*)")?/g)].map((a) => [a[1], a[2] ?? ''])),
    text: m[3] ?? '',
    at: m.index,
    end: m.index + m[0].length,
  }));
}

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const apart = (a: string, b: string) => Math.hypot(...rgb(a).map((v, i) => v - rgb(b)[i]));

export function nearestToken(hex: string) {
  const full = hex.length === 4 ? `#${[...hex.slice(1)].map((c) => c + c).join('')}` : hex;
  return Object.entries(TOKENS).sort((a, b) => apart(full, a[1]) - apart(full, b[1]))[0][0];
}
export function nearestSpace(px: number) {
  return [...SPACE].sort((a, b) => Math.abs(a - px) - Math.abs(b - px))[0];
}

/** Moves the placeholder into a label. With no words to use, it says so instead of inventing some. */
const withLabel = (el: Element, tag: string) => tag.replace(/\s+(?:label|placeholder)="[^"]*"/g, '').replace(`<${el.tag}`, `<${el.tag} label="${el.attrs.placeholder?.trim() || 'Name this field'}"`);

/** Text that looks like code but couldn't be read. No findings there doesn't mean no problems. */
export function unread(source: string) {
  return read(source).reduceRight((rest, el) => rest.slice(0, el.at) + rest.slice(el.end), source).trim();
}

export function lint(source: string): Finding[] {
  const found: Finding[] = [];
  const add = (rule: string, at: number, text: string, why: string, put: string) =>
    found.push({ rule, at, end: at + text.length, line: source.slice(0, at).split('\n').length, found: text, why, fix: { at, end: at + text.length, put } });

  for (const el of read(source)) {
    const code = source.slice(el.at, el.end);
    const tag = code.slice(0, code.indexOf('>') + 1);

    for (const m of tag.matchAll(/#(?:[0-9a-f]{6}|[0-9a-f]{3})\b/gi))
      add('colour', el.at + m.index, m[0], WHY.colour, `var(${nearestToken(m[0])})`);

    for (const m of (tag.match(/style="[^"]*"/) ? tag : '').matchAll(/\b(\d+)px/g))
      if (!STEPS.includes(Number(m[1]))) add('spacing', el.at + m.index, m[0], WHY.spacing, `${nearestSpace(Number(m[1]))}px`);

    if (!PARTS.includes(el.tag)) {
      const part = /toggle|switch/i.test(el.attrs.class ?? '') ? 'Switch' : INSTEAD[el.tag] ?? 'Heading';
      const name = el.text || el.attrs.placeholder || '';
      add('component', el.at, code, WHY.component, part === 'Button' || part === 'Heading' ? `<${part}>${name}</${part}>` : `<${part} label="${name}" />`);
    } else if (['TextField', 'Switch'].includes(el.tag) && !el.attrs.label?.trim()) {
      add('label', el.at, tag, WHY.label, withLabel(el, tag));
    }
  }
  return found.sort((a, b) => a.at - b.at);
}

/** Works from the end of the file to the start, so one change never moves the position of the next. */
export function applyFixes(source: string, findings: Finding[]) {
  return [...findings].sort((a, b) => b.fix.at - a.fix.at).reduce((s, { fix }) => s.slice(0, fix.at) + fix.put + s.slice(fix.end), source);
}

const isToggle = (el: Element) => /toggle|switch/i.test(el.attrs.class ?? '');
const many = (text: string, find: RegExp) => [...text.matchAll(find)].length;

/** How many things the check looked at. Without this, "nothing found" could mean nothing was read. */
export function asked(source: string) {
  return read(source).reduce((n, el) => {
    const code = source.slice(el.at, el.end), tag = code.slice(0, code.indexOf('>') + 1);
    const field = /^(TextField|Switch|input)$/.test(el.tag) || isToggle(el);
    return n + 1 + Number(field) + many(tag, /#(?:[0-9a-f]{6}|[0-9a-f]{3})\b|var\(--/gi) + (tag.includes('style="') ? many(tag, /\b\d+px/g) : 0);
  }, 0);
}

/** Writes the same screen as Android code, one part on each line. */
export function toCompose(source: string) {
  const say = (t: string) => `"${t.replace(/[\\"]/g, '\\$&')}"`;
  return read(source).map((el) => {
    const code = source.slice(el.at, el.end), tag = code.slice(0, code.indexOf('>') + 1);
    const colours = [...tag.matchAll(/#([0-9a-f]{6}|[0-9a-f]{3})\b|var\(--([\w-]+)\)/gi)].map((m) => `color = ${m[2] ? `Theme.${m[2]}` : `Color(0xFF${(m[1].length === 3 ? [...m[1]].map((c) => c + c).join('') : m[1]).toUpperCase()})`}`);
    const steps = tag.includes('style="') ? [...tag.matchAll(/\b(\d+)px/g)].map((m) => `${m[1]}.dp`) : [];
    const look = [...colours, ...(steps.length ? [`padding = PaddingValues(${steps.join(', ')})`] : [])];
    const words = [...(el.attrs.label?.trim() ? [`label = ${say(el.attrs.label)}`] : []), ...(el.attrs.placeholder ? [`placeholder = ${say(el.attrs.placeholder)}`] : [])];
    const inside = ` { Text(${say(el.text || el.attrs.placeholder || '')}) }`;
    if (el.tag === 'Heading') return `Heading(${[say(el.text), ...look].join(', ')})`;
    if (el.tag === 'TextField' || el.tag === 'Switch') return `${el.tag}(${[...words, ...look].join(', ')})`;
    if (el.tag === 'Button') return `Button(${look.join(', ')})${inside}`;
    if (isToggle(el)) return `Box(${['Modifier.toggleable()', ...look].join(', ')})${inside}`;
    if (el.tag === 'button') return `Box(${['Modifier.clickable()', ...look].join(', ')})${inside}`;
    return `${el.tag === 'input' ? 'BasicTextField' : 'BasicText'}(${look.join(', ')})${inside}`;
  }).join('\n');
}

/** The same four rules, reading Android code. Only the reader is different. */
export function lintCompose(source: string): Finding[] {
  const found: Finding[] = [];
  let start = 0;
  source.split('\n').forEach((text, n) => {
    const at = start; start += text.length + 1;
    const name = text.match(/^\w+/)?.[0];
    if (!name) return;
    const add = (rule: keyof typeof WHY, from: number, was: string, put: string) =>
      found.push({ rule, at: at + from, end: at + from + was.length, line: n + 1, found: was, why: WHY[rule], fix: { at: at + from, end: at + from + was.length, put } });
    // Words on the screen can look like code, so they are blanked out first.
    const code = text.replace(/"(?:\\.|[^"\\])*"/g, (w) => `"${' '.repeat(w.length - 2)}"`);
    for (const m of code.matchAll(/Color\(0xFF([0-9A-F]{6})\)/g)) add('colour', m.index, m[0], `Theme.${nearestToken(`#${m[1]}`).slice(2)}`);
    for (const m of code.matchAll(/\b(\d+)\.dp/g)) if (!STEPS.includes(Number(m[1]))) add('spacing', m.index, m[0], `${nearestSpace(Number(m[1]))}.dp`);
    const words = text.match(/Text\(("(?:\\.|[^"\\])*")\)/)?.[1] ?? '""';
    if (!PARTS.includes(name)) add('component', 0, text, /toggleable/.test(code) ? `Switch(label = ${words})` : /clickable/.test(code) ? `Button() { Text(${words}) }` : name === 'BasicTextField' ? `TextField(label = ${words})` : `Heading(${words})`);
    else if (/^(TextField|Switch)$/.test(name) && !/label = "/.test(code)) add('label', 0, text, text.includes('placeholder = ') ? text.replace('placeholder = ', 'label = ') : text.replace('(', '(label = "Name this field"'));
  });
  return found.sort((a, b) => a.at - b.at);
}

export function askedCompose(source: string) {
  return source.split('\n').filter(Boolean).reduce((n, text) => {
    const code = text.replace(/"(?:\\.|[^"\\])*"/g, '""');
    return n + 1 + Number(/^(TextField|Switch|BasicTextField)\b|toggleable/.test(code)) + many(code, /Color\(0x|Theme\.\w/g) + many(code, /\b\d+\.dp/g);
  }, 0);
}

/** What a designer copies for a developer, and what an agent gets. One finding, with everything needed to fix it. */
export function instruction(f: Finding) {
  return `Line ${f.line} breaks the design system.\nFound: ${f.found}\nUse: ${f.fix.put}\nWhy: ${f.why}\nKeep the words on the screen the same. Then run the check again.`;
}
