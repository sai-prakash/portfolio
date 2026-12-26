// The four pictures on the slats. Everything is drawn with the same short bars as my portrait, and all the data is made up.
import { columns, face, isDark, letters, noise } from '@/components/story/bars';

export type Look = Record<'ink' | 'soft' | 'paper' | 'card' | 'line' | 'mark' | 'dark', string>;
const FONT = "'Hanken Grotesk Variable', sans-serif";

/** Three rows of bars make one slat, so the joins fall between the rows and disappear when the slats are flat. */
export const slatHeight = (size: number) => 3 * 1.76 / columns(size, size > 420);

/** Draw one picture on a canvas of `size` by `size`. */
export function picture(n: number, size: number, d: number, look: Look, words: string) {
  const c = document.createElement('canvas'); c.width = c.height = Math.round(size * d); const g = c.getContext('2d')!, u = size / 100; g.scale(d, d); g.fillStyle = look.paper; g.fillRect(0, 0, size, size);
  if (n === 0) {
    const cols = columns(size, size > 420), cell = Math.ceil(size / cols * 1.76 * 1.25 * d), { sheet, at } = letters(words, cell, look.ink), z = cell / d; g.fillStyle = look.ink;
    for (const p of face(cols, words, isDark(look.paper))) { const X = p.x * u, Y = p.y * u; if (p.g) { g.globalAlpha = 1; g.drawImage(sheet, at.get(p.g)! * cell, p.l * cell, cell, cell, X - z / 2, Y - z / 2, z, z); } else { g.globalAlpha = p.a; g.fillRect(X - p.w * u / 2, Y - p.h * u / 2, p.w * u, p.h * u); } }
    return c;
  }
  let seed = n * 1000;
  const box = (x: number, y: number, w: number, h: number, r: number, fill?: string, line?: string, thick = 0.45) => { g.beginPath(); g.roundRect(x * u, y * u, w * u, h * u, r * u); if (fill) { g.fillStyle = fill; g.fill(); } if (line) { g.strokeStyle = line; g.lineWidth = thick * u; g.stroke(); } };
  const text = (t: string, x: number, y: number, s: number, weight = 500, fill = look.ink, align: CanvasTextAlign = 'left') => { g.font = `${weight} ${s * u}px ${FONT}`; g.textAlign = align; g.textBaseline = 'alphabetic'; g.fillStyle = fill; g.fillText(t, x * u, y * u); return g.measureText(t).width / u; };
  /* Lines of writing, as bars. */
  const lines = (x: number, y: number, w: number, rows: number, a = 0.5) => { g.fillStyle = look.ink; for (let r = 0; r < rows; r++) { const end = x + w * (r === rows - 1 ? 0.62 : 0.93 + 0.07 * noise(seed++)); let at = x; while (at < end - 1.5) { const l = Math.min(end - at, 3 + noise(seed++) * 8); g.globalAlpha = a * (0.55 + 0.45 * noise(seed++)); g.fillRect(at * u, (y + r * 3.1) * u, l * u, 1.15 * u); at += l + 0.9; } } g.globalAlpha = 1; };
  if (n === 1) {
    box(8, 2, 84, 96, 2.4, look.card, look.ink);
    text('Supply agreement', 15, 11.5, 4.3, 600); text('Page 4', 85, 11.5, 4.3, 400, look.soft, 'right'); lines(15, 17.5, 70, 4, 0.42);
    text('4.2', 15, 38.5, 4.3, 600, look.soft); text('Payment falls due within', 24, 38.5, 5, 500);
    g.font = `600 ${15 * u}px ${FONT}`; const w = g.measureText('30 days').width / u; box(22.4, 42.5, w + 4.4, 17.5, 1, look.mark); text('30 days', 24.4, 56.6, 15, 600, look.dark); lines(24, 64, 61, 2, 0.42);
    text('4.3', 15, 78, 4.3, 600, look.soft); lines(24, 75.6, 61, 1, 0.42);
    box(24, 82.5, 45, 9.6, 4.8, look.ink); const a = text('AI said', 29, 89, 4.6, 400, look.paper), k = text('60 days', 30.4 + a, 89, 4.6, 600, look.paper); g.fillStyle = look.mark; g.fillRect((29.6 + a) * u, 87.1 * u, (k + 1.6) * u, 0.7 * u);
  } else if (n === 2) {
    box(17, 2, 66, 96, 4, look.card, look.ink);
    text('Send a payment', 24, 13.5, 5.2, 600); text('To', 24, 24, 4.2, 400, look.soft); box(24, 26.5, 52, 11, 1.2, undefined, look.line); lines(27, 31.4, 26, 1, 0.8);
    text('Amount', 24, 46, 4.2, 400, look.soft); box(24, 48.5, 52, 11, 1.2, undefined, look.line); lines(27, 53.4, 17, 1, 0.8);
    /* The button is too short. The dashed box is what the rule asks for. */
    g.setLineDash([1.4 * u, 1.2 * u]); box(24, 69, 52, 15.5, 1.6, undefined, look.ink, 0.4); g.setLineDash([]); box(24, 71.2, 52, 11, 1.4, look.ink); text('Pay', 50, 78.4, 4.8, 600, look.paper, 'center');
    box(79, 66.5, 20, 20.5, 1.4, look.mark); text('38 px', 89, 75, 5, 600, look.dark, 'center'); text('needs 44', 89, 82, 4.1, 500, look.dark, 'center'); lines(24, 90, 40, 1, 0.42);
  } else {
    const sheet = (x: number, y: number, t: string, h = 60) => { box(x, y, 66, h, 2, look.card, look.ink); text(t, x + 6, y + 8.5, 4.4, 600); };
    sheet(4, 2, 'Agreement'); lines(10, 14.5, 50, 1, 0.42);
    sheet(17, 19, 'Amendment 1'); lines(23, 32, 53, 2, 0.42); text('Give notice within', 23, 45.5, 5, 500); g.font = `600 ${7.2 * u}px ${FONT}`; const w = g.measureText('10 business days').width / u; box(21.4, 49, w + 3.2, 11, 1, look.mark); text('10 business days', 23, 57, 7.2, 600, look.dark);
    sheet(30, 67, 'Amendment 2', 31); lines(36, 80, 53, 4, 0.42);
  }
  return c;
}
