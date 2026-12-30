/* Two openings for the home page, built to be compared. Both use these words, this stage and this made-up agreement,
   so the only thing a visitor can prefer is the object itself. */
import { passages } from './review-example.ts';

export const HERO = {
  name: 'Sai Prakash', role: 'Staff Design Engineer at JPMorgan Chase',
  title: 'I build tools that help people check AI’s work.',
  lede: 'I design the experience and engineer the software behind it.',
  proof: [
    ['90 to 20 min', 'for each loan document'],
    ['15+', 'GenAI projects use the dataset tool'],
    ['1,000+', 'designers have used my Figma plugin'],
  ],
} as const;

const [pay, keep] = passages;
export const CLAUSES = [
  { n: '4.1', before: 'The supplier sends one invoice for each delivery.', value: '', after: '' },
  { n: pay.clause, before: pay.before, value: `${pay.days} days`, after: pay.after },
  { n: keep.clause, before: keep.before, value: `${keep.days} days`, after: keep.after },
  { n: '4.4', before: 'The buyer may ask to see a delivery record at any time.', value: '', after: '' },
];

/* The sheet is 1 wide and TALL high, measured from its middle, with y going up. */
export const TALL = 1.32;
export type V2 = { x: number; y: number };
export type Curl = { nx: number; ny: number; d: number; r: number };
export const CORNER: V2 = { x: 0.5, y: -TALL / 2 };
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/** How far a point t past the fold has moved back towards it, on a roll of radius r. */
export const rolled = (t: number, r: number) => (t <= 0 ? 0 : t < Math.PI * r ? t - r * Math.sin(t / r) : 2 * t - Math.PI * r);
/** The roll that carries the corner of a sheet to where a hand has taken it. */
export function curlTo(to: V2): Curl {
  const dx = CORNER.x - to.x, dy = CORNER.y - to.y, far = Math.hypot(dx, dy);
  if (far < 1e-4) return { nx: 0.7071, ny: -0.7071, d: 9, r: 0.2 };
  const nx = dx / far, ny = dy / far, r = 0.24 - 0.13 * clamp(far / 0.7);
  let lo = 0, hi = far + Math.PI * r; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; rolled(m, r) < far ? (lo = m) : (hi = m); }
  return { nx, ny, r, d: CORNER.x * nx + CORNER.y * ny - lo };
}
/** Where a point on the flat sheet is once it is rolled. */
export function onCurl(p: V2, c: Curl) {
  const t = p.x * c.nx + p.y * c.ny - c.d, back = rolled(t, c.r);
  return { x: p.x - c.nx * back, y: p.y - c.ny * back, z: t <= 0 ? 0 : t < Math.PI * c.r ? c.r * (1 - Math.cos(t / c.r)) : 2 * c.r };
}

/* The check, second by second */
const ease = (t: number, a: number, b: number) => { const k = clamp((t - a) / (b - a)); return k * k * k * (k * (k * 6 - 15) + 10); };
export const LENGTH = 8.4;
export type Say = 'rest' | 'wrong' | 'right' | 'done';
export function pose(t: number) {
  return {
    /** The hand takes the corner, then the sheets come apart and settle again. */
    peel: ease(t, 0, 0.75) * (1 - ease(t, 0.55, 1.4)), open: ease(t, 0.5, 1.6) - ease(t, 6.6, 7.8),
    wrong: ease(t, 1.1, 1.5) - ease(t, 3.2, 3.5), free: t > 3.2 && t <= 3.5, move: ease(t, 3.5, 4.35), right: ease(t, 4.25, 4.6),
    strike: ease(t, 4.5, 4.9), slip: ease(t, 4.6, 5.5), print: ease(t, 7.8, 8.1), clear: ease(t, 6.8, 7.8),
    say: (t <= 0 ? 'rest' : t < 3.4 ? 'wrong' : t < 7.8 ? 'right' : 'done') as Say,
  };
}
export const SAYS: Record<Say, string> = {
  rest: 'An AI read this agreement and gave an answer.',
  wrong: 'It took 60 days from clause 4.3. That is how long delivery records are kept.',
  right: 'Payment is in clause 4.2, and it is 30 days.',
  done: 'I built the tool that lets reviewers catch this before a wrong answer joins a golden dataset.',
};
