/* What is printed on each sheet. Drawn once, large, in the site's own type. Only the ink is drawn: the paper is made in the shader. */
import { CLAUSES, TALL } from '@/lib/agreement';
/** left, bottom, right, top on the sheet */
export type Box = [number, number, number, number];
const W = 1400, H = Math.round(W * TALL), TEXT = "'Hanken Grotesk Variable'", BOOK = "'Eczar'";
export const ready = () => Promise.all([`600 100px ${TEXT}`, `400 100px ${TEXT}`, `400 100px ${BOOK}`, `500 100px ${BOOK}`].map((f) => document.fonts.load(f)));

function sheet(w: number, h: number) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d')!;
  g.fillStyle = 'white'; g.fillRect(0, 0, w, h); g.fillStyle = 'black'; g.textBaseline = 'alphabetic'; return { c, g };
}
const boxOf = (x: number, y: number, w: number, up: number, down: number): Box => [x / W - 0.5, TALL / 2 - (y + down) / W, (x + w) / W - 0.5, TALL / 2 - (y - up) / W];

/** The agreement. Its clauses sit in the lower half, under the part of the sheet a hand lifts first. */
export function agreement() {
  const { c, g } = sheet(W, H), left = 150, right = W - 130, size = 47, lead = 68, found: Record<string, Box> = {}; let y = 92;
  g.font = `500 34px ${BOOK}`; g.fillText('Supply agreement', left, y); g.textAlign = 'right'; g.fillText('Page 4', right, y); g.textAlign = 'left'; g.fillRect(left, y + 26, right - left, 2.5);
  const para = (n: string, words: [string, string?][]) => {
    g.font = `500 ${size}px ${BOOK}`; g.fillText(n, left, y); g.font = `400 ${size}px ${BOOK}`; const from = left + 116, space = g.measureText(' ').width; let x = from;
    for (const [text, name] of words) for (const word of name ? [text] : text.split(' ').filter(Boolean)) {
      const w = g.measureText(word).width, stop = /^[.,]/.test(word); if (stop) x -= space; if (x + w > right) { x = from; y += lead; } g.fillText(word, x, y); if (name) found[name] = boxOf(x - 9, y, w + 18, size * 0.82, size * 0.3); x += w + space;
    }
    y += lead + 34;
  };
  y = 742; para('3.9', [['Damaged goods are listed on the delivery note and returned at the supplier’s cost.']]);
  y = 1082; g.font = `500 58px ${BOOK}`; g.fillText('4  Payment and records', left, y); y += 104;
  for (const l of CLAUSES) para(l.n, l.value ? [[l.before], [l.value, l.n], [l.after]] : [[l.before]]);
  return { image: c, right: found[CLAUSES[1].n], wrong: found[CLAUSES[2].n] };
}
/** The AI's answer, on a sheet of vellum */
export function answer() {
  const { c, g } = sheet(W, H), left = 108; g.font = `600 42px ${TEXT}`; g.fillText('AI answer', left, 196);
  g.letterSpacing = '-3px'; g.font = `600 118px ${TEXT}`; g.fillText('Payment is due in', left, 346);
  g.letterSpacing = '-13px'; g.font = `600 322px ${TEXT}`; const words = '60 days', w = g.measureText(words).width; g.fillText(words, left - 14, 626);
  return { image: c, number: boxOf(left - 14, 626, w, 232, 6) };
}
export const SLIP = { w: 0.86, h: 0.27, x: 0.005, y: 0.052 };
/** The correction. A person writes it on its own slip, so the first answer is never rubbed out. */
export function correction() {
  const w = 1200, h = Math.round((w * SLIP.h) / SLIP.w), { c, g } = sheet(w, h);
  g.letterSpacing = '-11px'; g.font = `600 262px ${TEXT}`; g.fillText('30 days', 52, 232); g.letterSpacing = '0px'; g.font = `600 42px ${TEXT}`; g.fillText('Clause 4.2, page 4', 66, 318); return c;
}
