/* What the site is laid on. A material is a handful of numbers: how it looks by day and by night, how it takes the lamp, and how it sounds.
   Because they are numbers, any two can be worked together into a surface that has not been made before. */
type RGB = [number, number, number];
export type Voice = { /** Overtones, as [ratio, loudness]. */ ring: [number, number][]; tail: number; /** The brush of a hand across it, in Hz. */ rub: number; air: number; low: number };
export type Material = {
  day: RGB; night: RGB;
  /** Fibres that lean, woven threads, uneven stone, and strokes left by a brush. */
  nap: number; weave: number; rough: number; grain: number;
  /** Mineral flecks, polish, and how much flour a hand leaves behind. */
  fleck: number; shine: number; dust: number; /** How soon a sliding grain stops. */ grip: number;
  voice: Voice;
};
export type Name = 'stone' | 'paper' | 'cloth' | 'brass' | 'clay';
export const MATERIALS: Record<Name, Material & { label: string; says: string }> = {
  stone: { label: 'Stone', says: 'Black granite, swept for a kolam', day: [0.972, 0.969, 0.961], night: [0.076, 0.082, 0.096], nap: 0, weave: 0, rough: 1, grain: 0, fleck: 1, shine: 0.45, dust: 1, grip: 9, voice: { ring: [[1, 1], [2.76, 0.18]], tail: 1.1, rub: 1500, air: 0.3, low: 1 } },
  paper: { label: 'Paper', says: 'Brushed sheets that lean the way you move', day: [0.982, 0.979, 0.97], night: [0.092, 0.096, 0.108], nap: 1, weave: 0, rough: 0.12, grain: 0, fleck: 0, shine: 0, dust: 0, grip: 20, voice: { ring: [[1, 1], [2, 0.12]], tail: 0.6, rub: 2600, air: 0.18, low: 1 } },
  cloth: { label: 'Cloth', says: 'Handwoven indigo, over and under', day: [0.938, 0.951, 0.973], night: [0.066, 0.082, 0.142], nap: 0.35, weave: 1, rough: 0, grain: 0, fleck: 0, shine: 0.05, dust: 0.25, grip: 26, voice: { ring: [[1, 1], [1.5, 0.3], [3, 0.1]], tail: 0.45, rub: 700, air: 0.12, low: 0.5 } },
  brass: { label: 'Brass', says: 'A temple plate, brushed in one direction', day: [0.975, 0.95, 0.882], night: [0.125, 0.1, 0.058], nap: 0, weave: 0, rough: 0, grain: 1, fleck: 0, shine: 1, dust: 0.45, grip: 3.6, voice: { ring: [[1, 0.8], [2.01, 0.5], [2.99, 0.34], [4.17, 0.22], [5.43, 0.12]], tail: 3.4, rub: 4200, air: 0.5, low: 2 } },
  clay: { label: 'Clay', says: 'Unglazed terracotta, still warm', day: [0.975, 0.936, 0.912], night: [0.138, 0.086, 0.07], nap: 0, weave: 0, rough: 0.7, grain: 0.3, fleck: 0.3, shine: 0.08, dust: 0.7, grip: 15, voice: { ring: [[1, 1], [1.58, 0.4], [2.24, 0.2]], tail: 0.8, rub: 1000, air: 0.22, low: 1 } },
};
export const NAMES = Object.keys(MATERIALS) as Name[];
/** One material, or two and how much of the second there is. */
export type Lay = { a: Name; b?: Name; k?: number };

const between = (p: number, q: number, k: number) => p + (q - p) * k;
export function mix({ a, b, k = 0.5 }: Lay): Material {
  const p = MATERIALS[a], q = b ? MATERIALS[b] : p; if (!b || b === a) return p; const n = (f: (m: Material) => number) => between(f(p), f(q), k), c = (f: (m: Material) => RGB) => f(p).map((v, i) => between(v, f(q)[i], k)) as RGB;
  // Texture is kept rather than averaged away: each material brings most of what makes it itself
  const most = (f: (m: Material) => number) => Math.max(f(p) * Math.min(1, (1 - k) * 1.7), f(q) * Math.min(1, k * 1.7));
  return {
    day: c((m) => m.day), night: c((m) => m.night), nap: most((m) => m.nap), weave: most((m) => m.weave), rough: most((m) => m.rough), grain: most((m) => m.grain), fleck: most((m) => m.fleck), shine: most((m) => m.shine), dust: n((m) => m.dust), grip: n((m) => m.grip),
    voice: { ring: [...p.voice.ring.map(([r, v]) => [r, v * (1 - k)]), ...q.voice.ring.map(([r, v]) => [r, v * k])] as [number, number][], tail: n((m) => m.voice.tail), rub: n((m) => m.voice.rub), air: n((m) => m.voice.air), low: k > 0.5 ? q.voice.low : p.voice.low },
  };
}
export const title = ({ a, b, k = 0.5 }: Lay) => (!b ? MATERIALS[a].label : k < 0.42 ? `${MATERIALS[a].label} with a little ${MATERIALS[b].label.toLowerCase()}` : k > 0.58 ? `${MATERIALS[b].label} with a little ${MATERIALS[a].label.toLowerCase()}` : `${MATERIALS[a].label} and ${MATERIALS[b].label.toLowerCase()}`);

/** The page's own colours for a surface, so menus and cards belong to it. */
export function colours(m: Material, dark: boolean) {
  const css = (c: RGB, by: number) => `rgb(${c.map((v) => Math.round(255 * Math.min(1, Math.max(0, v + by)))).join(' ')})`;
  return dark ? { paper: css(m.night, 0), 'paper-2': css(m.night, 0.026), card: css(m.night, 0.042) } : { paper: css(m.day, 0), 'paper-2': css(m.day, -0.03), card: css(m.day.map((v) => v + (1 - v) * 0.75) as RGB, 0) };
}

const KEY = 'surface', heard = new Set<() => void>(), STONE: Lay = { a: 'stone' };
const read = (): Lay => { try { const d = JSON.parse(localStorage.getItem(KEY) || 'null'); return d && NAMES.includes(d.a) && (!d.b || (NAMES.includes(d.b) && d.k > 0 && d.k < 1)) ? d : STONE; } catch { return STONE; } };
let now: Lay | null = null;
export const laid = (): Lay => (now ??= typeof window === 'undefined' ? STONE : read());
export const isDark = () => { const t = document.documentElement.dataset.theme; return t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; };
/** Colours the page to match. Stone is what the stylesheet already says, so it needs nothing. */
export function dress() {
  const s = document.documentElement.style, l = laid(), plain = l.a === 'stone' && !l.b, c = colours(mix(l), isDark());
  plain ? s.removeProperty('--tile') : s.setProperty('--tile', 'none');
  for (const [k, v] of Object.entries(c)) plain ? s.removeProperty(`--${k}`) : s.setProperty(`--${k}`, v);
}
/** Lays a new surface. It spreads from the point it was asked for. */
export const from = { x: 0, y: 0 };
export function lay(l: Lay, x = innerWidth / 2, y = innerHeight / 2) { now = l; from.x = x; from.y = y; try { l.a === 'stone' && !l.b ? localStorage.removeItem(KEY) : localStorage.setItem(KEY, JSON.stringify(l)); } catch { /* it lasts for this page */ } dress(); heard.forEach((f) => f()); }
export const onLay = (f: () => void) => { heard.add(f); return () => { heard.delete(f); }; };
