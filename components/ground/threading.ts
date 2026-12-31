import type { Sheet } from './paper';
import { SIZE, type Kolam } from './kolam';

/* The trail comes off the paper and is threaded round the dots, one point after another. */
type P = { x: number; y: number; cut?: boolean };
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v)), COUNT = 1500, REACH = 0.1;

export function threading(s: Sheet, k: Kolam) {
  const cells = [...k.dots].map((d) => d.split(',').map(Number)), rs = cells.map((c) => c[1]), mid = (Math.min(...rs) + Math.max(...rs)) / 2, edge = Math.max(...cells.map((c) => Math.abs(c[0] - (SIZE - 1) / 2)), Math.max(...rs) - mid) + 0.75;
  const place = (x: number, y: number, S: number) => ({ x: S / 2 + (x / 40 - (SIZE - 1) / 2) / edge * S * 0.47, y: S / 2 + (y / 40 - mid) / edge * S * 0.47 });
  // The finished line, as evenly spaced points
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path'); path.setAttribute('d', k.loop.d); const long = path.getTotalLength();
  const line = Array.from({ length: COUNT + 1 }, (_, i) => { const p = path.getPointAtLength(i / COUNT * long); return { x: p.x, y: p.y }; });
  // The trail, cut into the same number of points
  const n = s.pts.length, trail: P[] = Array.from({ length: COUNT + 1 }, (_, i) => { const f = i / COUNT * (n - 1), a = s.pts[Math.floor(f)], b = s.pts[Math.min(n - 1, Math.floor(f) + 1)], m = a.s === b.s ? f % 1 : 0; return { x: (a.x + (b.x - a.x) * m) / s.w, y: (a.y + (b.y - a.y) * m) / s.h, cut: a.s !== b.s }; });
  // The line is thick where the hand was slow and thin where it was quick, as rice flour falls
  const pace = Array.from({ length: COUNT + 1 }, (_, i) => { const j = Math.floor(i / COUNT * (n - 1)), a = s.pts[Math.max(0, j - 2)], b = s.pts[Math.min(n - 1, j + 2)]; return a.s === b.s ? clamp(Math.hypot(b.x - a.x, b.y - a.y) / Math.max(20, b.t - a.t) / 1.6) : 0.4; });
  for (let r = 0; r < 3; r++) for (let i = 0; i <= COUNT; i++) pace[i] = (pace[Math.max(0, i - 12)] + pace[i] * 2 + pace[Math.min(COUNT, i + 12)]) / 4;
  pace[COUNT] = pace[0];
  const lit = new Map<string, number>(); for (const t of k.loop.turns) { const id = `${t.c},${t.r}`; if (!lit.has(id)) lit.set(id, t.at / k.loop.length); }
  // Dots with no open side are never turned around; they arrive when the line first passes beside them
  for (const [c, r] of cells) if (!lit.has(`${c},${r}`)) { let at = line.findIndex((p) => Math.hypot(p.x - c * 40, p.y - r * 40) < 17); lit.set(`${c},${r}`, at < 0 ? 0.5 : at / COUNT); }

  /** at: 0 is the trail, 1 is the finished kolam. */
  const draw = function (g: CanvasRenderingContext2D, S: number, at: number, ink: string, haldi: string) {
    const front = at * (1 + REACH), pad = S * 0.05, w = S / 560; g.lineCap = 'round'; g.strokeStyle = ink;
    const spots = trail.map((t, i) => {
      const e = clamp((front - i / COUNT) / REACH), m = e * e * (3 - 2 * e), a = { x: pad + t.x * (S - pad * 2), y: pad + t.y * (S - pad * 2) }, b = place(line[i].x, line[i].y, S), lift = Math.sin(m * Math.PI) * S * 0.05;
      return { x: a.x + (b.x - a.x) * m, y: a.y + (b.y - a.y) * m - lift, m };
    });
    // Neighbouring pieces with the same look are drawn together
    let begun = false, look = -1;
    for (let i = 1; i <= COUNT; i++) {
      const p = spots[i], q = spots[i - 1]; if ((trail[i - 1].cut && p.m < 0.5) || p.m > 0.985) { if (begun) g.stroke(); begun = false; look = -1; continue; }
      const width = Math.round(((1.3 * (1 - p.m)) + p.m * 0.9) * 5), shade = Math.round((0.5 + 0.5 * p.m) * 10), now = width * 100 + shade;
      if (now !== look) { if (begun) g.stroke(); g.lineWidth = Math.max(1, width / 5 * w); g.globalAlpha = shade / 10; g.beginPath(); g.moveTo(q.x, q.y); begun = true; look = now; }
      g.lineTo(p.x, p.y);
    }
    if (begun) g.stroke(); g.globalAlpha = 1;
    if (at > 0 && at < 1) { const p = spots[clamp(Math.round((front - REACH * 0.5) * COUNT), 0, COUNT)]; g.fillStyle = haldi; g.beginPath(); g.arc(p.x, p.y, 9 * Math.max(0.7, w), 0, 7); g.fill(); g.lineWidth = 2.5; g.stroke(); }
  };
  /** What the powder needs: the line and dots in a unit square, and when each part is laid. */
  return { draw, line: line.map((p) => place(p.x, p.y, 1)), pace, dots: [...lit].map(([id, when]) => { const [c, r] = id.split(',').map(Number); return { ...place(c * 40, r * 40, 1), when, big: k.big.has(id), kept: id === k.kept }; }), gap: 1 / (edge * 2) * 0.94, laid: (at: number) => at >= 1 ? 2 : at * (1 + REACH) - REACH };
}
