import { SIZE, type Kolam } from './kolam';

/* The line is laid round the dots, one point after another. */
const COUNT = 1500, REACH = 0.1;

export function threading(k: Kolam) {
  const cells = [...k.dots].map((d) => d.split(',').map(Number)), rs = cells.map((c) => c[1]), mid = (Math.min(...rs) + Math.max(...rs)) / 2, edge = Math.max(...cells.map((c) => Math.abs(c[0] - (SIZE - 1) / 2)), Math.max(...rs) - mid) + 0.75;
  const place = (x: number, y: number, S: number) => ({ x: S / 2 + (x / 40 - (SIZE - 1) / 2) / edge * S * 0.47, y: S / 2 + (y / 40 - mid) / edge * S * 0.47 });
  // The finished line, as evenly spaced points
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path'); path.setAttribute('d', k.loop.d); const long = path.getTotalLength();
  const line = Array.from({ length: COUNT + 1 }, (_, i) => { const p = path.getPointAtLength(i / COUNT * long); return { x: p.x, y: p.y }; });
  // The hand slows and quickens a little, so the line is thicker in some places, as rice flour falls
  const pace = Array.from({ length: COUNT + 1 }, (_, i) => 0.4 + 0.25 * Math.sin(i / COUNT * Math.PI * 14));
  const lit = new Map<string, number>(); for (const t of k.loop.turns) { const id = `${t.c},${t.r}`; if (!lit.has(id)) lit.set(id, t.at / k.loop.length); }
  // Dots with no open side are never turned around; they arrive when the line first passes beside them
  for (const [c, r] of cells) if (!lit.has(`${c},${r}`)) { let at = line.findIndex((p) => Math.hypot(p.x - c * 40, p.y - r * 40) < 17); lit.set(`${c},${r}`, at < 0 ? 0.5 : at / COUNT); }

  /** What the powder needs: the line and dots in a unit square, and when each part is laid. */
  return { line: line.map((p) => place(p.x, p.y, 1)), pace, dots: [...lit].map(([id, when]) => { const [c, r] = id.split(',').map(Number); return { ...place(c * 40, r * 40, 1), when, big: k.big.has(id) }; }), gap: 1 / (edge * 2) * 0.94, laid: (at: number) => at >= 1 ? 2 : at * (1 + REACH) - REACH };
}
