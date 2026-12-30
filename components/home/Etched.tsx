'use client';
import { useEffect, useRef } from 'react';
import type { ReviewStage } from '@/lib/review-example';

type Box = { x: number; y: number; w: number; h: number };
const ROWS = 54, POINTS = 72, clamp = (v: number) => Math.max(0, Math.min(1, v)), ease = (t: number) => t < 0.5 ? 4 * t * t * t : 1 - (2 - 2 * t) ** 3 / 2, soft = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); }, mix = (a: number, b: number, t: number) => a + (b - a) * t;
/* The hills, on a sheet of 600 by 270. */
const hill = (t: number, u: number) => 155 + t * 220 + (Math.sin(7 * u + 1.65 * t + 0.6) * 42 + Math.cos(12 * u - 1.85 * t) * 18 - 39 * Math.exp(-((u - 0.68) ** 2) * 40)) * (1 - 0.38 * t);

/** The engraved lines gather into the words of the agreement, and the sun becomes the mark on the answer. Every position comes from the clock, so nothing can shake. */
export default function Etched({ stage }: { stage: ReviewStage }) {
  const canvas = useRef<HTMLCanvasElement>(null), show = useRef<(s: ReviewStage) => void>(() => {});
  useEffect(() => {
    const c = canvas.current!, g = c.getContext('2d'), sheet = c.closest<HTMLElement>('.proof-stage')!, words = sheet.querySelector<HTMLElement>('.proof-clauses')!; if (!g) { sheet.dataset.plain = ''; return; }
    const css = getComputedStyle(sheet), gold = css.getPropertyValue('--haldi').trim(), ink = css.getPropertyValue('--sheet-ink').trim(), still = matchMedia('(prefers-reduced-motion: reduce)');
    let W = 0, H = 0, D = 1, frame = 0, lines: Box[] = [], marks: Box[] = [];
    const track = (at: number, time: number) => { let from = at, to = at, start = 0; return { get: (now: number) => from + (to - from) * ease(clamp((now - start) / time)), go(v: number, now: number, jump: boolean) { from = jump ? v : this.get(now); to = v; start = now; }, done: (now: number) => from === to || now - start >= time }; };
    const open = track(0, 820), right = track(0, 520), rise = track(still.matches ? 1 : 0, 1100), all = [open, right, rise];
    const measure = () => {
      const o = sheet.getBoundingClientRect(); W = o.width; H = o.height; D = Math.min(3, devicePixelRatio || 1); const w = Math.round(W * D), h = Math.round(H * D); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
      const box = (r: DOMRect) => ({ x: r.left - o.left, y: r.top - o.top, w: r.width, h: r.height }); marks = [...words.querySelectorAll('mark')].map((m) => box(m.getBoundingClientRect()));
      lines = []; for (const s of words.querySelectorAll('.words')) { const text = document.createRange(); text.selectNodeContents(s); for (const r of text.getClientRects()) { const b = box(r), l = lines.find((q) => Math.abs(q.y - b.y) < b.h * 0.6); if (l) { const e = Math.max(l.x + l.w, b.x + b.w); l.x = Math.min(l.x, b.x); l.w = e - l.x; } else lines.push(b); } } };
    const paint = (now: number) => {
      frame = 0; if (!W || !lines.length || marks.length < 2) return; const k = open.get(now), n = soft(0, 0.82, k), a = right.get(now), up = rise.get(now), sx = W / 600, sy = H / 270; g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H);
      /* The one yellow thing: sun, then wrong answer, then right answer. */
      const m = { x: mix(marks[1].x, marks[0].x, a), y: mix(marks[1].y, marks[0].y, a), w: mix(marks[1].w, marks[0].w, a), h: mix(marks[1].h, marks[0].h, a) }, R = 68 * sx, hw = mix(R, m.w / 2 + 2, k), hh = mix(R, m.h / 2, k), x = mix(450 * sx, m.x + m.w / 2, k), y = mix(83 * sy + (1 - up) * R * 1.5, m.y + m.h / 2, k);
      const sun = (alpha: number) => { g.globalAlpha = alpha; g.fillStyle = gold; g.beginPath(); g.roundRect(x - hw, y - hh, hw * 2, hh * 2, mix(Math.min(hw, hh), 2, k)); g.fill(); g.globalAlpha = 1; }; sun(1);
      if (k < 1) for (let i = 0; i < ROWS; i++) {
        const t = i / (ROWS - 1), row = lines[Math.min(lines.length - 1, Math.floor(t * lines.length))], part = (t * lines.length) % 1; g.beginPath();
        for (let j = 0; j <= POINTS; j++) { const u = j / POINTS, px = mix(u * W, row.x + u * row.w, n), py = mix(hill(t, u) * sy, row.y + row.h * (0.3 + 0.45 * part), n); if (j) g.lineTo(px, py); else g.moveTo(px, py); }
        if (!i) { g.save(); g.lineTo(W, H * 1.2); g.lineTo(0, H * 1.2); g.globalAlpha = 1 - soft(0, 0.3, k); g.fillStyle = '#fff'; g.fill(); g.restore(); sun(soft(0, 0.3, k)); g.beginPath(); for (let j = 0; j <= POINTS; j++) { const u = j / POINTS, px = mix(u * W, row.x + u * row.w, n), py = mix(hill(t, u) * sy, row.y + row.h * 0.3, n); if (j) g.lineTo(px, py); else g.moveTo(px, py); } }
        g.strokeStyle = ink; g.globalAlpha = 1 - soft(0.82, 1, k); g.lineWidth = mix(i < 13 ? 1.7 : i < 30 ? 1.15 : 0.8, 0.7, k) * Math.max(0.72, sx); g.stroke(); g.globalAlpha = 1; }
      words.style.opacity = String(soft(0.84, 1, k)); if (all.some((q) => !q.done(now))) wake(); };
    const wake = () => { if (!frame) frame = requestAnimationFrame(paint); };
    show.current = (s) => { const now = performance.now(), jump = still.matches; measure(); open.go(s === 'proposed' ? 0 : 1, now, jump); right.go(s === 'corrected' ? 1 : 0, now, jump); wake(); };
    const size = new ResizeObserver(() => { measure(); wake(); }); size.observe(sheet); void document.fonts?.ready.then(() => { measure(); wake(); }); rise.go(1, performance.now(), still.matches); wake();
    return () => { cancelAnimationFrame(frame); size.disconnect(); };
  }, []);
  useEffect(() => { show.current(stage); }, [stage]);
  return <canvas ref={canvas} aria-hidden="true" />;
}
