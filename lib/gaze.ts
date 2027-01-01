/* From a face to a place on the screen. Nine dots teach it, and the sums run on the visitor's device. */
export type Spot = { x: number; y: number };
export type Seen = { x: number; y: number; t: number };
type P3 = { x: number; y: number; z: number };

/** Where the eyes are turned, and where the head is. Null when the eyes are closed or there is no face. */
export function features(m: P3[] | undefined, shapes: Record<string, number>, aspect: number): number[] | null {
  if (!m || m.length < 478 || ((shapes.eyeBlinkLeft ?? 0) + (shapes.eyeBlinkRight ?? 0)) / 2 > 0.55) return null;
  const at = (i: number) => ({ x: m[i].x * aspect, y: m[i].y });
  const eye = (iris: number, a: number, b: number) => { const p = at(iris), l = at(a), r = at(b), w = Math.hypot(r.x - l.x, r.y - l.y) || 1, ux = (r.x - l.x) / w, uy = (r.y - l.y) / w, dx = p.x - (l.x + r.x) / 2, dy = p.y - (l.y + r.y) / 2; return [(dx * ux + dy * uy) / w, (dy * ux - dx * uy) / w]; };
  const r = eye(468, 33, 133), l = eye(473, 362, 263), nose = at(1), a = at(33), b = at(263), wide = Math.hypot(b.x - a.x, b.y - a.y) || 1, mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, chin = at(152), brow = at(10);
  const s = (k: string) => ((shapes[`${k}Left`] ?? 0) + (shapes[`${k}Right`] ?? 0)) / 2;
  const side = ((shapes.eyeLookInLeft ?? 0) + (shapes.eyeLookOutRight ?? 0) - (shapes.eyeLookOutLeft ?? 0) - (shapes.eyeLookInRight ?? 0)) / 2;
  return [(r[0] + l[0]) / 2, (r[1] + l[1]) / 2, side, s('eyeLookUp') - s('eyeLookDown'), (nose.x - mx) / wide, (nose.y - my) / wide, mx, my, wide, (chin.y - my) / ((chin.y - brow.y) || 1)];
}

export type Model = { mean: number[]; spread: number[]; wx: number[]; wy: number[] };
/** Solves (A + λI) w = b for both directions at once. */
function solve(A: number[][], bs: number[][]) {
  const n = A.length, M = A.map((r, i) => [...r, ...bs.map((b) => b[i])]);
  for (let c = 0; c < n; c++) { let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r; [M[c], M[p]] = [M[p], M[c]]; const d = M[c][c] || 1e-9; for (let k = c; k < M[c].length; k++) M[c][k] /= d; for (let r = 0; r < n; r++) if (r !== c) { const f = M[r][c]; if (f) for (let k = c; k < M[c].length; k++) M[r][k] -= f * M[c][k]; } }
  return bs.map((_, j) => M.map((r) => r[n + j]));
}
/** Learns from looks at known places. Strong enough smoothing that a small head movement doesn't throw it. */
export function learn(looks: { f: number[]; at: Spot }[], keep = 0.02): Model | null {
  if (looks.length < 20) return null; const n = looks[0].f.length, N = looks.length;
  const mean = Array.from({ length: n }, (_, i) => looks.reduce((s, l) => s + l.f[i], 0) / N), spread = mean.map((m, i) => Math.sqrt(looks.reduce((s, l) => s + (l.f[i] - m) ** 2, 0) / N) || 1);
  const rows = looks.map((l) => [1, ...l.f.map((v, i) => (v - mean[i]) / spread[i])]), A = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: n + 1 }, (_, j) => rows.reduce((s, r) => s + r[i] * r[j], 0) + (i === j && i ? keep * N : 0)));
  const [wx, wy] = solve(A, [Array.from({ length: n + 1 }, (_, i) => rows.reduce((s, r, k) => s + r[i] * looks[k].at.x, 0)), Array.from({ length: n + 1 }, (_, i) => rows.reduce((s, r, k) => s + r[i] * looks[k].at.y, 0))]);
  return { mean, spread, wx, wy };
}
export function look(m: Model, f: number[]): Spot { const r = [1, ...f.map((v, i) => Math.max(-4, Math.min(4, (v - m.mean[i]) / m.spread[i])))]; return { x: r.reduce((s, v, i) => s + v * m.wx[i], 0), y: r.reduce((s, v, i) => s + v * m.wy[i], 0) }; }
const middle = (a: number[]) => { const s = [...a].sort((p, q) => p - q); return s[s.length >> 1]; };
/** The middle of the last few looks, so one odd frame changes nothing. */
export function steady(size = 7) { const last: Spot[] = []; return (p: Spot): Spot => { last.push(p); if (last.length > size) last.shift(); return { x: middle(last.map((q) => q.x)), y: middle(last.map((q) => q.y)) }; }; }
/** How far off it usually is, in pixels. */
export const miss = (pairs: { at: Spot; got: Spot }[]) => Math.round(middle(pairs.map((p) => Math.hypot(p.at.x - p.got.x, p.at.y - p.got.y))));

export type Part = { name: string; ms: number };
/** Time on each part of the page. A look that lands just outside a part still counts for it, up to the usual miss. */
export function tally(seen: Seen[], parts: { name: string; x0: number; y0: number; x1: number; y1: number }[], off: number): Part[] {
  const ms = new Map(parts.map((p) => [p.name, 0]));
  for (let i = 1; i < seen.length; i++) { const d = seen[i].t - seen[i - 1].t; if (d > 400 || d <= 0) continue; const { x, y } = seen[i]; let best = '', far = off; for (const p of parts) { const q = Math.hypot(Math.max(p.x0 - x, 0, x - p.x1), Math.max(p.y0 - y, 0, y - p.y1)); if (q < far || (q === 0 && !best)) { far = q; best = p.name; } } if (best) ms.set(best, ms.get(best)! + d); }
  return [...ms].map(([name, t]) => ({ name, ms: Math.round(t) })).sort((a, b) => b.ms - a.ms);
}
