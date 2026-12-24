/* A small design system linter. It reads markup as text, finds four kinds of problem and works out
   a fix for each. The system and its rules are made up. The checking is real: edit the code and see. */
export const TOKENS = { '--action': '#1f6feb', '--danger': '#b3261e', '--text': '#17191e', '--surface': '#ffffff' } as const;
export const SPACE = [4, 8, 12, 16, 24, 32] as const;
const STEPS: readonly number[] = SPACE;
const PARTS = ['Heading', 'TextField', 'Switch', 'Button'];
const INSTEAD: Record<string, string> = { button: 'Button', input: 'TextField', h1: 'Heading', h2: 'Heading' };

export const SAMPLE = `<Heading>Send money</Heading>
<TextField label="Amount" style="padding: 13px 18px" />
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
      add('colour', el.at + m.index, m[0], 'A fixed colour won’t change with the theme.', `var(${nearestToken(m[0])})`);

    for (const m of (tag.match(/style="[^"]*"/) ? tag : '').matchAll(/\b(\d+)px/g))
      if (!STEPS.includes(Number(m[1]))) add('spacing', el.at + m.index, m[0], `Spacing comes in set steps: ${SPACE.join(', ')}.`, `${nearestSpace(Number(m[1]))}px`);

    if (!PARTS.includes(el.tag)) {
      const part = /toggle|switch/i.test(el.attrs.class ?? '') ? 'Switch' : INSTEAD[el.tag] ?? 'Heading';
      const name = el.text || el.attrs.placeholder || '';
      add('component', el.at, code, 'This isn’t from the library, so it may miss keyboard support.', part === 'Button' || part === 'Heading' ? `<${part}>${name}</${part}>` : `<${part} label="${name}" />`);
    } else if (['TextField', 'Switch'].includes(el.tag) && !el.attrs.label?.trim()) {
      add('label', el.at, tag, 'A placeholder disappears as soon as someone types.', withLabel(el, tag));
    }
  }
  return found.sort((a, b) => a.at - b.at);
}

/** Works from the end of the file to the start, so one change never moves the position of the next. */
export function applyFixes(source: string, findings: Finding[]) {
  return [...findings].sort((a, b) => b.fix.at - a.fix.at).reduce((s, { fix }) => s.slice(0, fix.at) + fix.put + s.slice(fix.end), source);
}
