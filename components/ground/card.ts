import { above, stand, type Cam, type Floor, type Pile } from './heap';

const css = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
/* The gift: a small stone floor, swept clean, with their kolam on it in rice flour. */
export const CARD = { w: 1080, h: 1350 };
const FONT = '"Hanken Grotesk Variable", sans-serif', K = 900, X = 90, Y = 14, ease = (v: number) => { const k = Math.min(1, Math.max(0, v)); return k * k * (3 - 2 * k); };
export type Words = { title: string; text: string; form: string };
/** The finished view: the drawing sits in the upper part, with room for words below. */
export const face = (lean = { x: 0, y: 0 }): Cam => above(-X / K, 1 - (CARD.h - Y) / K, CARD.w / K, CARD.h / K, lean);
const mix = (a: Cam, b: Cam, k: number): Cam => { const m = (p: number[], q: number[]) => p.map((v, i) => v + (q[i] - v) * k), u = (c: Cam): Cam => { const l = Math.hypot(...c.z); return { eye: c.eye, x: c.x.map((v) => v / l), y: c.y.map((v) => v / l), z: c.z.map((v) => v / l) }; }; const p = u(a), q = u(b); return { eye: m(p.eye, q.eye), x: m(p.x, q.x), y: m(p.y, q.y), z: m(p.z, q.z) }; };

export function card(c: HTMLCanvasElement, floor: Floor, pile: Pile, front: number, words: Words, cam: Cam, lamp: number[], ink = 1, fine = 1) {
  if (c.width !== CARD.w) { c.width = CARD.w; c.height = CARD.h; } const g = c.getContext('2d')!; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.drawImage(floor.draw(pile, front, CARD.w * fine, CARD.h * fine, cam, lamp), 0, 0, CARD.w, CARD.h); if (ink <= 0) return; g.globalAlpha = ink;
  const under = g.createLinearGradient(0, 850, 0, 1350); under.addColorStop(0, 'rgba(21,20,16,0)'); under.addColorStop(0.35, 'rgba(21,20,16,.62)'); under.addColorStop(1, 'rgba(21,20,16,.8)'); g.fillStyle = under; g.fillRect(0, 850, CARD.w, 500);
  g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillStyle = css('--on-night'); let size = 64; do g.font = `600 ${size}px ${FONT}`; while (g.measureText(words.title).width > CARD.w - 160 && (size -= 3) > 34); g.fillText(words.title, 80, 1090);
  g.fillStyle = css('--haldi'); size = 31; do g.font = `500 ${size}px ${FONT}`; while (g.measureText(words.form).width > CARD.w - 160 && (size -= 1) > 20); g.fillText(words.form, 80, 1146);
  g.textAlign = 'left'; g.fillStyle = css('--on-night-2'); g.font = `500 27px ${FONT}`; g.fillText(`A kolam drawn by a visit, ${new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}`, 80, 1290); g.textAlign = 'right'; g.fillText('sai-prakash.vercel.app', CARD.w - 80, 1290); g.globalAlpha = 1;
}
/** One shot, ten seconds: down among the grains, along the line, then up until it is whole. */
export function shot(t: number, line: { x: number; y: number }[]) {
  const run = Math.min(1, t / 7.2), front = run >= 1 ? 2 : ease(run) * 1.0, i = Math.min(line.length - 1, Math.floor(Math.min(1, front) * (line.length - 1))), near = (o: number) => { let x = 0, y = 0; for (let k = -90; k <= 90; k += 10) { const p = line[Math.max(0, Math.min(line.length - 1, i + k + o))]; x += p.x / 19; y += p.y / 19; } return [x, 1 - y]; };
  const [fx, fy] = near(0), rise = ease((t - 1.6) / 5.8), at = [fx + (0.5 - fx) * rise, fy + (0.5 - fy) * rise, 0.01], turn = -0.5 + t * 0.09, low = stand([at[0] + Math.sin(turn) * 0.42, at[1] - Math.cos(turn) * 0.42, 0.17 + rise * 0.75], at, 0.52, CARD.h / CARD.w), end = ease((t - 4.6) / 3);
  return { front, cam: mix(low, face(), end), lamp: [0.12 + Math.sin(t * 0.5) * 0.3 + rise * 0.1, 0.95 + Math.cos(t * 0.5) * 0.12, 0.34 + rise * 0.16], ink: ease((t - 7.3) / 0.9) };
}
