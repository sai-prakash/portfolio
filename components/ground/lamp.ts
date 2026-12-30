/* One lamp for the whole page, held in the visitor's hand. Each surface answers it as its own material:
   ink and wire sketches throw a shadow, buttons are keys that sink, sheets of paper lift at the corner you approach.
   Nothing runs once the hand is still. */
import { isDark } from './materials';
type Thing = { el: HTMLElement; tilt: number; reach: number; x: number; y: number; seen: boolean };
type Hand = (x: number, y: number, touch: boolean) => void;
/** Anything drawn on a canvas that also wants to know where the lamp is. */
export const HANDS = new Set<Hand>();
export function lamp() {
  const stop = new AbortController(), listen = { passive: true, signal: stop.signal };
  const still = matchMedia('(prefers-reduced-motion: reduce)'), at = { x: innerWidth * 0.28, y: innerHeight * 0.12 }, goal = { ...at }, things: Thing[] = []; let frame = 0, touch = false;
  const eye = new IntersectionObserver((es) => { for (const e of es) { const t = things.find((q) => q.el === e.target); if (t) t.seen = e.isIntersecting; } wake(); }, { rootMargin: '80px' });
  const hold = (select: string, tilt = 0, reach = 900) => document.querySelectorAll<HTMLElement>(select).forEach((el) => { things.push({ el, tilt, reach, x: 0, y: 0, seen: false }); el.classList.add('lit'); eye.observe(el); });
  const wake = () => { if (!frame) frame = requestAnimationFrame(move); };
  function move() {
    frame = 0; const by = isDark() ? 1 : 0.22, k = still.matches ? 1 : 0.16; at.x += (goal.x - at.x) * k; at.y += (goal.y - at.y) * k; const busy = Math.hypot(goal.x - at.x, goal.y - at.y) > 0.6;
    const boxes = things.filter((t) => t.seen).map((t) => ({ t, b: t.el.getBoundingClientRect() })); // read first, then write
    for (const { t, b } of boxes) {
      const dx = at.x - (b.left + b.width / 2), dy = at.y - (b.top + b.height / 2), c = (v: number, m: number) => Math.max(-m, Math.min(m, v)), x = c(dx / 420, 1), y = c(dy / 420, 1); if (Math.abs(x - t.x) + Math.abs(y - t.y) < 0.004) continue; t.x = x; t.y = y;
      const s = t.el.style; s.setProperty('--sx', `${(0.35 + (-x - 0.35) * by).toFixed(3)}`); s.setProperty('--sy', `${(0.8 + (-y - 0.8) * by).toFixed(3)}`);
      // Only a mouse tilts things. Under a thumb, a sheet that moves would slip away from the tap.
      if (t.tilt && !still.matches && !touch) { const near = Math.max(0, 1 - Math.hypot(dx, dy) / t.reach); s.setProperty('--tx', `${(-c(dy / (b.height / 2 + 60), 1) * t.tilt * near).toFixed(2)}deg`); s.setProperty('--ty', `${(c(dx / (b.width / 2 + 60), 1) * t.tilt * near).toFixed(2)}deg`); }
    }
    HANDS.forEach((f) => f(at.x, at.y, touch)); if (busy) wake();
  }
  const to = (x: number, y: number) => { if (still.matches) return; goal.x = x; goal.y = y; wake(); };
  addEventListener('pointerdown', (e) => { touch = e.pointerType === 'touch'; }, listen); addEventListener('pointermove', (e) => { touch = e.pointerType === 'touch'; to(e.clientX, e.clientY); }, listen); addEventListener('touchstart', (e) => { touch = true; to(e.touches[0].clientX, e.touches[0].clientY); }, listen);
  addEventListener('focusin', (e) => { const el = e.target as Element; if (!el.matches(':focus-visible')) return; const b = el.getBoundingClientRect(); to(b.left + b.width / 2, b.top + b.height / 2); }, listen);
  // With a thumb, the page moves under the lamp, so shadows swing as you scroll
  addEventListener('scroll', () => { if (touch) goal.x = innerWidth * (0.5 + 0.42 * Math.sin(scrollY / 260)); wake(); }, listen);
  return { hold, end: () => { stop.abort(); eye.disconnect(); cancelAnimationFrame(frame); } };
}
