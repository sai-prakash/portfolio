import { F } from './painter';

/* Rice flour, let go between finger and thumb. A slow hand leaves a full, even line. A quick one throws it thin and wide.
   It only falls on open floor, away from the words, and only when a stroke is meant: small movements leave nothing.
   A hand that rests lets a small dot fall. A finger pressed down ploughs, and the flour gathers at the sides. */
const MOST = 30000, REST = 0.35;
type Box = { x0: number; y0: number; x1: number; y1: number };
export const nothing = (): Box => ({ x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9 });
const bell = () => (Math.random() + Math.random() + Math.random() - 1.5) * 0.82;

export function flour(words: (x: number, y: number) => number) {
  const a = new Float32Array(MOST * F); let count = 0, next = 0, owed = 0, still = 0, far = 0, going = 0, eager = false, rested = false;
  const hand = { x: 0, y: 0, vx: 0, vy: 0, there: false }, goal = { x: 0, y: 0 }, from = { x: 0, y: 0 }; let busy = nothing(), until = 0, young = nothing(), fade = 0;
  const grow = (b: Box, x: number, y: number, r: number) => { b.x0 = Math.min(b.x0, x - r); b.y0 = Math.min(b.y0, y - r); b.x1 = Math.max(b.x1, x + r); b.y1 = Math.max(b.y1, y + r); };
  const put = (x: number, y: number, vx: number, vy: number, now: number, size: number, born = now) => { if (words(x, y) > (eager ? 0.6 : 0.05 + Math.random() * 0.16)) return; a.set([x, y, vx, vy, now, size, Math.random(), born], next * F); next = (next + 1) % MOST; count = Math.min(MOST, count + 1); };
  /** Where a grain is now: thrown, then slowed by friction. */
  const where = (i: number, now: number, grip: number) => { const k = (1 - Math.exp(-grip * Math.max(0, now - a[i + 4]))) / grip; return [a[i] + a[i + 2] * k, a[i + 1] + a[i + 3] * k]; };
  /** Moves what a hand touches. Grains take some of its speed, and are pushed out to the side they lie on. */
  function push(x: number, y: number, vx: number, vy: number, R: number, force: number, now: number, grip: number) {
    const l = Math.hypot(vx, vy) || 1, nx = -vy / l, ny = vx / l; let hit = false;
    for (let i = 0; i < count * F; i += F) { if (Math.abs(a[i] - x) > R + 40 || Math.abs(a[i + 1] - y) > R + 40 || now - a[i + 7] < REST) continue; const [px, py] = where(i, now, grip), dx = px - x, dy = py - y, d = (dx * dx + dy * dy) / (R * R); if (d >= 1) continue; const k = (1 - d) * force * (0.6 + Math.random() * 0.8), side = dx * nx + dy * ny; a[i] = px; a[i + 1] = py; a[i + 2] = vx * k * 0.5 + nx * Math.sign(side || 1) * l * k * 0.55; a[i + 3] = vy * k * 0.5 + ny * Math.sign(side || 1) * l * k * 0.55; a[i + 4] = now; hit = true; }
    if (hit) { grow(busy, x, y, R + l * force / grip + 14); until = Math.max(until, now + 5 / grip); }
  }
  return {
    get count() { return count; }, data: a,
    /** Where the pointer is. The hand follows it with a little weight, which is what makes the line smooth. */
    to(x: number, y: number) { if (!hand.there || Math.hypot(x - hand.x, y - hand.y) > 420) { hand.x = x; hand.y = y; hand.vx = hand.vy = 0; hand.there = true; from.x = x; from.y = y; } goal.x = x; goal.y = y; },
    lift() { hand.there = false; going = 0; eager = false; },
    /** One moment of the hand. dust is how much the surface takes, and down is a finger pressed on it. */
    step(dt: number, now: number, dust: number, grip: number, down: boolean) {
      if (!hand.there) return false; const ox = hand.x, oy = hand.y, n = Math.max(1, Math.ceil(dt / 0.008)), h = dt / n; for (let i = 0; i < n; i++) { hand.vx += (380 * (goal.x - hand.x) - 39 * hand.vx) * h; hand.vy += (380 * (goal.y - hand.y) - 39 * hand.vy) * h; hand.x += hand.vx * h; hand.y += hand.vy * h; }
      const l = Math.hypot(hand.x - ox, hand.y - oy), v = Math.hypot(hand.vx, hand.vy), quick = Math.min(1, v / 1500); far += l; if (still > 0.7 || (!eager && words(hand.x, hand.y) > 0.2)) { going = eager ? 220 : 0; from.x = hand.x; from.y = hand.y; } going = Math.max(going, Math.hypot(hand.x - from.x, hand.y - from.y)); const meant = Math.min(1, Math.max(0, (going - 110) / 110));
      if (l > 0.05) {
        if (down) push(hand.x, hand.y, hand.vx, hand.vy, 21, 0.5, now, grip); else if (v > 520) push(hand.x, hand.y, hand.vx, hand.vy, 8, 0.12, now, grip);
        if (!down && dust > 0.02) { owed += l * (3.1 * (1 - quick) ** 1.6 + 0.16) * dust * meant; const wide = 1 + quick * 5.5, many = Math.min(260, Math.floor(owed)); owed -= many;
          for (let i = 0; i < many; i++) { const k = Math.random(), sx = bell() * wide, sy = bell() * wide; put(ox + (hand.x - ox) * k + sx, oy + (hand.y - oy) * k + sy, hand.vx * 0.11 * Math.random() + sx * v * 0.012, hand.vy * 0.11 * Math.random() + sy * v * 0.012, now, (eager ? 0.95 : 0.75) + Math.random() * 0.55); }
          if (many) { for (const b of [busy, young]) { grow(b, ox, oy, 26 + v * 0.05); grow(b, hand.x, hand.y, 26 + v * 0.05); } until = Math.max(until, now + 5 / grip); fade = now + 9.5; } }
        rested = false; still = 0;
      } else still += dt;
      // A hand that has come some way and now rests lets a dot fall
      if (!down && !rested && meant === 1 && dust > 0.02 && still > 0.22 && far > 140) { for (let i = 0; i < 9; i++) { const t = Math.random() * 6.283, r = Math.sqrt(Math.random()) * 4.2; put(hand.x + Math.cos(t) * r, hand.y + Math.sin(t) * r, 0, 0, now, 0.8 + Math.random() * 0.5); } for (const b of [busy, young]) grow(b, hand.x, hand.y, 14); until = Math.max(until, now + 0.3); fade = now + 9.5; if (still > 0.62) { rested = true; far = 0; } }
      return v > 2 || Math.hypot(goal.x - hand.x, goal.y - hand.y) > 0.4 || (!rested && far > 140 && dust > 0.02 && still < 1);
    },
    /** A press sends what is under it outwards, all round. */
    press(x: number, y: number, now: number, grip: number) { for (let i = 0; i < count * F; i += F) { const [px, py] = where(i, now, grip), dx = px - x, dy = py - y, d = Math.hypot(dx, dy); if (d > 34) continue; const k = (1 - d / 34) * (90 + Math.random() * 90); a[i] = px; a[i + 1] = py; a[i + 2] = dx / (d || 1) * k; a[i + 3] = dy / (d || 1) * k; a[i + 4] = now; } grow(busy, x, y, 60); until = Math.max(until, now + 5 / grip); },
    /** A pinch let go over one spot, like the dot a kolam starts from. It opens out a little as it lands. */
    pinch(x: number, y: number, now: number, dust: number, grip: number) { if (dust < 0.02) return; const was = eager; eager = true; for (let i = 0, n = Math.round(190 * dust); i < n; i++) { const t = Math.random() * 6.283, out = i < n * 0.93 ? Math.sqrt(Math.random()) * 7.5 : 7.5 + Math.random() * 9, k = 0.35 + Math.random() * 0.2; put(x + Math.cos(t) * out * k, y + Math.sin(t) * out * k, Math.cos(t) * out * (1 - k) * grip, Math.sin(t) * out * (1 - k) * grip, now, 0.9 + Math.random() * 0.55); } eager = was; for (const b of [busy, young]) grow(b, x, y, 30); until = Math.max(until, now + 5 / grip); fade = now + 9.5; },
    /** An old trail, as it looks after it has settled. */
    old(x0: number, y0: number, x1: number, y1: number, dust: number) { const n = Math.hypot(x1 - x0, y1 - y0) * 0.34 * dust; for (let i = 0; i < n; i++) { const k = Math.random(); put(x0 + (x1 - x0) * k + bell() * 1.6, y0 + (y1 - y0) * k + bell() * 1.6, 0, 0, -99, 0.75 + Math.random() * 0.5, -99); a[((next - 1 + MOST) % MOST) * F + 6] *= 0.12; } },
    /** What has to be drawn again, if anything: grains that are sliding, or a trail that is being carried off. */
    stir(now: number, slow: boolean): Box | null { const b = nothing(), add = (q: Box) => { b.x0 = Math.min(b.x0, q.x0); b.y0 = Math.min(b.y0, q.y0); b.x1 = Math.max(b.x1, q.x1); b.y1 = Math.max(b.y1, q.y1); }; if (busy.x1 > busy.x0) add(busy); if (slow && young.x1 > young.x0) add(young); if (now > until) busy = nothing(); if (now > fade) { if (young.x1 > young.x0) add(young); young = nothing(); } return b.x1 > b.x0 ? b : null; },
    sliding: (now: number) => now < until, fading: (now: number) => now < fade, clear() { count = next = 0; busy = nothing(); young = nothing(); hand.there = false; },
  };
}
