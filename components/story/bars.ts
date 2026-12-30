// My face in bars and words. Home shows it on its own, and the story starts with it.
import { tone } from './portrait';
export type Point = { x: number; y: number; w: number; h: number; a: number; g: number; l: number };
const DARK = 0.3;
export const LEVELS = 10;
export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a: number, b: number, k: number) => a + (b - a) * k;
/** A steady random number for each letter. */
export const noise = (i: number) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
/** How many columns fit, so the bars look equally fine at every size. */
export const columns = (size: number, wide: boolean) => Math.round(clamp(size / (wide ? 4.1 : 2.8), 84, 144));

/** My face in the same bars as every other scene. Where the light falls, the bars give way to words. On a dark page, light and dark swap. */
export function face(cols: number, words: string, dark: boolean): Point[] {
  const w = 100 / cols, h = w * 1.76, out: Point[] = []; let i = 0, said = 0;
  for (let y = h / 2; y < 100; y += h) {
    let left = 4 + Math.floor(noise(i++) * 14);
    for (let x = w / 2; x < 100; x += w) {
      const t = tone(x / 100, y / 100); if (t < 0) continue;
      const fade = clamp((100 - y) / 17) * clamp((100 - x) / 8), a = (dark ? 1 - t : t) * fade, bar = a > DARK;
      if (bar && left-- <= 0) { left = 4 + Math.floor(noise(i++) * 14); continue; }
      out.push({ x, y, w: w * (bar ? 1.08 : 0.9), h: h * (0.2 + 0.4 * a), a: bar ? 0.35 + 0.6 * a : 0.3, g: bar ? 0 : words.charCodeAt(said++ % words.length), l: Math.min(LEVELS - 1, Math.floor(clamp(a / DARK) * LEVELS * 0.6)) });
    }
  }
  return out;
}

/** Every letter is drawn once in ten weights at its final size, then stamped. */
export function letters(words: string, u: number, ink: string) {
  const at = new Map<number, number>(), set = [...new Set(words)], sheet = document.createElement('canvas'); sheet.width = u * set.length; sheet.height = u * LEVELS; const g = sheet.getContext('2d')!;
  g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'middle'; set.forEach((l, i) => at.set(l.charCodeAt(0), i));
  for (let v = 0; v < LEVELS; v++) { const p = v / (LEVELS - 1); g.globalAlpha = mix(0.26, 1, Math.min(1, p * 1.7)); g.font = `${Math.round(mix(280, 800, p))} ${u * 0.8}px 'Hanken Grotesk Variable', sans-serif`; set.forEach((l, i) => g.fillText(l, u * (i + 0.5), u * (v + 0.5))); }
  return { sheet, at };
}

/** My face written in one text, one letter for each place. Heavier letters where it is darker, so the words themselves make the picture. */
export function write(g: CanvasRenderingContext2D, size: number, cols: number, text: string, ink: string, dark: boolean, font: string, least = 0.13) {
  const w = size / cols, h = w * 1.7; let said = 0; g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let y = h / 2; y < size; y += h) for (let x = w / 2; x < size; x += w) {
    const t = tone(x / size, y / size); if (t < 0) continue;
    const a = (dark ? 1 - t : t) * clamp((1 - y / size) / 0.1) * clamp((1 - x / size) / 0.05), v = clamp(a * 1.25); g.globalAlpha = least + (1 - least) * v ** 1.3;
    g.font = `${Math.round(mix(300, 800, v) / 100) * 100} ${w * 1.72}px ${font}`; g.fillText(text[said++ % text.length], x, y);
  }
  g.globalAlpha = 1;
}
/** Is the page dark right now? */
export const isDark = (paper: string) => Number(/^rgb\((\d+)/.exec(paper)?.[1] ?? 255) < 90;
