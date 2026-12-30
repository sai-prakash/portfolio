import { clamp, columns, face, letters, noise, type Point } from './bars';
import { palette } from '@/lib/palette';

/* The portrait has a nap too. Its lines comb the way they are stroked, warm to turmeric under the finger, and stand up again slowly. */
export function touchPortrait(box: HTMLElement, c: HTMLCanvasElement, words: string) {
  const x = c.getContext('2d')!, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let S = 0, D = 1, u = 0, pts: Point[] = [], atlas: ReturnType<typeof letters>, lean = new Float32Array(0), goal = new Float32Array(0), warm = new Float32Array(0), frame = 0, t0 = -1, last: { x: number; y: number } | null = null, wave = 0; const eye = { x: 0, y: 0 };
  const look = palette({ ink: 'ink', paper: 'paper', haldi: 'haldi' }, () => { pts = []; wake(); });
  const wake = () => { if (!frame && live) frame = requestAnimationFrame(draw); };
  const make = () => {
    const cols = columns(S, S > 420), dark = Number(/^rgb\((\d+)/.exec(look.now.paper)?.[1] ?? 255) < 90;
    pts = face(cols, words, dark); lean = new Float32Array(pts.length * 2); goal = new Float32Array(pts.length * 2); warm = new Float32Array(pts.length); u = Math.ceil(S / cols * 1.76 * 1.25 * D); atlas = letters(words, u, look.now.ink);
  };
  /** One stroke of the hand, from its last place to this one. */
  function comb(px: number, py: number, dx: number, dy: number, heat: number, R = S * 0.13) {
    const most = S * 0.045;
    pts.forEach((p, i) => {
      const a = p.x / 100 * S - px, b = p.y / 100 * S - py, d = (a * a + b * b) / (R * R); if (d >= 1) return;
      const k = (1 - d) * (1 - d) * (0.65 + noise(i) * 0.7), q = i * 2; // each line gives a little differently, like hair
      goal[q] = clamp(goal[q] + dx * k * 0.55 + a / R * k * S * 0.004, -most, most); goal[q + 1] = clamp(goal[q + 1] + dy * k * 0.3, -most * 0.4, most * 0.4); warm[i] = Math.min(1, warm[i] + k * heat);
    });
    wake();
  }
  const draw = (now: number) => {
    frame = 0; if (!S) return; if (!pts.length) make(); if (t0 < 0) t0 = still ? -1e6 : now;
    const { sheet, at } = atlas, z = u / D, gold: number[] = []; let busy = now - t0 < 1500, shade = -1;
    // Once the lines have arrived, one unseen hand passes over them
    if (!still && wave < 1 && now - t0 > 1700) { const e = wave, y = S * (0.2 + 0.5 * e), n = Math.min(1, wave + 0.018); comb(S * (0.12 + 0.76 * e), y, S * 0.02, S * 0.006, 0.1, S * 0.15); wave = n; }
    if (!still && wave < 1) busy = true;
    x.setTransform(D, 0, 0, D, 0, 0); x.clearRect(0, 0, S, S); x.fillStyle = look.now.ink;
    pts.forEach((p, i) => {
      const k = clamp((now - t0 - p.y * 7 - noise(i) * 160) / 520), e = 1 - (1 - k) ** 3; if (!e) return; const q = i * 2;
      lean[q] += (goal[q] - lean[q]) * 0.3; lean[q + 1] += (goal[q + 1] - lean[q + 1]) * 0.3; const back = 0.972 + noise(i + 5) * 0.012; goal[q] *= back; goal[q + 1] *= back; warm[i] *= 0.978;
      if (Math.abs(goal[q]) + Math.abs(goal[q + 1]) + Math.abs(lean[q]) > 0.12) busy = true; if (warm[i] > 0.03) { busy = true; gold.push(i); } else warm[i] = 0;
      const X = p.x / 100 * S - (1 - e) * S * 0.05 + lean[q] + eye.x * deep(p) * S, Y = p.y / 100 * S + lean[q + 1] + eye.y * deep(p) * S, a = Math.round((p.g ? 1 : p.a) * e * 20) / 20; if (a !== shade) x.globalAlpha = shade = a;
      if (p.g) x.drawImage(sheet, at.get(p.g)! * u, p.l * u, u, u, X - z / 2, Y - z / 2, z, z); else { const w = p.w / 100 * S, h = p.h / 100 * S; x.fillRect(X - w / 2, Y - h / 2, w, h); }
    });
    x.fillStyle = look.now.haldi; for (const i of gold) { const p = pts[i], w = p.w / 100 * S, h = Math.max(1.6, (p.g ? 0.35 : 1) * p.h / 100 * S), q = i * 2; x.globalAlpha = Math.min(1, warm[i] * 1.3); x.fillRect(p.x / 100 * S + lean[q] - w / 2, p.y / 100 * S + lean[q + 1] - h / 2, w, h); }
    x.globalAlpha = 1; if (busy) wake();
  };
  function deep(p: Point) { const a = (p.x - 50) / 26, b = (p.y - 45) / 34, n = (p.x - 50) / 8, m = (p.y - 50) / 11; return Math.exp(-(a * a + b * b)) * 0.05 + Math.exp(-(n * n + m * m)) * 0.016 - 0.014; }
  const stop = new AbortController(), listen = { signal: stop.signal }; let live = true;
  const spot = (e: PointerEvent) => { const o = c.getBoundingClientRect(); return { x: e.clientX - o.left, y: e.clientY - o.top }; };
  box.addEventListener('pointermove', (e) => { const p = spot(e); if (last && pts.length) comb(p.x, p.y, still ? 0 : p.x - last.x, still ? 0 : p.y - last.y, e.buttons ? 0.5 : 0.16); last = p; }, listen);
  box.addEventListener('pointerdown', (e) => { last = spot(e); if (pts.length) comb(last.x, last.y, 0, 0, 1, S * 0.1); }, listen);
  for (const n of ['pointerleave', 'pointercancel']) box.addEventListener(n, () => { last = null; }, listen);
  const size = new ResizeObserver(() => { const w = box.clientWidth; if (w === S || !w) return; S = w; D = Math.min(2, devicePixelRatio || 1); c.width = c.height = S * D; pts = []; wake(); }); size.observe(box);
  document.fonts?.ready.then(() => { pts = []; wake(); });
  return {
    /** The face turns a little towards the lamp. */
    turn: (vx: number, vy: number) => { if (still || Math.abs(vx - eye.x) + Math.abs(vy - eye.y) < 0.012) return; eye.x = vx; eye.y = vy; wake(); },
    points: () => ({ pts, S }),
    end: () => { live = false; stop.abort(); size.disconnect(); look.end(); cancelAnimationFrame(frame); },
  };
}
