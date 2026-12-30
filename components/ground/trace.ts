import type { Sheet } from './paper';
import type { Beat } from './hear';

/** The visit laid on its side: down the page runs left to right, and right on the page is up. */
export function drawTrace(c: HTMLCanvasElement, s: Sheet, play: { at: number; beats: Beat[] } | null) {
  const w = c.clientWidth, h = c.clientHeight, d = Math.min(2, devicePixelRatio || 1), g = c.getContext('2d'); if (!g || !w) return;
  c.width = w * d; c.height = h * d; g.scale(d, d); const look = getComputedStyle(c), ink = look.color, haldi = look.getPropertyValue('--haldi');
  const X = (y: number) => 10 + (w - 20) * y, Y = (x: number) => h - 10 - (h - 20) * x;
  g.fillStyle = haldi; for (const m of s.marks) g.fillRect(X(m.y / s.h) - 2, Y((m.x + m.w) / s.w), 5, Math.max(4, (h - 20) * m.w / s.w));
  g.strokeStyle = ink; g.lineWidth = 1.4; g.lineJoin = g.lineCap = 'round';
  g.globalAlpha = play ? 0.28 : 0.8; g.beginPath(); s.pts.forEach((p, i) => { const a = X(p.y / s.h), b = Y(p.x / s.w); i && s.pts[i - 1].s === p.s ? g.lineTo(a, b) : g.moveTo(a, b); }); g.stroke();
  let at: Beat | null = null;
  if (play) { g.globalAlpha = 1; g.beginPath(); let last = 0; for (const b of play.beats) { if (b.at > play.at) break; at = b; if (b.kind !== 'move') continue; b.stroke === last ? g.lineTo(X(b.y), Y(b.x)) : g.moveTo(X(b.y), Y(b.x)); last = b.stroke!; } g.stroke(); }
  g.globalAlpha = 1; g.fillStyle = haldi; g.lineWidth = 1.5; for (const p of s.prints) { g.beginPath(); g.arc(X(p.y / s.h), Y(p.x / s.w), 4, 0, 7); g.fill(); g.stroke(); }
  if (at) { g.beginPath(); g.arc(X(at.y), Y(at.x), 8, 0, 7); g.fill(); g.lineWidth = 2.5; g.stroke(); }
}
