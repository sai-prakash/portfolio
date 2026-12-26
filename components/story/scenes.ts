// The scenes of the story, drawn in a box of 100 by 100. Dark areas become letters and dots.
// `see` draws the shapes that get sampled. `live` adds hand-drawn lines that move with the scroll.
// `dot` is where the yellow dot plays its part. `p` runs from 0 to 1 while a scene is on stage.
export type Pen = { line: (pts: number[][], w?: number) => void; ring: (x: number, y: number, r: number, w?: number) => void; type: (s: string, x: number, y: number, size: number) => void; mark: (x: number, y: number, w: number, h: number) => void };
export type Scene = {
  id: string; see: (g: CanvasRenderingContext2D) => void; dot: (p: number) => [number, number, number];
  cam?: (p: number) => { s: number; x: number; y: number; dx: number }; live?: (pen: Pen, p: number) => void; tint?: (p: number) => number;
};
const ink = (g: CanvasRenderingContext2D, a: number) => { g.fillStyle = `rgba(0,0,0,${a})`; };
const box = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, a: number, r = 0) => { ink(g, a); g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
const oval = (g: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, a: number) => { ink(g, a); g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); };
const shape = (g: CanvasRenderingContext2D, pts: number[][], a: number) => { ink(g, a); g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); };
const clear = (g: CanvasRenderingContext2D, fn: () => void) => { g.globalCompositeOperation = 'destination-out'; fn(); g.globalCompositeOperation = 'source-over'; };
const words = (g: CanvasRenderingContext2D, s: string, x: number, y: number, size: number, a = 0.9) => { ink(g, a); g.font = `700 ${size}px 'Hanken Grotesk Variable', sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y); };
const lerp = (a: number, b: number, p: number) => a + (b - a) * Math.max(0, Math.min(1, p));

const temple = (g: CanvasRenderingContext2D, x: number, y: number, s: number, a: number) => {
  g.beginPath(); ink(g, a); g.moveTo(x - 9 * s, y); g.lineTo(x - 9 * s, y - 12 * s); g.lineTo(x - 7 * s, y - 13 * s); g.bezierCurveTo(x - 7 * s, y - 28 * s, x - 2 * s, y - 32 * s, x, y - 40 * s); g.bezierCurveTo(x + 2 * s, y - 32 * s, x + 7 * s, y - 28 * s, x + 7 * s, y - 13 * s); g.lineTo(x + 9 * s, y - 12 * s); g.lineTo(x + 9 * s, y); g.fill();
  shape(g, [[x, y - 40 * s], [x, y - 49 * s], [x + 8 * s, y - 46 * s], [x, y - 43 * s]], a); clear(g, () => { box(g, x - 2.6 * s, y - 9 * s, 5.2 * s, 9 * s, 1, 2.4 * s); });
};
/** A plain figure until there is a photo. It has no features on purpose. */
const person = (g: CanvasRenderingContext2D) => {
  g.beginPath(); ink(g, 0.92); g.moveTo(6, 100); g.bezierCurveTo(8, 78, 28, 74, 41, 70); g.lineTo(59, 70); g.bezierCurveTo(72, 74, 92, 78, 94, 100); g.fill();
  box(g, 41, 56, 18, 18, 0.5, 4); oval(g, 50, 39, 18, 23, 0.42);
  g.beginPath(); ink(g, 0.95); g.moveTo(31, 40); g.bezierCurveTo(27, 12, 44, 9, 52, 10); g.bezierCurveTo(68, 9, 74, 24, 69, 40); g.bezierCurveTo(67, 30, 62, 26, 50, 27); g.bezierCurveTo(38, 26, 34, 32, 31, 40); g.fill();
};
export const SCENES: Scene[] = [
  { id: 'start', see: person, dot: () => [80, 24, 3.4] },
  { id: 'school-road', dot: (p) => [50 + (p - 0.5) * 8, lerp(40, 22, p), 5], cam: (p) => ({ s: lerp(0.82, 1.5, p), x: 50, y: 56, dx: 0 }),
    see: (g) => { temple(g, 21, 84, 1.15, 0.9); temple(g, 38, 66, 0.5, 0.6); box(g, 66, 40, 34, 42, 0.8); clear(g, () => { box(g, 80, 46, 5, 15, 1); box(g, 75, 51, 15, 5, 1); box(g, 79, 70, 8, 12, 1); }); box(g, 58, 56, 7, 10, 0.55); oval(g, 6, 60, 9, 10, 0.5); box(g, 4.6, 66, 3, 16, 0.6); shape(g, [[47, 60], [53, 60], [92, 100], [8, 100]], 0.16); },
    live: (pen, p) => { for (let i = 0; i < 5; i++) { const k = ((i + p * 3) % 5) / 5, y = 61 + 39 * k * k; pen.line([[50, y], [50, y + 1 + 5 * k]], 0.4 + k); } } },
  { id: 'cards', dot: () => [50, 43, 3.4], cam: (p) => ({ s: lerp(0.94, 1.06, p), x: 50, y: 50, dx: 0 }),
    see: (g) => { g.save(); g.translate(50, 52); g.rotate(-0.2); box(g, -38, -26, 44, 58, 0.3, 2); g.rotate(0.36); box(g, -6, -28, 44, 58, 0.3, 2); g.restore(); clear(g, () => box(g, 26, 18, 48, 66, 1, 2)); box(g, 26, 18, 48, 1.6, 0.8); box(g, 26, 82.4, 48, 1.6, 0.8); box(g, 26, 18, 1.6, 66, 0.8); box(g, 72.4, 18, 1.6, 66, 0.8); words(g, 'For you', 50, 74, 8, 0.9); },
    live: (pen, p) => { const n = Math.min(9, Math.floor(p * 14)); for (let i = 0; i < n; i++) { const a = i / 9 * 6.283 - 1.57, c = Math.cos(a), s = Math.sin(a), leaf: number[][] = []; for (let q = 0; q <= 16; q++) { const t = q / 16 * 6.283, along = 9.5 - 6.5 * Math.cos(t), side = 2.7 * Math.sin(t); leaf.push([50 + c * along - s * side, 43 + s * along + c * side]); } pen.line(leaf, 0.7); } if (p > 0.6) pen.line([[50, 59.5], [49.2, 63], [50.4, 67]], 0.9); } },
  { id: 'triangle', dot: (p) => { const k = Math.min(2.999, Math.max(0, p * 3.9 - 0.4)), t = [[22, 76], [78, 76], [50, 27.5], [22, 76]], i = Math.floor(k), f = k - i; return [lerp(t[i][0], t[i + 1][0], f), lerp(t[i][1], t[i + 1][1], f), 3.4]; },
    see: (g) => { words(g, 'FORWARD 100', 50, 90, 7.5, 0.95); words(g, 'RIGHT 120', 50, 13, 7.5, 0.95); box(g, 2, 2, 96, 1.4, 0.5); box(g, 2, 98, 96, 1.4, 0.5); box(g, 2, 2, 1.4, 97, 0.5); box(g, 96.6, 2, 1.4, 97, 0.5); },
    live: (pen, p) => { const k = Math.min(3, Math.max(0, p * 3.9 - 0.4)), t = [[22, 76], [78, 76], [50, 27.5], [22, 76]], pts = [t[0]]; for (let i = 0; i < 3 && k > i; i++) { const f = Math.min(1, k - i); pts.push([lerp(t[i][0], t[i + 1][0], f), lerp(t[i][1], t[i + 1][1], f)]); } if (pts.length > 1) pen.line(pts, 1.7); } },
  { id: 'marquee', dot: (p) => [lerp(118, 2, p), 28, 3.2], cam: (p) => ({ s: 1, x: 50, y: 50, dx: lerp(62, -62, p) }),
    see: (g) => { words(g, 'Hello, I am Sai', 50, 50, 26, 1); },
    live: (pen) => { for (const x of [-34, 6, 46, 86]) { pen.line([[x, 28], [x + 32, 28], [x + 32, 70], [x, 70], [x, 28]], 1); pen.line([[x + 12, 70], [x + 10, 78], [x + 22, 78], [x + 20, 70]], 0.8); } } },
  { id: 'invite', dot: (p) => [50, lerp(54, 60, p), 4],
    see: (g) => { box(g, 12, 38, 76, 48, 0.42, 3); clear(g, () => shape(g, [[12, 38], [50, 66], [88, 38], [88, 40.5], [50, 69], [12, 40.5]], 1)); shape(g, [[14, 86], [44, 62], [50, 67], [56, 62], [86, 86]], 0.5); },
    live: (pen, p) => { const y = lerp(38, 10, p * 1.5); pen.line([[24, 38], [24, y], [76, y], [76, 38]], 1.1); if (p > 0.35) pen.type('You’re invited', 50, y + 13, 7); } },
  { id: 'themes', dot: (p) => [lerp(20, 80, p), 88, 4], tint: (p) => 20 + p * 330,
    see: (g) => { box(g, 8, 8, 84, 72, 0.12, 3); for (let y = 0; y < 6; y++) for (let x = 0; x < 8; x++) oval(g, 13.5 + x * 10.5, 14 + y * 12, 1.8, 1.8, 0.7); clear(g, () => box(g, 16, 22, 68, 44, 1, 2)); oval(g, 31, 38, 8.5, 8.5, 0.85); shape(g, [[18, 60], [24, 50], [38, 50], [44, 60]], 0.85); box(g, 50, 32, 28, 4.5, 0.95); box(g, 50, 41, 22, 2.6, 0.6); box(g, 50, 47, 26, 2.6, 0.6); box(g, 50, 53, 16, 2.6, 0.6); },
    live: (pen) => pen.line([[16, 88], [84, 88]], 1) },
  { id: 'visual-basic', dot: (p) => [50 + Math.sin(p * 9) * 26, 16 + Math.cos(p * 18) * 3, 3.6],
    see: (g) => { shape(g, [[2, 34], [24, 28], [47, 34], [47, 84], [24, 78], [2, 84]], 0.16); for (let i = 0; i < 7; i++) { box(g, 6, 40 + i * 6, 15 - (i % 3) * 2, 2, 0.95); box(g, 27, 40 + i * 6, 16 - ((i + 1) % 3) * 3, 2, 0.95); } box(g, 24, 29, 0.9, 50, 0.9); box(g, 54, 28, 44, 56, 0.16, 2); box(g, 54, 28, 44, 6, 0.95, 1.5); [[0, 20], [5, 26], [5, 17], [10, 20], [10, 24], [5, 12], [0, 15]].forEach(([d, w], i) => box(g, 58 + d, 39 + i * 6, w, 2.4, 0.95)); } },
  { id: 'first-job', dot: (p) => [lerp(12, 88, p), 74, 3.6], cam: (p) => ({ s: lerp(0.9, 1.08, p), x: 50, y: 50, dx: 0 }),
    see: (g) => { words(g, '2012', 50, 46, 44, 1); }, live: (pen, p) => pen.line([[10, 74], [lerp(12, 88, p), 74]], 1.4) },
  { id: 'design-team', dot: (p) => { const x = lerp(-34, 128, p); return [x, x < 24 ? lerp(12, 82, (x + 34) / 58) : 82 - 74 * Math.sin(Math.min(1.35, (x - 24) / 62)), 3]; },
    see: (g) => { oval(g, 74, 48, 6.5, 7.5, 0.9); g.save(); g.translate(73, 66); g.rotate(0.32); box(g, -7, -12, 14, 25, 0.75, 5); g.restore(); shape(g, [[62, 76], [73, 78], [66, 90], [66, 97], [60, 97], [60, 88]], 0.75); shape(g, [[70, 78], [78, 76], [81, 88], [79, 97], [73, 97], [74, 88]], 0.75); g.save(); g.translate(56, 74); g.rotate(0.5); box(g, -2.6, -4, 5.2, 24, 0.95, 1.5); g.restore(); shape(g, [[70, 58], [58, 70], [60, 74], [73, 64]], 0.75); for (const x of [90, 94, 98]) box(g, x, 68, 1.5, 29, 0.95); box(g, -40, 97, 180, 1.5, 0.7); } },
  { id: 'intuition', dot: () => [44, 38, 6],
    see: (g) => { for (const [r, a] of [[28, 0.3], [18, 0.6]] as const) { oval(g, 44, 38, r, r, a); clear(g, () => oval(g, 44, 38, r - 3, r - 3, 1)); } g.save(); g.translate(53, 50); g.rotate(-0.42); box(g, -5, -4, 11, 40, 0.8, 5.5); box(g, 5, 18, 26, 30, 0.8, 8); box(g, -12, 24, 24, 26, 0.8, 8); g.restore(); },
    live: (pen, p) => { const r = 6 + p * 34; pen.ring(44, 38, r, Math.max(0.2, 1.2 - p)); } },
  { id: 'sap', dot: (p) => { const y = [32, 44, 56, 68][Math.min(3, Math.floor(p * 4.4))]; return [18, y, 2.8]; },
    see: (g) => { box(g, 6, 18, 62, 66, 0.95, 4); clear(g, () => box(g, 9, 21.5, 56, 59, 1, 2)); box(g, 17.4, 28, 1.2, 46, 0.6); for (let i = 0; i < 4; i++) { box(g, 25, 29 + i * 12, 34 - (i % 2) * 8, 3.4, 0.9); box(g, 25, 34.4 + i * 12, 22, 2, 0.45); } box(g, 74, 34, 24, 50, 0.95, 4); clear(g, () => box(g, 76.4, 38, 19.2, 42, 1, 2)); for (let i = 0; i < 4; i++) box(g, 79, 42 + i * 9, 13, 5, 0.6, 1); } },
  { id: 'bank', dot: (p) => [lerp(24, 71, p * 1.4), 52.4, 3.4], live: (pen, p) => pen.mark(22, 50.2, lerp(1, 48, p * 1.4), 4.6),
    see: (g) => { box(g, 16, 6, 68, 90, 0.1, 2); for (let i = 0; i < 12; i++) if (i !== 6) box(g, 23, 14 + i * 6.4, 54 - (i * 17) % 23, 2.5, i === 0 ? 1 : 0.75); box(g, 15, 5, 70, 1.3, 0.7); box(g, 15, 96, 70, 1.3, 0.7); box(g, 15, 5, 1.3, 92, 0.7); box(g, 83.7, 5, 1.3, 92, 0.7); } },
  { id: 'next', see: person, dot: () => [80, 24, 3.4] },
];
