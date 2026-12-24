// Small drawing helpers for the films. A film is a function of time, so any moment can be drawn, tested or printed.
export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const ease = (t: number) => { t = clamp(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
/** 0 before `a`, 1 after `b`, smooth between. */
export const ramp = (t: number, a: number, b: number) => ease((t - a) / (b - a));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

type Look = { o?: number; fill?: string; line?: string; r?: number; w?: number; dash?: string };
const n = (v: number) => +v.toFixed(1);
export class Pen {
  out = ''; mark: [number, number] = [200, 160];
  box(x: number, y: number, w: number, h: number, { o = 1, fill = 'var(--card)', line = '', r = 0, w: sw = 1.5, dash = '' }: Look = {}) {
    if (o > 0.01 && w > 0) this.out += `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${r}" fill="${fill}" opacity="${o.toFixed(2)}"${line ? ` stroke="${line}" stroke-width="${sw}"` : ''}${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
  }
  text(x: number, y: number, t: string, size = 16, { o = 1, fill = 'var(--ink)', bold = false, strike = false, mid = false }: { o?: number; fill?: string; bold?: boolean; strike?: boolean; mid?: boolean } = {}) {
    if (o > 0.01) this.out += `<text x="${n(x)}" y="${n(y)}" font-size="${size}" fill="${fill}" opacity="${o.toFixed(2)}"${bold ? ' font-weight="600"' : ''}${strike ? ' text-decoration="line-through"' : ''}${mid ? ' text-anchor="middle"' : ''}>${t}</text>`;
  }
  path(d: string, { o = 1, dash = '', line = 'var(--ink)', w = 2 }: { o?: number; dash?: string; line?: string; w?: number } = {}) {
    if (o > 0.01) this.out += `<path d="${d}" fill="none" stroke="${line}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${o.toFixed(2)}"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
  }
  ring(x: number, y: number, r: number, { o = 1, fill = 'var(--haldi)', dash = '' }: { o?: number; fill?: string; dash?: string } = {}) {
    if (o > 0.01 && r > 0.1) this.out += `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}" stroke="${fill === 'var(--haldi)' ? 'var(--sheet-ink)' : 'var(--ink)'}" stroke-width="1.8" opacity="${o.toFixed(2)}"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
  }
  /** Grey lines that stand for text. */
  lines(x: number, y: number, widths: number[], o = 1, fill = 'var(--ink-2)', gap = 9) { widths.forEach((w, i) => this.box(x, y + i * gap, w, 4, { o, fill })); }
  link(x: number, y: number, x2: number, y2: number, o = 1) { const m = mix(x, x2, 0.5); this.path(`M${n(x)} ${n(y)}C${n(m)} ${n(y)} ${n(m)} ${n(y2)} ${n(x2)} ${n(y2)}`, { o, dash: '2 6' }); }
  at(x: number, y: number) { this.mark = [x, y]; }
}
