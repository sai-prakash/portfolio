// The scenes of the story, drawn in a box of 100 by 100. My face is made of words, and the rest of thin bars.
// `see` draws the shapes that get cut into bars. `move` shifts those bars while the scene is on stage.
// `live` adds thin lines and words. `dot` is where the yellow dot plays its part.
// `p` runs from 0, when a scene arrives, to 1, when it leaves. `long` is how long it stays, where 1 is normal.
export type Pen = { line: (pts: number[][], w?: number) => void; ring: (x: number, y: number, r: number, w?: number) => void; type: (s: string, x: number, y: number, size: number, onMark?: boolean) => void; mark: (x: number, y: number, w: number, h: number) => void };
export type Scene = {
  id: string; see?: (g: CanvasRenderingContext2D) => void; words?: boolean; row?: number; long?: number; night?: boolean; dot: (p: number) => [number, number, number];
  cam?: (p: number) => { s: number; x: number; y: number; dx: number }; live?: (pen: Pen, p: number) => void; move?: (to: Float32Array, x: number, y: number, p: number) => void;
};
type G = CanvasRenderingContext2D;
const ink = (g: G, a: number) => { g.fillStyle = `rgba(0,0,0,${a})`; };
const box = (g: G, x: number, y: number, w: number, h: number, a: number, r = 0) => { ink(g, a); g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
const oval = (g: G, x: number, y: number, rx: number, ry: number, a: number) => { ink(g, a); g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); };
const shape = (g: G, pts: number[][], a: number) => { ink(g, a); g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); };
const clear = (g: G, fn: () => void) => { g.globalCompositeOperation = 'destination-out'; fn(); g.globalCompositeOperation = 'source-over'; };
const frame = (g: G, x: number, y: number, w: number, h: number, a = 0.8, t = 1.8) => { box(g, x, y, w, t, a); box(g, x, y + h - t, w, t, a); box(g, x, y, t, h, a); box(g, x + w - t, y, t, h, a); };
const words = (g: G, s: string, x: number, y: number, size: number, a = 0.9) => { ink(g, a); g.font = `700 ${size}px 'Hanken Grotesk Variable', sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y); };
const lerp = (a: number, b: number, p: number) => a + (b - a) * Math.max(0, Math.min(1, p));
/** Runs from 0 to 1 between two moments, slowly at both ends. */
const during = (p: number, a: number, b: number) => { const k = Math.max(0, Math.min(1, (p - a) / (b - a))); return k * k * (3 - 2 * k); };

/* The flower on a card turns into the first thing a computer drew for me. */
const flower = Array.from({ length: 91 }, (_, i) => { const a = i / 90 * Math.PI * 2 - Math.PI / 2, r = 7 + 17 * Math.abs(Math.cos(2.5 * (a + Math.PI / 2))); return [50 + Math.cos(a) * r, 46 + Math.sin(a) * r]; });
const corners = [[50, 22], [77, 68], [23, 68], [50, 22]];
const triangle = flower.map((_, i) => { const k = Math.min(2.9999, i / 30), n = Math.floor(k); return [lerp(corners[n][0], corners[n + 1][0], k - n), lerp(corners[n][1], corners[n + 1][1], k - n)]; });

/* Eleven towers. */
const TOWERS = Array.from({ length: 11 }, (_, i) => ({ x: 4 + i * 8.6, h: [26, 34, 22, 38, 30, 40, 28, 36, 20, 32, 27][i] }));
const GROUND = 70;

/* Five people at work, seen from behind. A document on the left screen, a form on the right. */
const office = (g: G) => {
  for (const x of [0, 54]) { box(g, x, 8, 46, 52, 0.07, 2); frame(g, x, 8, 46, 52, 0.85); }
  for (let i = 0; i < 6; i++) if (i !== 2) box(g, 6, 15 + i * 7, 33 - (i * 11) % 13, 2.4, 0.6);
  for (let i = 0; i < 4; i++) box(g, 59, 24.4 + i * 10.6, 36, 1.8, 0.5);
  for (const x of [12, 31, 50, 69, 88]) { clear(g, () => { oval(g, x, 73, 8, 9, 1); box(g, x - 10.5, 82, 21, 20, 1, 6); }); oval(g, x, 73, 5.6, 6.6, 0.95); box(g, x - 8.4, 82, 16.8, 20, 0.8, 5); }
};
export const SCENES: Scene[] = [
  { id: 'start', words: true, dot: () => [80, 24, 3.4] },
  // Three folding panels come apart. The dot is a screw.
  { id: 'calculator', dot: (p) => [lerp(50, 84, during(p, 0.3, 0.9)), lerp(49, 30, during(p, 0.3, 0.9)) - 16 * Math.sin(Math.PI * during(p, 0.3, 0.9)), 2.8],
    see: (g) => { for (const y of [10, 39, 68]) { box(g, 24, y, 52, 24, 0.16, 3); frame(g, 24, y, 52, 24, 0.9); } clear(g, () => box(g, 29, 15, 42, 12, 1, 1)); frame(g, 29, 14.5, 42, 14, 0.7, 1.7); for (const y of [44.5, 53, 73.5, 82]) for (let i = 0; i < 4; i++) box(g, 29.5 + i * 10.6, y, 8, 5, 0.95, 1); clear(g, () => oval(g, 50, 51, 4.4, 4.4, 1)); },
    move: (to, _x, y, p) => { const k = during(p, 0.32, 0.85); if (y < 36.5) { to[0] = -15 * k; to[1] = -5 * k; } else if (y > 65.5) { to[0] = 15 * k; to[1] = 4 * k; } },
    live: (pen, p) => { const k = during(p, 0.32, 0.85); pen.type('12.5', 62 - 15 * k, 24.5 - 5 * k, 8); if (k > 0.05) { pen.ring(lerp(50, 14, k), lerp(50, 62, k), 4.5 * k, 1); pen.ring(lerp(50, 14, k), lerp(50, 62, k), 1.5 * k, 1); pen.ring(lerp(50, 88, k), lerp(50, 58, k), 3 * k, 1); } } },
  { id: 'triangle', long: 1.3, dot: (p) => { const k = during(p, 0.42, 0.62), q = Math.max(0, (p - 0.62) / 0.3), at = triangle[Math.min(90, Math.floor(Math.min(1, q) * 90))]; return [lerp(50, at[0], k), lerp(46, at[1], k), 3.6]; },
    see: (g) => { box(g, 14, 8, 72, 84, 0.07, 2); frame(g, 14, 8, 72, 84, 0.85); },
    live: (pen, p) => { const n = Math.max(2, Math.round(during(p, 0.05, 0.36) * 91)), k = during(p, 0.42, 0.62); pen.line(flower.slice(0, n).map((f, i) => [lerp(f[0], triangle[i][0], k), lerp(f[1], triangle[i][1], k)]), 1.2); pen.type(k < 0.5 ? 'For you' : 'RIGHT 120', 50, 84, 7); } },
  { id: 'marquee', long: 0.9, dot: (p) => [lerp(118, 2, p), 28, 3.2], cam: (p) => ({ s: 1, x: 50, y: 50, dx: lerp(58, -58, p) }),
    see: (g) => { words(g, 'Hello, I am Sai', 50, 50, 26, 1); },
    move: (to, x, y, p) => { const k = during(p, 0.5, 1), n = Math.floor((x + 50) / 13); to[1] = -k * (14 + (n * 7) % 5 * 11) + k * k * 10; to[0] = k * ((n * 5) % 7 - 3) * 5; if (y > 62) to[1] += k * 6; },
    live: (pen) => { for (const x of [-34, 6, 46, 86]) { pen.line([[x, 28], [x + 32, 28], [x + 32, 70], [x, 70], [x, 28]], 1); pen.line([[x + 12, 70], [x + 10, 78], [x + 22, 78], [x + 20, 70]], 0.8); } } },
  // The layers of a poster slide into place.
  { id: 'posters', dot: (p) => [50 - 20 * (1 - during(p, 0.2, 0.6)), 33, 6.5],
    see: (g) => { frame(g, 20, 6, 60, 88, 0.9); oval(g, 50, 33, 17, 17, 0.4); clear(g, () => oval(g, 50, 33, 9, 9, 1)); shape(g, [[23, 62], [38, 44], [47, 54], [60, 40], [77, 62]], 0.8); box(g, 27, 67, 46, 6.8, 1); box(g, 27, 77, 34, 2.6, 0.5); box(g, 27, 82.5, 40, 2.6, 0.5); },
    move: (to, x, y, p) => { if (x < 22 || x > 78 || y < 8 || y > 92) return; const k = 1 - during(p, 0.2, 0.6); if (y > 64.5) { to[0] = 15 * k; to[1] = 3 * k; } else if (y < 40) { to[0] = -20 * k; } },
    live: (pen, p) => { const k = 1 - during(p, 0.2, 0.6), x = 25 + 15 * k, y = 64.6 + 3 * k; if (p > 0.92) return; pen.line([[x, y], [x + 50, y], [x + 50, y + 11.5], [x, y + 11.5], [x, y]], 0.4); for (const [a, b] of [[0, 0], [50, 0], [50, 11.5], [0, 11.5]]) pen.ring(x + a, y + b, 1.1, 0.8); } },
  { id: 'designers', long: 1.15, dot: (p) => { const x = lerp(-34, 128, p); return [x, x < 24 ? lerp(12, 82, (x + 34) / 58) : 82 - 74 * Math.sin(Math.min(1.35, (x - 24) / 62)), 3]; },
    see: (g) => { oval(g, 74, 48, 6.5, 7.5, 0.9); g.save(); g.translate(73, 66); g.rotate(0.32); box(g, -7, -12, 14, 25, 0.75, 5); g.restore(); shape(g, [[62, 76], [73, 78], [66, 90], [66, 97], [60, 97], [60, 88]], 0.75); shape(g, [[70, 78], [78, 76], [81, 88], [79, 97], [73, 97], [74, 88]], 0.75); g.save(); g.translate(56, 74); g.rotate(0.5); box(g, -2.6, -4, 5.2, 24, 0.95, 1.5); g.restore(); shape(g, [[70, 58], [58, 70], [60, 74], [73, 64]], 0.75); for (const x of [90, 94, 98]) box(g, x, 68, 1.5, 29, 0.95); box(g, -40, 97, 180, 1.5, 0.7); } },
  // Many climb. One holds the ladder.
  { id: 'ladder', long: 1.1, dot: (p) => { const k = during(p, 0.15, 0.8); return [lerp(35, 67, k) + 9 * during(p, 0.8, 0.95), lerp(82, 13, k), 4]; },
    see: (g) => { box(g, 66, 20, 34, 76, 0.18); box(g, 64, 18, 36, 2.6, 0.95); for (let y = 28; y < 90; y += 13) for (const x of [73, 86]) clear(g, () => box(g, x, y, 7, 7, 1)); oval(g, 14, 55, 5.6, 6.6, 0.95); box(g, 8.5, 63, 11, 19, 0.8, 4); shape(g, [[16, 64], [31, 68], [31, 72], [15, 71]], 0.8); box(g, 9, 80, 4, 16, 0.8); box(g, 15, 80, 4, 16, 0.8); box(g, -40, 95.4, 180, 1.5, 0.7); },
    live: (pen, p) => { pen.line([[27, 95], [60, 14]], 1.6); pen.line([[37, 95], [70, 14]], 1.6); for (let i = 1; i < 12; i++) { const k = i / 12; pen.line([[lerp(27, 60, k), lerp(95, 14, k)], [lerp(37, 70, k), lerp(95, 14, k)]], 1); } for (let i = 1; i < 7; i++) { const k = during(p, 0.15 + i * 0.1, 0.8 + i * 0.1); if (k > 0) pen.ring(lerp(35, 67, k), lerp(82, 13, k), 2.6, 2); } } },
  // The same words, typed again and again. The dot walks back and forth.
  { id: 'watch', long: 1.25, dot: (p) => { const k = Math.min(0.999, Math.max(0, (p - 0.12) / 0.8)) * 4, n = Math.floor(k), f = k - n, go = during(f, 0, 0.35), back = n < 3 ? during(f, 0.75, 1) : 0; return [lerp(33, 90, go - back), lerp(29.6, 20.6 + n * 10.6, go - back), 3]; }, see: office,
    live: (pen, p) => { pen.type('30 days', 17, 32, 6); const k = Math.min(3.999, Math.max(0, (p - 0.12) / 0.8) * 4); for (let i = 0; i <= Math.floor(k); i++) { const n = i < Math.floor(k) ? 7 : Math.round(during(k - i, 0.3, 0.75) * 7); pen.type('30 days'.slice(0, n), 71, 22.6 + i * 10.6, 5.4); } } },
  // One box around the answer, and it is done.
  { id: 'point', long: 1.35, dot: (p) => { const k = during(p, 0.2, 0.4), q = during(p, 0.46, 0.64); return [lerp(lerp(5.5, 30, k), 90, q), lerp(lerp(26, 34.5, k), 20.6, q) - 12 * Math.sin(Math.PI * q), 3.2]; }, see: office,
    live: (pen, p) => { const k = during(p, 0.2, 0.4), q = during(p, 0.46, 0.64); pen.mark(5.5, 26, 24.5 * k, 8.5); pen.type('30 days', 17, 32, 6, k > 0.6); if (k > 0.02) pen.line([[5.5, 26], [5.5 + 24.5 * k, 26], [5.5 + 24.5 * k, 26 + 8.5 * k], [5.5, 26 + 8.5 * k], [5.5, 26]], 0.8); if (q > 0.9) { pen.mark(59, 17.4, 25, 6.6); pen.type('30 days', 71, 22.6, 5.4, true); } } },
  // The bars under the ground line are shadows. They lean away from the sun.
  { id: 'sun', long: 1.1, dot: (p) => [lerp(6, 94, p), 24 - 19 * Math.sin(Math.PI * p), 5],
    see: (g) => { for (const t of TOWERS) { box(g, t.x, GROUND - t.h, 5.4, t.h, 0.85); clear(g, () => { for (let y = GROUND - t.h + 3; y < GROUND - 4; y += 5.1) box(g, t.x + 1.6, y, 2.2, 1.8, 1); }); box(g, t.x, GROUND + 2, 5.4, t.h * 0.7, 0.3); } box(g, -2, GROUND - 0.4, 104, 1.5, 0.95); },
    move: (to, _x, y, p) => { if (y > GROUND + 1.6) { const d = y - GROUND; to[0] = d * lerp(1.3, -1.3, p); to[1] = -d * 0.5 * Math.sin(Math.PI * p); } } },
  // Two sides shout. The dot steps between them, and it goes quiet.
  { id: 'argue', long: 1.1, dot: (p) => { const k = 1 - during(p, 0.5, 0.68); return [50 + Math.sin(p * 46) * 5 * k, 44, lerp(6.5, 3, k)]; },
    see: (g) => { for (const x of [0, 58]) { box(g, x, 20, 42, 46, 0.12, 4); frame(g, x, 20, 42, 46, 0.95); for (let i = 0; i < 5; i++) box(g, x + 6, 27 + i * 7, 30 - (i * 13 + x) % 14, 2.6, 0.85); } shape(g, [[8, 66], [18, 66], [8, 76]], 0.95); shape(g, [[92, 66], [82, 66], [92, 76]], 0.95); },
    move: (to, x, _y, p) => { const k = 1 - during(p, 0.5, 0.68), left = x < 50; to[0] = (left ? 1 : -1) * (4.5 * Math.abs(Math.sin(p * 46 + (left ? 0 : 1.6))) * k - 1.5 * (1 - k)); to[1] = Math.sin(p * 60 + (left ? 0 : 2)) * 1.6 * k; } },
  // Two quick cuts.
  { id: 'capybara', long: 0.7, dot: () => [73, 27, 4.6],
    see: (g) => { shape(g, [[8, 62], [12, 50], [24, 43], [44, 41], [56, 40], [62, 34], [88, 34], [95, 39], [96, 53], [90, 58], [74, 60], [66, 70], [60, 78], [16, 78], [9, 72]], 0.62); oval(g, 63, 33, 4.4, 4, 0.95); box(g, 88, 37, 8, 8, 0.95, 2.5); for (const x of [15, 25, 47, 57]) box(g, x, 76, 6.5, 15, 0.9, 2); clear(g, () => { box(g, 74, 41, 6, 3.8, 1, 1.6); box(g, 82, 52.5, 14, 1.9, 1); }); box(g, 0, 90.6, 100, 1.8, 0.6); },
    live: (pen) => pen.line([[73, 23], [75, 19], [79, 18]], 1) },
  { id: 'biryani', long: 0.7, dot: () => [50, 41, 5.4],
    see: (g) => { g.beginPath(); ink(g, 0.35); g.ellipse(50, 57, 34, 19, 0, Math.PI, 0); g.fill(); for (let i = 0; i < 16; i++) box(g, 24 + (i * 23) % 50, 44 + (i * 7) % 12, 4, 1.7, 1, 0.8); g.beginPath(); ink(g, 0.95); g.ellipse(50, 58, 42, 30, 0, 0, Math.PI); g.fill(); box(g, 6, 56, 88, 3, 1, 1.5); box(g, 36, 87, 28, 3, 0.95, 1); },
    live: (pen, p) => { for (const x of [36, 50, 64]) pen.line(Array.from({ length: 12 }, (_, i) => [x + Math.sin(i * 0.8 + p * 14) * 2, 32 - i * 1.9]), 0.8); } },
  // The calculator again. This time an answer comes off, and its source is inside.
  { id: 'answers', long: 1.3, dot: (p) => { const k = during(p, 0.42, 0.78); return [lerp(50, 70, k) - 20 * Math.sin(Math.PI * during(p, 0.3, 0.5)), lerp(39, 51, during(p, 0.3, 0.5)), 3]; },
    see: (g) => { for (const y of [10, 39, 68]) { box(g, 24, y, 52, 24, 0.1, 3); frame(g, 24, y, 52, 24, 0.9); } for (const [y, w] of [[45, 36], [50, 40], [55, 26], [74, 40], [79, 32], [84, 37]]) box(g, 29.5, y, w, 2.2, y === 50 ? 0.95 : 0.55); },
    move: (to, x, y, p) => { const k = during(p, 0.15, 0.45); if (y < 36.5) { to[0] = -11 * k; to[1] = -5 * k - (x - 50) * 0.12 * k; } else if (y > 65.5) { to[0] = 9 * k; to[1] = 4 * k; } },
    live: (pen, p) => { const k = during(p, 0.15, 0.45), q = during(p, 0.42, 0.78); pen.type('Due in 30 days', 50 - 11 * k, 24.4 - 5 * k, 6.4); pen.mark(28.6, 48.2, 42 * q, 5.6); if (k > 0.8) pen.line([[42, 31.5], [46, 47.5]], 0.8); } },
  { id: 'train', long: 1.2, night: true, dot: (p) => [96 + lerp(-78, 34, p), 73.6, 3],
    see: (g) => { for (let i = 0; i < 26; i++) box(g, -40 + (i * 53.7) % 180, 4 + (i * 17.3) % 40, 1.4, 1.2, 0.8); shape(g, [[-50, 62], [-20, 50], [6, 60], [34, 46], [62, 59], [88, 50], [120, 61], [150, 54], [150, 62]], 0.14); for (const x of [6, 28, 50]) box(g, x, 65, 20.5, 11.5, 0.75, 1.5); box(g, 72, 63.5, 22, 13, 0.95, 3); box(g, -50, 79, 200, 1.5, 0.7); for (let y = 85; y < 98; y += 4) for (let x = -48 + y; x < 150; x += 23) box(g, x - 40, y, 12, 1.2, 0.2); },
    move: (to, _x, y, p) => { if (y > 62.6 && y < 77.5) to[0] = lerp(-78, 34, p); },
    live: (pen, p) => { const d = lerp(-78, 34, p); for (const x of [6, 28, 50]) for (let i = 0; i < 3; i++) pen.mark(x + 2.6 + i * 5.8 + d, 67.6, 3.8, 4); pen.mark(86 + d, 66.6, 5, 4); } },
  { id: 'next', words: true, dot: () => [80, 24, 3.4] },
];

/** Where each scene sits on the scroll bar. Longer scenes have more room around them. */
export const PLACES = SCENES.reduce<number[]>((out, s, i) => { out.push(i ? out[i - 1] + ((SCENES[i - 1].long ?? 1) + (s.long ?? 1)) / 2 : 0); return out; }, []);
