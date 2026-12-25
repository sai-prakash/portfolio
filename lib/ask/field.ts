// Where every sentence goes. Each block is one sentence, and its width follows the sentence's length.
// These are plain functions of the box they have to fill, so the tests can check that nothing overlaps or falls out.
export type Box = { x: number; y: number; w: number; h: number };
export type Label = { text: string; x: number; y: number; w: number };
export type Laid = { at: Box[]; labels: Label[] };
export type Arrange = 'page' | 'time' | 'project' | 'triangle' | 'temple' | 'monster';
export type Line = { len: number; place: number; page: string };

const ROW = 13, PER = 0.74, GAP = 0.34;
/** Lines of text, justified like a printed page. Returns the height used. */
function flow(ids: number[], lines: Line[], x: number, y: number, w: number, s: number, at: Box[]) {
  const row = ROW * s, gap = row * GAP; let top = y, start = 0, used = 0;
  const put = (from: number, to: number, last: boolean) => {
    const n = to - from, wide = used - gap * (n - 1), k = last ? 1 : (w - gap * (n - 1)) / wide; let cx = x;
    for (let i = from; i < to; i++) { const bw = width(ids[i]) * k; at[ids[i]] = { x: cx, y: top, w: bw, h: row - gap }; cx += bw + gap; }
    top += row;
  };
  const width = (i: number) => Math.min(w, Math.max(4 * s, lines[i].len * PER * s));
  ids.forEach((id, i) => { const bw = width(id); if (i > start && used + gap + bw > w) { put(start, i, false); start = i; used = bw; } else used += (i > start ? gap : 0) + bw; });
  if (ids.length) put(start, ids.length, true);
  return top - y;
}
/** The largest scale at which `height(scale)` still fits. */
function fit(h: number, height: (s: number) => number, top = 1.35) { let lo = 0.05, hi = top; if (height(hi) <= h) return hi; for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2; if (height(m) <= h) lo = m; else hi = m; } return lo; }

const groupsOf = (lines: Line[], key: (l: Line) => string | number) => { const g = new Map<string | number, number[]>(); lines.forEach((l, i) => { const k = key(l); (g.get(k) ?? g.set(k, []).get(k)!).push(i); }); return g; };

export function arrange(kind: Arrange, lines: Line[], box: Box, names: readonly string[]): Laid {
  const at: Box[] = new Array(lines.length), labels: Label[] = [], all = lines.map((_, i) => i);
  if (kind === 'page') { const s = fit(box.h, (k) => flow(all, lines, 0, 0, box.w, k, [])); flow(all, lines, box.x, box.y, box.w, s, at); return { at, labels }; }
  if (kind === 'time') {
    const g = [...groupsOf(lines, (l) => l.place)].sort((a, b) => +a[0] - +b[0]), head = 24, space = 12;
    const s = fit(box.h - g.length * (head + space), (k) => g.reduce((n, [, ids]) => n + flow(ids, lines, 0, 0, box.w, k, []), 0)); let y = box.y;
    for (const [k, ids] of g) { labels.push({ text: names[+k], x: box.x, y: y + 15, w: box.w }); y += head; y += flow(ids, lines, box.x, y, box.w, s, at) + space; }
    return { at, labels };
  }
  if (kind === 'project') {
    const g = [...groupsOf(lines, (l) => l.page)].sort((a, b) => b[1].length - a[1].length), cols = box.w > 640 ? 4 : box.w > 420 ? 3 : 2, gap = 18, w = (box.w - gap * (cols - 1)) / cols, head = 22, space = 14;
    const place = (s: number, draw: boolean) => { const ends = new Array(cols).fill(0); for (const [k, ids] of g) { const c = ends.indexOf(Math.min(...ends)), x = box.x + c * (w + gap), y = ends[c]; if (draw) labels.push({ text: String(k), x, y: box.y + y + 14, w }); ends[c] += head + flow(ids, lines, x, box.y + y + head, w, s, draw ? at : []) + space; } return Math.max(...ends) - space; };
    place(fit(box.h, (k) => place(k, false)), true); return { at, labels };
  }
  const side = Math.min(box.w, box.h), ox = box.x + (box.w - side) / 2, oy = box.y + (box.h - side) / 2, N = 240, inside = SHAPES[kind], total = lines.reduce((n, l) => n + l.len, 0);
  let rows = 14, runs: { y: number; a: number; b: number }[] = [];
  for (; rows < 90; rows++) {
    runs = []; for (let r = 0; r < rows; r++) { let from = -1; for (let c = 0; c <= N; c++) { const on = c < N && inside((c + 0.5) / N, (r + 0.5) / rows); if (on && from < 0) from = c; if (!on && from >= 0) { if (c - from > 3) runs.push({ y: r / rows, a: from / N, b: c / N }); from = -1; } } }
    if (runs.reduce((n, r) => n + r.b - r.a, 0) * side >= total * PER * (side / rows / ROW)) break;
  }
  const row = side / rows, gap = row * GAP, room = runs.reduce((n, r) => n + r.b - r.a, 0); let next = 0, passed = 0;
  runs.forEach((r, k) => {
    passed += r.b - r.a; const until = k === runs.length - 1 ? lines.length : Math.min(lines.length - (runs.length - 1 - k), Math.max(next + 1, Math.round(passed / room * lines.length))), n = until - next, wide = (r.b - r.a) * side, g = n > 1 ? Math.min(gap, wide * 0.3 / (n - 1)) : 0, sum = all.slice(next, until).reduce((m, i) => m + lines[i].len + 12, 0); let x = ox + r.a * side;
    for (; next < until; next++) { const w = (wide - g * (n - 1)) * (lines[next].len + 12) / sum; at[next] = { x, y: oy + r.y * side, w, h: row - gap }; x += w + g; }
  });
  return { at, labels };
}

/** Pictures the sentences can draw, as a yes or no for each point of a square. */
const SHAPES: Record<'triangle' | 'temple' | 'monster', (u: number, v: number) => boolean> = {
  triangle: (u, v) => v > 0.05 && v < 0.95 && Math.abs(u - 0.5) < (v - 0.05) * 0.555,
  temple: (u, v) => {
    const x = Math.abs(u - 0.5); if (v < 0.16) return (x < 0.008) || (u > 0.5 && u < 0.5 + 0.2 * (1 - Math.abs(v - 0.07) / 0.07) && v < 0.14);
    if (v < 0.66) return x < 0.05 + 0.27 * Math.pow((v - 0.16) / 0.5, 0.62); if (v < 0.7) return x < 0.4; if (v > 0.94) return x < 0.47;
    return x < 0.36 && !(x < 0.085 && (v > 0.8 || Math.hypot(x, v - 0.8) < 0.085));
  },
  monster: (u, v) => {
    const x = Math.abs(u - 0.5), body = v < 0.44 ? Math.hypot(x, v - 0.44) < 0.36 : v < 0.88 ? x < 0.36 : v < 0.96 && x < 0.36 && Math.floor((u - 0.14) / 0.103) % 2 === 0, eye = Math.hypot(x - 0.135, v - 0.4);
    return body && !(eye < 0.092 && eye > 0.04) && !(Math.hypot(u - 0.5, v - 0.56) < 0.13 && v > 0.58);
  },
};
export const PICTURES = [
  { kind: 'triangle', say: 'The first thing a computer drew for me', href: '/about#triangle', link: 'Draw it yourself' },
  { kind: 'temple', say: 'A temple on my road to school', href: '/about#school-road', link: 'Walk that road' },
  { kind: 'monster', say: 'The monster from my child’s game', href: '/playground#tv', link: 'Feed him' },
] as const;
