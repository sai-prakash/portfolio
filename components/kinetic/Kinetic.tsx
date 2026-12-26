'use client';
import { useEffect, useRef, type ReactNode } from 'react';
import Link from 'next/link';
import type { Row } from '@/components/paper/Paper';
import { isDark } from '@/components/story/bars';
import { palette } from '@/lib/palette';
import { track } from '@/lib/visits';
import { COLS, LIGHT, RELIEF, ROWS } from './face';
import { ASPECT, LAMP, wall } from './engine';
import '@/components/paper/paper.css';
import './kinetic.css';

const KEY = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_', N = COLS * ROWS, W = 2 * ASPECT / COLS, H = 2 / ROWS, BLANK = 0.8, SHEET = [248 / 255, 237 / 255, 226 / 255];
const rgb = (c: string) => (c.match(/[\d.]+/g) ?? ['248', '237', '226']).slice(0, 3).map((v) => Number(v) / 255), clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/** A wall of blank paper. Every piece tilts to catch its own share of the light, and that is my face. Nothing is printed on it. */
export default function Kinetic({ children, rows, foot }: { children: ReactNode; rows: Row[]; foot: ReactNode }) {
  const box = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = box.current!, c = canvas.current!, still = matchMedia('(prefers-reduced-motion: reduce)').matches, at = new Float32Array(N * 4), tone = new Float32Array(N), pose = new Float32Array(N * 4);
    for (let i = 0; i < N; i++) { const r = Math.floor(i / COLS), k = i % COLS, x = (k + 0.5 + (r % 2 ? 0.25 : -0.25) - COLS / 2) * W, y = (ROWS / 2 - r - 0.5) * H; at.set([x, y, KEY.indexOf(RELIEF[i]) / 63 * 0.13, 0.955], i * 4); tone[i] = LIGHT[i] === '.' ? -1 : KEY.indexOf(LIGHT[i]) / 63; }
    const look = palette({ page: 'paper' }, () => wake()), draw = wall(c, at, [W / 2, H / 2, 0.006]);
    let S = 0, D = 1;
    if (!draw) { /* No 3D here: the same numbers, drawn as flat pieces. */
      const flat = () => { S = el.clientWidth; const g = c.getContext('2d'); if (!g || !S) return; c.width = S * 2; c.height = S * 2 / ASPECT; const dark = isDark(look.now.page), s = c.width / 2 / ASPECT; for (let i = 0; i < N; i++) { if (tone[i] < 0) continue; const v = clamp(0.12 + tone[i] * 1.05, 0, 1) * (dark ? 0.85 : 1); g.globalAlpha = clamp(Math.min((at[i * 4 + 1] + 0.97) / 0.35, (ASPECT - at[i * 4]) / 0.3), 0, 1); g.fillStyle = `rgb(${SHEET.map((q) => Math.round(q * v * 255)).join()})`; g.fillRect((at[i * 4] + ASPECT - W * 0.46) * s, (1 - at[i * 4 + 1] - H * 0.46) * s, W * 0.92 * s, H * 0.92 * s); } };
      const size = new ResizeObserver(flat); size.observe(el); return () => { size.disconnect(); look.end(); }; }
    const ax = new Float32Array(N), ay = new Float32Array(N), vx = new Float32Array(N), vy = new Float32Array(N), h = new Float32Array(N), hv = new Float32Array(N), gain = new Float32Array(N).fill(still ? 1 : 0), firm = Float32Array.from({ length: N }, (_, i) => 0.8 + 0.4 * Math.abs(Math.sin(i * 12.9898) * 43758.5453 % 1)), rest = LAMP[2] / Math.hypot(...LAMP) / BLANK;
    const bulb = [...LAMP], goal = [...LAMP], cam = [0, 0], eye = [0, 0]; let frame = 0, last = 0, clock = still ? 9 : -0.35, press = 0, hold = 0, px = 0, py = 0, seen = scrollY, late = 0, scale = 1;
    const fill = (k: number) => { c.width = Math.round(S * D * k); c.height = Math.round(S / ASPECT * D * k); };
    /* The angle at which a piece catches exactly the light it needs, wherever the lamp is. */
    const aim = (i: number, out: number[]) => { if (tone[i] < 0) { out[0] = out[1] = 0; return; } const x = bulb[0] - at[i * 4], y = bulb[1] - at[i * 4 + 1], z = bulb[2] - at[i * 4 + 2], d = Math.hypot(x, y, z), ux = x - 0.12, uy = y + 0.25, q = Math.hypot(ux, uy) + 1e-4, a = clamp(Math.acos(z / d) - Math.acos(clamp(tone[i] * rest, 0.03, 0.995)), -1.15, 0.95); out[0] = ux / q * a; out[1] = uy / q * a; };
    const to = [0, 0], want = new Float32Array(N * 2), aims = () => { for (let i = 0; i < N; i++) { aim(i, to); const near = press > 0.01 ? 1 - press * Math.exp(-((at[i * 4] - px) ** 2 + (at[i * 4 + 1] - py) ** 2) / 0.05) : 1; want[i * 2] = to[0] * near; want[i * 2 + 1] = to[1] * near; } };
    const step = (dt: number) => {
      let move = 0; press += (hold - press) * (1 - Math.exp(-dt * 14)); clock += dt;
      for (let i = 0; i < N; i++) { const k = i % COLS, x = at[i * 4], y = at[i * 4 + 1], sum = (k ? h[i - 1] : 0) + (k < COLS - 1 ? h[i + 1] : 0) + (i >= COLS ? h[i - COLS] : 0) + (i < N - COLS ? h[i + COLS] : 0) - 4 * h[i]; let f = 3000 * sum - 14 * h[i] - 2.6 * hv[i]; if (press > 0.01) { const d = ((x - px) ** 2 + (y - py) ** 2) / 0.045; if (d < 6) f += (-0.17 * press - h[i]) * Math.exp(-d) * 900; } hv[i] += f * dt; }
      for (let i = 0; i < N; i++) h[i] += hv[i] * dt;
      for (let i = 0; i < N; i++) { const k = i % COLS, x = at[i * 4], y = at[i * 4 + 1];
        if (gain[i] < 1) { const wait = Math.hypot(x + 1.3, y - 1.1) * 0.42; if (clock > wait) { if (!gain[i]) hv[i] += 0.5; gain[i] = Math.min(1, gain[i] + dt * 3.2); } move = 1; }
        const sx = (k ? h[i - 1] : h[i]) - (k < COLS - 1 ? h[i + 1] : h[i]), sy = (i < N - COLS ? h[i + COLS] : h[i]) - (i >= COLS ? h[i - COLS] : h[i]), tx = want[i * 2] * gain[i] + clamp(sx * 26, -1.1, 1.1), ty = want[i * 2 + 1] * gain[i] + clamp(sy * 26, -1.1, 1.1), s = 150 * firm[i], b = 11.5;
        vx[i] += (s * (tx - ax[i]) - b * vx[i]) * dt; vy[i] += (s * (ty - ay[i]) - b * vy[i]) * dt; ax[i] += vx[i] * dt; ay[i] += vy[i] * dt; move = Math.max(move, Math.abs(vx[i]), Math.abs(vy[i]), Math.abs(hv[i]) * 6); }
      return move; };
    const paint = () => { for (let i = 0; i < N; i++) { pose[i * 4] = ax[i]; pose[i * 4 + 1] = ay[i]; pose[i * 4 + 2] = clamp(h[i], -0.16, 0.2); } const page = rgb(look.now.page), night = isDark(look.now.page); draw(pose, { bulb, sheet: night ? SHEET : page, night, yaw: cam[0], pitch: cam[1] }); };
    const tick = (now: number) => {
      frame = 0; const dt = Math.min(0.034, (now - last) / 1000 || 0.016), n = Math.max(1, Math.ceil(dt * 119)), e = 1 - Math.exp(-dt * 5); last = now; let far = 0; for (let j = 0; j < 3; j++) { bulb[j] += (goal[j] - bulb[j]) * e; far += Math.abs(goal[j] - bulb[j]); } for (let j = 0; j < 2; j++) { cam[j] += (eye[j] - cam[j]) * e; far += Math.abs(eye[j] - cam[j]); }
      aims(); let move = 0; for (let j = 0; j < n; j++) move = step(dt / n);
      late = dt > 0.028 ? late + 1 : Math.max(0, late - 0.5); if (late > 8 && scale === 1) fill(scale = 0.62); const busy = move > 0.012 || far > 0.004 || hold > 0 || clock < 2; if (!busy && scale < 1) { fill(scale = 1); late = 4; }
      paint(); if (busy) wake(); };
    const wake = () => { if (frame || document.hidden || !S) return; if (still) { for (let i = 0; i < N; i++) { aim(i, to); ax[i] = to[0]; ay[i] = to[1]; } return paint(); } if (performance.now() - last > 100) last = 0; frame = requestAnimationFrame(tick); };
    const size = new ResizeObserver(() => { const w = el.clientWidth; if (!w || w === S) return; S = w; D = Math.min(2.5, devicePixelRatio || 1); fill(1); wake(); }); size.observe(el);
    const where = (e: PointerEvent) => { const o = el.getBoundingClientRect(); px = ((e.clientX - o.left) / o.width * 2 - 1) * ASPECT; py = 1 - (e.clientY - o.top) / o.height * 2; goal[0] = px * 2.1; goal[1] = py * 2.1 + 0.5; goal[2] = 2.7; eye[0] = px * -0.11; eye[1] = py * -0.09; };
    let id = -1, told = false; const down = (e: PointerEvent) => { if (e.button || still) return; id = e.pointerId; where(e); hold = 1; if (!told) { told = true; track('wall_touched', {}); } wake(); }, move = (e: PointerEvent) => { if (still || (e.pointerType !== 'mouse' && id !== e.pointerId)) return; where(e); if (id < 0) hold = 0.45; wake(); }, home = () => { goal.splice(0, 3, ...LAMP); eye[0] = eye[1] = 0; hold = 0; wake(); }, up = (e: PointerEvent) => { if (id !== e.pointerId) return; id = -1; if (e.pointerType === 'mouse') { hold = 0.45; wake(); } else home(); }, leave = () => { if (id < 0) home(); };
    /* Scrolling moves the lamp, so the wall answers a thumb that never touches it. */
    let calm = 0; const scroll = () => { const by = scrollY - seen; seen = scrollY; if (still || id >= 0) return; goal[1] = clamp(goal[1] - by * 0.02, -2.2, 3.4); goal[0] = clamp(goal[0] + by * 0.012, -2.4, 2.4); clearTimeout(calm); calm = window.setTimeout(home, 160); wake(); };
    el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('pointerleave', leave); addEventListener('scroll', scroll, { passive: true }); document.addEventListener('visibilitychange', wake);
    return () => { cancelAnimationFrame(frame); clearTimeout(calm); size.disconnect(); look.end(); el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); el.removeEventListener('pointerleave', leave); removeEventListener('scroll', scroll); document.removeEventListener('visibilitychange', wake); };
  }, []);
  return (
    <section className="paper kinetic" aria-label="Who I am and what I build">
      <div className="paper-top">{children}</div>
      <div className="paper-me" ref={box}><canvas ref={canvas} role="img" aria-label="A portrait of Sai Prakash. Thousands of blank paper pieces tilt in the light to make it." /></div>
      <ul className="paper-rows">{rows.map((r) => <li key={r.href}><Link href={r.href}><span><strong>{r.name}</strong><small>{r.result}</small></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 18L18 6M8 6h10v10" /></svg></Link></li>)}</ul>
      <div className="paper-foot">{foot}</div>
    </section>
  );
}
