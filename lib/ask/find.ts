// Search for the home page. It ranks every passage published on this site, in the visitor's browser.
// Nothing here writes text. An answer is always a sentence that is already on the site.
export type Passage = { id: string; kind: string; title: string; heading: string; url: string; text: string };

export const STOP = new Set('why a an the is are was were be been being to of in on for and or by at it its this that these those when what who whom how does do did can could may must if with from he his him sai you your we our us i me my they them their has have had will would should about as so than then there here not no any some more most such into out up over under also within across other etc e g eg ie using use used work working works strong ability able great good excellent proven experience experienced year years role team teams job candidate looking ideal plus bonus preferred required requirements responsibilities including well real really show tell something'.split(' '));
const stem = (w: string) => w.length < 4 ? w : w.replace(/ies$/, 'y').replace(/sses$/, 'ss').replace(/(ations?|ating|ated|ates?)$/, 'at').replace(/ments?$/, '').replace(/(ing|ed|ers?|es|s)$/, '').replace(/(.)\1$/, '$1').replace(/e$/, '');
export const words = (s: string) => s.toLowerCase().replace(/front[- ]end/g, 'frontend').replace(/[’']s\b/g, '').match(/[a-z][a-z+#]*|\d+/g) ?? [];
const tokens = (s: string) => words(s).filter((w) => !STOP.has(w)).map(stem);

const RELATED: Record<string, string> = {
  code: 'coded wrote frontend developer react typescript', engineer: 'coded built developer engineering', programming: 'coded wrote python typescript',
  fail: 'failed failure stalled wrong mistake', llm: 'model ai agent', genai: 'model ai agent', ai: 'model agent llm', agentic: 'agent agents mcp', model: 'llm ai',
  users: 'designers dealers reviewers projects', ui: 'interface interfaces screen', ux: 'interaction design research', prototype: 'prototype prototypes',
  mentoring: 'mentored', lead: 'led', leadership: 'led mentored strategy persuaded', evaluation: 'evaluator checks score', testing: 'tests test checks',
  stakeholders: 'management persuaded customer', dashboards: 'dashboards chart', performance: 'slow requests loaded', childhood: 'chapra school triangle', kid: 'chapra school', school: 'chapra class',
};
const related = new Map(Object.entries(RELATED).map(([k, v]) => [stem(k), [...new Set(v.split(' ').map(stem))]]));

export type Row = { i: number; score: number; cover: number; hits: number; parts: { value: number; by: string }[] };
export type Found = { words: string[]; rows: Row[]; order: Row[]; max: number };

export function makeFinder(passages: Passage[]) {
  const docs = passages.map((p) => {
    const body = tokens(p.text), head = [...new Set(tokens(`${p.heading} ${p.title}`))], count: Record<string, number> = {};
    for (const w of body) count[w] = (count[w] ?? 0) + 1;
    for (const w of head) count[w] = (count[w] ?? 0) + 1.5;
    return { count, size: body.length + head.length };
  });
  const seen: Record<string, number> = {};
  for (const d of docs) for (const w of Object.keys(d.count)) seen[w] = (seen[w] ?? 0) + 1;
  const average = docs.reduce((n, d) => n + d.size, 0) / docs.length;
  /** A word found in few passages says more than a word found in many. */
  const rare = (w: string) => seen[w] ? Math.log(1 + (docs.length - seen[w] + 0.5) / (seen[w] + 0.5)) : 0;

  function find(question: string): Found {
    const own = [...new Map(words(question).filter((w) => !STOP.has(w)).map((w) => [stem(w), w])).entries()].slice(0, 24);
    const slots = own.map(([s]) => [[s, 1] as const, ...(related.get(s) ?? []).filter((x) => x !== s).map((x) => [x, 0.55] as const)]);
    const top = slots.map((s) => Math.max(...s.map(([w, k]) => rare(w) * k)) || Math.log(1 + docs.length) * 0.8);
    const rows = docs.map((d, i) => {
      const parts = slots.map((slot) => {
        let value = 0, by = '';
        for (const [w, k] of slot) {
          const n = d.count[w]; if (!n) continue;
          const v = k * rare(w) * (n * 2.2) / (n + 1.2 * (0.25 + 0.75 * d.size / average));
          if (v > value) { value = v; by = w; }
        }
        return { value, by };
      });
      const cover = parts.reduce((n, p, j) => n + (p.value ? top[j] * (p.by === own[j][0] ? 1 : 0.7) : 0), 0) / (top.reduce((a, b) => a + b, 0) || 1);
      return { i, parts, cover, score: parts.reduce((n, p) => n + p.value, 0), hits: parts.filter((p) => p.value).length };
    });
    const order = rows.filter((r) => r.score > 0).sort((a, b) => b.score - a.score);
    return { words: own.map(([, w]) => w), rows, order, max: order[0]?.score ?? 0 };
  }

  /** The sentence in a passage that matches best, word for word. */
  function best(i: number, found: Found) {
    const by = new Set(found.rows[i].parts.map((p) => p.by).filter(Boolean));
    let line = '', top = -1;
    sentences(passages[i].text).forEach((s, k) => {
      const has = new Set(tokens(s)); let v = 0;
      by.forEach((w) => { if (has.has(w)) v += rare(w); });
      v = v / Math.sqrt(4 + words(s).length / 9) - k * 0.02;
      if (v > top) { top = v; line = s; }
    });
    return line;
  }
  return { find, best };
}

/** Where one sentence ends and the next begins. */
export const BREAK = /(?<=[a-zA-Z0-9%)”][.!?]”?) (?=[A-Z“0-9])/;
export const sentences = (text: string) => text.split(BREAK).map((s) => s.replace(/^[\s\-–]+|^\d+\.\s*/g, '').trim()).filter((s) => s.length > 12);

/** Which sentences contain the words someone is typing. The last word may be unfinished. */
export function makeLive(texts: string[]) {
  const docs = texts.map((t) => { const w = words(t); return { w, s: new Set(w.map(stem)) }; });
  return (typed: string) => {
    const all = words(typed), list = all.filter((w, i) => !STOP.has(w) && (w.length > 1 || i < all.length - 1)), heat = new Map<number, number>(); let full = 0;
    if (!list.length) return { heat, full, any: 0 };
    docs.forEach((d, i) => { const n = list.filter((w) => d.s.has(stem(w)) || d.w.some((x) => x.startsWith(w))).length; if (n) { heat.set(i, n / list.length); if (n === list.length) full++; } });
    const any = heat.size; if (full) heat.forEach((v, i) => { if (v < 1) heat.delete(i); });
    return { heat, full, any };
  };
}
