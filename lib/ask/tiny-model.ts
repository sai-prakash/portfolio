// A very small language model. It learns which word follows which from this site's own pages.
// A real model learns from far more text and looks much further back, but it answers the same question: what comes next?
export type Next = { word: string; share: number };

export function train(texts: string[]) {
  const pairs = new Map<string, Map<string, number>>(), singles = new Map<string, Map<string, number>>();
  let count = 0;
  const add = (table: Map<string, Map<string, number>>, key: string, word: string) => {
    const row = table.get(key) ?? table.set(key, new Map()).get(key)!;
    row.set(word, (row.get(word) ?? 0) + 1);
  };
  for (const text of texts) {
    const w = split(text); count += w.length;
    for (let i = 1; i < w.length; i++) { add(singles, w[i - 1].toLowerCase(), w[i]); if (i > 1) add(pairs, `${w[i - 2]} ${w[i - 1]}`.toLowerCase(), w[i]); }
  }
  /** The likely next words, with how often each one followed. */
  function next(sentence: string, top = 4): Next[] {
    const w = split(sentence).map((x) => x.toLowerCase());
    const row = pairs.get(w.slice(-2).join(' ')) ?? singles.get(w.at(-1) ?? '');
    if (!row) return [];
    const total = [...row.values()].reduce((a, b) => a + b, 0);
    return [...row.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, top).map(([word, n]) => ({ word, share: n / total }));
  }
  return { next, words: count };
}
export const split = (text: string) => text.replace(/[“”()]/g, '').match(/[\w$%+’'-]+(?:[.,]\d+)*|[.,?!]/g) ?? [];
export const join = (words: string[]) => words.join(' ').replace(/ ([.,?!])/g, '$1');
