/* A design check for pasted code: HTML, React or CSS. It reads the code as text and never runs it.
   It grew out of lib/lint.ts, the small example in the case study, and it uses the same way of fixing:
   every problem has an exact position, and fixes start at the end of the file. */
import { contrast } from './contrast.ts';

export type Edit = { at: number; end: number; put: string };
export type Rule = 'colour' | 'spacing' | 'contrast' | 'control' | 'label' | 'name' | 'alt' | 'size' | 'heading' | 'focus';
export type Problem = { rule: Rule; at: number; end: number; line: number; found: string; why: string; use: string; edits?: Edit[] };
export type Report = { total: number; problems: Problem[]; byRule: { rule: Rule; asked: number; failed: number }[] };

/** What each rule looks for. The page shows this list, so it can't promise a rule that doesn't exist. */
export const RULES: Record<Rule, { title: string; looks: string }> = {
  colour: { title: 'Fixed colour', looks: 'Colours typed in as values instead of tokens' },
  spacing: { title: 'Spacing off the 4px scale', looks: 'Padding, margin and gap in pixels that aren’t a multiple of 4' },
  contrast: { title: 'Text is hard to read', looks: 'Text and background colours set together, under 4.5 to 1' },
  control: { title: 'Hand-made control', looks: 'Clickable elements a keyboard can’t reach' },
  label: { title: 'Field has no label', looks: 'Inputs, selects and text areas without a label' },
  name: { title: 'Control has no name', looks: 'Buttons and links with an icon and no words' },
  alt: { title: 'Image has no description', looks: 'Images without alt text' },
  size: { title: 'Target is too small', looks: 'Buttons, links and fields set smaller than 24px' },
  heading: { title: 'Heading level skipped', looks: 'Jumps such as h2 to h4' },
  focus: { title: 'Focus ring removed', looks: 'Outlines switched off with nothing in their place' },
};
const ORDER = Object.keys(RULES) as Rule[];
export const LONGEST = 60000;

const HTML = new Set('a abbr address article aside audio b blockquote body br button canvas caption cite code col colgroup dd del details dfn dialog div dl dt em embed fieldset figcaption figure footer form h1 h2 h3 h4 h5 h6 head header hr html i iframe img input ins kbd label legend li link main map mark menu meta meter nav noscript object ol optgroup option output p picture pre progress q s samp script section select small source span strong style sub summary sup svg table tbody td template textarea tfoot th thead time title tr u ul var video wbr'.split(' '));
const VOID = new Set('area base br col embed hr img input link meta source track wbr'.split(' '));

type Attr = { name: string; value: string; code: boolean; at: number; end: number; from: number };
type Tag = { name: string; at: number; end: number; attrs: Attr[]; spread: boolean; parent: Tag | null; close?: { at: number; end: number }; self: boolean };

/** Skips a { } expression, with the strings inside it. Returns the position after the last bracket. */
function pastBraces(s: string, i: number) {
  for (let depth = 0; i < s.length; i++) {
    const c = s[i];
    if (c === '"' || c === "'" || c === '`') { const q = c; for (i++; i < s.length && s[i] !== q; i++) if (s[i] === '\\') i++; }
    else if (c === '{') depth++;
    else if (c === '}' && --depth === 0) return i + 1;
  }
  return s.length;
}

function readTag(s: string, at: number, name: string): Tag {
  const tag: Tag = { name, at, end: s.length, attrs: [], spread: false, parent: null, self: false };
  let i = at + 1 + name.length;
  while (i < s.length) {
    const c = s[i];
    if (c === '>') { tag.end = i + 1; break; }
    if (c === '/' && s[i + 1] === '>') { tag.end = i + 2; tag.self = true; break; }
    if (c === '{') { tag.spread = true; i = pastBraces(s, i); continue; }
    const m = /^[^\s=>/{}"']+/.exec(s.slice(i, i + 200));
    if (!m) { i++; continue; }
    const start = i; i += m[0].length;
    const eq = /^\s*=\s*/.exec(s.slice(i, i + 40));
    if (!eq) { tag.attrs.push({ name: m[0], value: '', code: false, at: start, end: i, from: i }); continue; }
    i += eq[0].length;
    const q = s[i];
    let from = i, value: string, code = false;
    if (q === '"' || q === "'") { const e = s.indexOf(q, i + 1); from = i + 1; value = s.slice(from, e < 0 ? s.length : e); i = e < 0 ? s.length : e + 1; }
    else if (q === '{') { const e = pastBraces(s, i); from = i + 1; value = s.slice(from, e - 1); code = true; i = e; }
    else { const e = i + (/^[^\s>]*/.exec(s.slice(i))![0].length); value = s.slice(i, e); i = e; }
    tag.attrs.push({ name: m[0], value, code, at: start, end: i, from });
  }
  return tag;
}

/** Blanks out comments, keeping every position the same. */
const withoutComments = (s: string) => s.replace(/<!--[\s\S]*?-->|\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '));

/** Every tag with its attributes, its parent and where it closes. Text that only looks like a tag is left alone. */
function readTags(s: string) {
  const tags: Tag[] = [], open: Tag[] = [];
  for (let i = s.indexOf('<'); i >= 0; i = s.indexOf('<', i)) {
    const close = /^<\/([A-Za-z][\w.-]*)?\s*>/.exec(s.slice(i, i + 120));
    if (close) {
      const k = open.map((t) => t.name).lastIndexOf(close[1]);
      if (k >= 0) { open[k].close = { at: i, end: i + close[0].length }; open.length = k; }
      i += close[0].length; continue;
    }
    const m = /^<([A-Za-z][\w.-]*)/.exec(s.slice(i, i + 80));
    // useRef<HTMLDivElement> and useState<string> are types, not tags.
    const known = m && (HTML.has(m[1]) || m[1].includes('-') || (/^[A-Z]/.test(m[1]) && !/\w/.test(s[i - 1] ?? '')));
    if (!m || !known) { i++; continue; }
    const tag = readTag(s, i, m[1]);
    tag.parent = open.at(-1) ?? null; tags.push(tag); i = tag.end;
    if (tag.name === 'style' || tag.name === 'script') {
      const e = s.indexOf(`</${tag.name}`, i), end = e < 0 ? s.length : e;
      tag.close = { at: end, end: Math.min(s.length, end + tag.name.length + 3) }; i = tag.close.end;
    } else if (!tag.self && !VOID.has(tag.name)) open.push(tag);
  }
  return tags;
}

type Decl = { prop: string; value: string; from: number };
/** CSS declarations in a piece of text that starts at `base`. */
function declarations(text: string, base: number): Decl[] {
  return [...text.matchAll(/([-\w]+)(\s*:\s*)([^;{}]+)/g)].map((m) => ({ prop: m[1].toLowerCase(), value: m[3], from: base + m.index + m[1].length + m[2].length }));
}
/** The same, for a React style object. A bare number means pixels. */
function objectStyle(text: string, base: number): (Decl & { bare?: boolean })[] {
  return [...text.matchAll(/([A-Za-z]+)(\s*:\s*)(?:'([^']*)'|"([^"]*)"|(-?\d+(?:\.\d+)?)(?=\s*[,}\s]|$))/g)].map((m) => {
    const words = m[3] ?? m[4], at = base + m.index + m[1].length + m[2].length;
    return { prop: m[1].replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`), value: words ?? m[5], from: words === undefined ? at : at + 1, bare: words === undefined };
  });
}

const HEX = /#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})(?![\w-])/gi;
const COLOUR = /#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})(?![\w-])|\b(?:rgb|hsl)a?\([^()]*\)/gi;
const COLOUR_PROP = /color$|^background$|^background-image$|^border(-\w+)?$|^outline$|shadow$|^fill$|^stroke$/;
const SPACE_PROP = /^(padding|margin)(-|$)|(^|-)gap$/;
const TOKEN = /var\(--[\w-]+/g;
/** Only a colour with no transparency can be compared. */
const solid = (v: string) => { const h = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(v.trim())?.[1]; return h ? `#${h.length === 3 ? [...h].map((c) => c + c).join('') : h}`.toLowerCase() : null; };
export const nearestStep = (px: number) => Math.max(4, Math.round(px / 4) * 4);

export function check(input: string): Report {
  const source = input.slice(0, LONGEST), s = withoutComments(source);
  const asked = Object.fromEntries(ORDER.map((r) => [r, 0])) as Record<Rule, number>;
  const problems: Problem[] = [];
  const fail = (rule: Rule, at: number, end: number, why: string, use: string, edits?: Edit[]) =>
    problems.push({ rule, at, end, line: source.slice(0, at).split('\n').length, found: source.slice(at, end), why, use, edits });

  const tags = readTags(s);
  // The visitor's own tokens, if they pasted them, give an exact answer instead of a guess.
  const own = new Map([...s.matchAll(/(--[\w-]+)\s*:\s*(#[0-9a-f]{3}(?:[0-9a-f]{3})?)\s*[;}]/gi)].map((m) => [solid(m[2])!, m[1]]));

  function colours(value: string, from: number) {
    for (const m of value.matchAll(COLOUR)) {
      asked.colour++;
      const token = own.get(solid(m[0]) ?? ''), at = from + m.index, end = at + m[0].length;
      fail('colour', at, end, 'A fixed colour won’t change with the theme, and nobody can tell what it is for.',
        token ? `var(${token})` : 'A colour token from your system. Paste your tokens with the code and I can name it.', token ? [{ at, end, put: `var(${token})` }] : undefined);
    }
    asked.colour += [...value.matchAll(TOKEN)].length;
  }
  function gaps(value: string, from: number, bare = false) {
    for (const m of value.matchAll(bare ? /^-?(\d+(?:\.\d+)?)$/g : /(?<![\w.])-?(\d+(?:\.\d+)?)px\b/g)) {
      const px = Number(m[1]);
      if (px <= 2) continue; // Hairlines are drawn, not spaced.
      asked.spacing++;
      if (px % 4 === 0) continue;
      const put = `${m[0].startsWith('-') ? '-' : ''}${nearestStep(px)}${bare ? '' : 'px'}`, at = from + m.index, end = at + m[0].length;
      fail('spacing', at, end, 'Gaps that are nearly the same make a screen look untidy. Most systems step in fours.', put, [{ at, end, put }]);
    }
  }
  function pair(decls: Decl[]) {
    const text = decls.filter((d) => d.prop === 'color').at(-1), back = decls.filter((d) => /^background(-color)?$/.test(d.prop)).at(-1);
    const a = text && solid(text.value), b = back && solid(back.value);
    if (!text || !a || !b) return;
    asked.contrast++;
    const ratio = contrast(a, b);
    if (ratio < 4.5) fail('contrast', text.from, text.from + text.value.trimEnd().length, `The contrast is ${(Math.floor(ratio * 10) / 10).toFixed(1)} to 1. Body text needs 4.5 to 1. Large text needs 3 to 1.`, `A ${contrast('#000000', b) > contrast('#ffffff', b) ? 'darker' : 'lighter'} text colour, or a different background`);
  }
  function styles(decls: (Decl & { bare?: boolean })[]) {
    for (const d of decls) {
      if (d.prop.startsWith('--')) continue; // Defining a token is the right place for a value.
      if (COLOUR_PROP.test(d.prop)) colours(d.value, d.from);
      if (SPACE_PROP.test(d.prop)) gaps(d.value, d.from, d.bare);
    }
    pair(decls);
  }
  function sheet(css: string, base: number) {
    const ringBack = /:focus(-visible|-within)?[^{}]*\{[^}]*(outline(?!\s*:\s*(none|0))|box-shadow|border)/.test(css);
    for (const m of css.matchAll(/([^{}]*)\{([^{}]*)\}/g)) {
      const decls = declarations(m[2], base + m.index + m[1].length + 1);
      styles(decls);
      for (const d of decls.filter((x) => x.prop === 'outline')) {
        asked.focus++;
        if (/^(none|0)\b/.test(d.value) && !ringBack) fail('focus', d.from - d.prop.length, d.from + d.value.trimEnd().length, 'People who use a keyboard can’t see where they are.', 'Keep the outline, or add a clear :focus-visible style');
      }
    }
  }

  const markup = tags.some((t) => t.name !== 'style' && t.name !== 'script');
  if (!tags.length) sheet(s, 0);
  for (const t of tags) if (t.name === 'style' && t.close) sheet(s.slice(t.end, t.close.at), t.end);

  const inside = (t: Tag, name: RegExp) => { for (let p = t.parent; p; p = p.parent) if (name.test(p.name)) return p; return null; };
  const get = (t: Tag, ...names: string[]) => t.attrs.find((a) => names.includes(a.name));
  const says = (t: Tag, ...names: string[]) => { const a = get(t, ...names); return Boolean(a && (a.code ? !/^\s*(''|""|undefined|null)\s*$/.test(a.value) : a.value.trim())); };
  const labelled = new Set(tags.flatMap((t) => t.attrs.filter((a) => a.name === 'for' || a.name === 'htmlFor').map((a) => a.value.trim().replace(/^['"]|['"]$/g, ''))));
  let level = 0;

  for (const t of markup ? tags : []) {
    if (['style', 'script', 'svg'].includes(t.name) || inside(t, /^svg$/)) continue; // Icons are drawings.
    const classes = get(t, 'class', 'className'), style = get(t, 'style');
    const click = get(t, 'onClick', 'onclick', '@click', '(click)', 'v-on:click', 'on:click');
    const tagEnd = t.end;

    if (style) styles(style.code ? objectStyle(style.value, style.from) : declarations(style.value, style.from));
    for (const a of t.attrs) if (/^(color|bg|background|backgroundColor|bgcolor|fill|stroke)$/.test(a.name)) colours(a.value, a.from);
    if (classes) {
      // Tailwind values written by hand, such as p-[13px] and bg-[#1a6be0].
      for (const m of classes.value.matchAll(/(?<![\w-])((?:[\w-]+:)*-?(?:[pm][xytrblse]?|gap(?:-[xy])?|space-[xy])-\[)([^\]\s]+)\]/g)) gaps(m[2], classes.from + m.index + m[1].length);
      for (const m of classes.value.matchAll(/-\[([^\]\s]+)\]/g)) if (/^(#|rgb|hsl)/i.test(m[1])) colours(m[1], classes.from + m.index + 2);
      if (/(?<![\w-])((focus|focus-visible):)?outline-(none|hidden)(?![\w-])/.test(classes.value)) {
        asked.focus++;
        const m = /(?<![\w-])((focus|focus-visible):)?outline-(none|hidden)(?![\w-])/.exec(classes.value)!;
        if (!/focus(-visible|-within)?:(ring|border|outline-(?!none|hidden)|shadow|bg)/.test(classes.value)) fail('focus', classes.from + m.index, classes.from + m.index + m[0].length, 'People who use a keyboard can’t see where they are.', 'Keep the outline, or add a style such as focus-visible:ring-2');
      }
    }

    const role = get(t, 'role')?.value.replace(/['"]/g, '');
    const native = /^(a|button|input|select|textarea|summary|label|option)$/.test(t.name);
    if (/^(button|a|input|select|textarea|summary)$/.test(t.name)) asked.control++;
    // A box that already holds real controls is often only listening to them, and a list option gets its keys from the list.
    const listens = t.name === 'dialog' || /^(option|menuitem\w*|tab|treeitem|gridcell|presentation|none)$/.test(role ?? '') ||
      Boolean(t.close && tags.some((x) => x.at > t.at && x.at < t.close!.at && /^(a|button|input|select|textarea|summary)$/.test(x.name)));
    if (click && !native && !listens && HTML.has(t.name) && !t.spread && !/^\s*\(?\s*\w+\s*\)?\s*=>\s*\w+\.stopPropagation\(\)\s*$/.test(click.value)) {
      asked.control++;
      if (!(role && get(t, 'tabIndex', 'tabindex') && get(t, 'onKeyDown', 'onKeyUp', 'onKeyPress', 'onkeydown', '@keydown', '(keydown)', 'on:keydown'))) {
        const holds = tags.some((x) => x !== t && x.at > t.at && t.close && x.at < t.close.at && !/^(span|b|i|em|strong|small|svg|path|img)$/.test(x.name) && !inside(x, /^svg$/));
        const drop = t.attrs.filter((a) => ['role', 'tabIndex', 'tabindex'].includes(a.name)).map((a) => { let at = a.at; while (/\s/.test(s[at - 1])) at--; return { at, end: a.end, put: '' }; });
        const swap = t.close && !holds && (!role || role === 'button');
        fail('control', t.at, tagEnd, `A <${t.name}> with a click handler doesn’t work with a keyboard, and a screen reader doesn’t announce it as a button.`, holds ? 'A real <button>. This one holds other blocks, so move the action onto one button inside it.' : '<button type="button">',
          swap ? [{ at: t.at, end: t.at + 1 + t.name.length, put: '<button type="button"' }, ...drop, { at: t.close!.at, end: t.close!.end, put: '</button>' }] : undefined);
      }
    }

    if (/^(input|select|textarea)$/.test(t.name) && !/^['"]?(hidden|submit|button|reset|image)/.test(get(t, 'type')?.value ?? '') && !t.spread) {
      asked.label++;
      const id = get(t, 'id')?.value.trim().replace(/^['"]|['"]$/g, ''), field = inside(t, /^[A-Z]/);
      if (!(says(t, 'aria-label', 'aria-labelledby', 'title') || (id && labelled.has(id)) || inside(t, /^(label|Label)$/) || (field && says(field, 'label')))) {
        const hint = get(t, 'placeholder'), at = t.at + 1 + t.name.length;
        fail('label', t.at, tagEnd, hint ? 'The placeholder disappears as soon as someone types, and it isn’t a label.' : 'A screen reader can’t say what this field is for.', 'A visible <label>. At the least, an aria-label.',
          hint && !hint.code && hint.value.trim() ? [{ at, end: at, put: ` aria-label="${hint.value.trim()}"` }] : undefined);
      }
    }

    if ((t.name === 'button' || (t.name === 'a' && get(t, 'href'))) && t.close && !t.spread) {
      asked.name++;
      const body = s.slice(t.end, t.close.at), kids = tags.filter((x) => x.at >= t.end && x.at < t.close!.at);
      let words = body;
      for (const k of [...kids].reverse()) words = words.slice(0, k.at - t.end) + ' ' + words.slice(k.end - t.end);
      words = words.replace(/<\/?[\w.-]*\s*>/g, ' ').trim();
      const parts = kids.filter((k) => /^[A-Z]/.test(k.name));
      // A component can bring its own words, so only a component that looks like an icon counts as silent.
      const speaks = kids.some((k) => says(k, 'alt', 'aria-label', 'title', 'label')) || parts.some((k) => !/icon|^(X|Trash|Plus|Close|Menu|Search|Check|Edit|Pencil|Chevron\w*|Arrow\w*)\d*$/i.test(k.name));
      if (!says(t, 'aria-label', 'aria-labelledby', 'title') && !words && !speaks && !get(t, 'dangerouslySetInnerHTML'))
        fail('name', t.at, tagEnd, 'A screen reader only says “button” or “link” here.', `aria-label="What it does", for example “Delete invoice”`);
    }

    if (t.name === 'img' && !t.spread) {
      asked.alt++;
      if (!get(t, 'alt')) fail('alt', t.at, tagEnd, 'Someone who can’t see the image gets a file name or nothing.', 'alt="What it shows", or alt="" if it is decoration');
    }

    if (/^(button|a|input|select)$/.test(t.name) && style) {
      const decls = style.code ? objectStyle(style.value, style.from) : declarations(style.value, style.from);
      for (const d of decls.filter((x) => /^(width|height)$/.test(x.prop))) {
        const px = Number(/^(\d+(?:\.\d+)?)(px)?\s*$/.exec(d.value)?.[1] ?? NaN);
        if (Number.isNaN(px)) continue;
        asked.size++;
        if (px < 24) fail('size', d.from, d.from + d.value.trimEnd().length, 'It is hard to hit with a thumb. WCAG 2.2 asks for at least 24px, or enough space around it. 44px is comfortable.', 'At least 24px, and 44px for main actions');
      }
    }

    const h = /^h([1-6])$/.exec(t.name);
    if (h) {
      const now = Number(h[1]);
      if (level) { asked.heading++; if (now > level + 1) fail('heading', t.at, tagEnd, `This jumps from h${level} to h${now}. People who move by heading will think they missed a part.`, `<h${level + 1}>, with the size set in the style`); }
      level = now;
    }
  }

  problems.sort((a, b) => a.at - b.at || ORDER.indexOf(a.rule) - ORDER.indexOf(b.rule));
  const byRule = ORDER.filter((r) => asked[r]).map((rule) => ({ rule, asked: asked[rule], failed: problems.filter((p) => p.rule === rule).length }));
  return { total: byRule.reduce((n, r) => n + r.asked, 0), problems, byRule };
}

/** Works from the end of the file to the start, so one change never moves the position of the next. */
export function fixAll(source: string, problems: Problem[]) {
  return problems.flatMap((p) => p.edits ?? []).sort((a, b) => b.at - a.at || b.end - a.end).reduce((s, e) => s.slice(0, e.at) + e.put + s.slice(e.end), source);
}

/** A result that fits in a link. It holds counts only, never the code. */
export function toLink(r: Report) {
  return [`${r.total - r.problems.length}-${r.total}`, ...r.byRule.filter((x) => x.failed).map((x) => `${x.rule}-${x.failed}`)].join('.');
}
export function fromLink(text: string): { pass: number; total: number; failed: { rule: Rule; count: number }[] } | null {
  const [score, ...rest] = text.split('.'), m = /^(\d{1,5})-(\d{1,5})$/.exec(score ?? '');
  if (!m || rest.length > ORDER.length) return null;
  const failed = rest.map((x) => { const p = /^([a-z]+)-(\d{1,5})$/.exec(x); return p && Object.hasOwn(RULES, p[1]) ? { rule: p[1] as Rule, count: Number(p[2]) } : null; });
  const pass = Number(m[1]), total = Number(m[2]);
  if (failed.some((x) => !x) || !total || new Set(failed.map((f) => f!.rule)).size !== failed.length || pass + failed.reduce((n, f) => n + f!.count, 0) !== total) return null;
  return { pass, total, failed: failed as { rule: Rule; count: number }[] };
}

/** What a person pastes into a pull request, or hands to a coding agent. */
export function written(r: Report) {
  const pass = r.total - r.problems.length;
  return [`Design check: ${pass} of ${r.total} pass.`, ...r.problems.map((p) => `\nLine ${p.line}. ${RULES[p.rule].title}\nFound: ${p.found.replace(/\s+/g, ' ').slice(0, 160)}\nUse: ${p.use}\nWhy: ${p.why}`), ...(r.problems.length ? ['\nKeep the words on the screen the same. Then run the check again.'] : [])].join('\n');
}

export const EXAMPLE = `<div class="card" style="padding: 18px">
  <h2>Send money</h2>
  <img src="/bank.png">
  <input placeholder="Amount" style="margin-top: 13px">
  <h4 style="color: #9aa3ad; background: #ffffff">Arrives today</h4>
  <div onclick="send()" style="background: #1a6be0">Send</div>
  <button><svg viewBox="0 0 16 16"></svg></button>
</div>`;
