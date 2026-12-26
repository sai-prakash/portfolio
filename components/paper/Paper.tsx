'use client';
import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { isDark } from '@/components/story/bars';
import { palette } from '@/lib/palette';
import { track } from '@/lib/visits';
import { ASPECT, figure, layout, scales } from './engine';
import './paper.css';

export type Row = { href: string; name: string; result: string; art: string; alt: string };
const rgb = (c: string) => (c.match(/[\d.]+/g) ?? ['248', '237', '226']).slice(0, 3).map((v) => Number(v) / 255), clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v)), HALF = Math.PI, SHEET = [248 / 255, 237 / 255, 226 / 255];

/** I am made of paper scales. Touch them and they lift. Choose something I built and they turn into it. */
export default function Paper({ children, rows, foot }: { children: ReactNode; rows: Row[]; foot: ReactNode }) {
  const box = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), turn = useRef<(n: number, x?: number, y?: number) => void>(() => {}), router = useRouter();
  const [on, setOn] = useState(0), [ready, setReady] = useState(false), [flat, setFlat] = useState(false), back = useRef(0);
  useEffect(() => {
    const el = box.current!, c = canvas.current!, map = layout(), n = map.n, engine = scales(c, map), still = matchMedia('(prefers-reduced-motion: reduce)').matches; if (!engine) { setFlat(true); return; }
    const state = new Float32Array(n * 4), lift = new Float32Array(n), liftV = new Float32Array(n), ang = new Float32Array(n), angV = new Float32Array(n), away = new Float32Array(n).fill(still ? 0 : 1), wait = new Float32Array(n), soft = new Float32Array(n);
    /* The face hardly moves, so it stays a face. The hair, the shoulder and the papers move most. */
    for (let i = 0; i < n; i++) { const x = map.c[i * 2], y = map.c[i * 2 + 1], f = Math.hypot((x + 0.30) / 0.52, (y - 0.12) / 0.66), tip = clamp((x + 0.15) / 0.9); soft[i] = clamp((f - 0.75) / 0.5) * (0.45 + 0.55 * tip) + 0.05; }
    let S = 0, D = 1, frame = 0, last = 0, K = 0, near = 0, goal = 0, px = 0, py = 0, vx = 0, tx = 0, ty = 0, gx = 0, gy = 0, gust = 0, breeze = -9, seen = scrollY, late = 0, scale = 1, came = still; const shown = new Map<number, number>([[0, 0]]), look = palette({ page: 'paper' }, () => wake());
    const has: Uint8Array[] = [], carry = (a: number, b: number) => { for (let i = 0; i < n; i++) map.w[i * 4 + 3] = has[a]?.[i] || has[b]?.[i] ? 1 : 0; engine.solid(map.w); };
    const side = (k: number) => shown.get(k) ?? 0, fill = (k: number) => { c.width = Math.round(S * D * k); c.height = Math.round(S / ASPECT * D * k); };
    const place = () => { for (let i = 0; i < n; i++) { state[i * 4] = lift[i]; state[i * 4 + 1] = ang[i]; state[i * 4 + 2] = away[i] ** 1.5; state[i * 4 + 3] = clamp((1 - away[i]) * 3.2); } const page = rgb(look.now.page), dark = isDark(look.now.page); engine.draw(state, side(K % 2 === 0 ? K : K - 1), side(K % 2 === 0 ? (shown.has(K + 1) ? K + 1 : K - 1) : K), { paper: dark ? SHEET : page, page, lamp: dark, yaw: tx, pitch: ty }); };
    const tick = (now: number) => {
      frame = 0; const dt = Math.min(0.032, (now - last) / 1000 || 0.016); last = now; let busy = false; const e = 1 - Math.exp(-dt * 8); near += (goal - near) * e; tx += (gx - tx) * e; ty += (gy - ty) * e; gust *= Math.exp(-dt * 3.2); vx *= Math.exp(-dt * 6);
      if (breeze > -9) { breeze += dt * 2.1; if (breeze > 2.4) breeze = -9; busy = true; }
      let landed = true;
      for (let i = 0; i < n; i++) {
        const x = map.c[i * 2] + 0.037, y = map.c[i * 2 + 1] - 0.05; if (now < wait[i]) { busy = true; if (away[i] > 0) landed = false; continue; }
        if (away[i] > 0) { away[i] = Math.max(0, away[i] - dt * (0.35 + away[i] * 2.1)); landed = false; busy = true; if (away[i] === 0) liftV[i] += 3.4 * soft[i]; }
        let up = away[i] * 1.1; if (near > 0.004) { const d = Math.hypot(x - px, y - py); up += near * Math.exp(-((d / 0.25) ** 2)) * (0.95 + Math.min(0.5, Math.abs(vx))) * soft[i]; }
        if (gust) up += Math.abs(gust) * soft[i] * (0.6 + 0.4 * Math.sin(y * 9 + x * 5)); if (breeze > -9) up += 0.62 * soft[i] * Math.exp(-(((x + y * 0.35 - (1.5 - breeze * 1.3)) / 0.22) ** 2));
        liftV[i] += (170 * (up - lift[i]) - 15 * liftV[i]) * dt; lift[i] = Math.max(0, lift[i] + liftV[i] * dt); angV[i] += (52 * (K * HALF - ang[i]) - 11.2 * angV[i]) * dt; ang[i] += angV[i] * dt;
        if (Math.abs(up - lift[i]) > 0.002 || Math.abs(liftV[i]) > 0.01 || Math.abs(K * HALF - ang[i]) > 0.001 || Math.abs(angV[i]) > 0.005) busy = true; else { lift[i] = up < 0.002 ? 0 : up; ang[i] = K * HALF; angV[i] = liftV[i] = 0; }
      }
      if (landed && !came) { came = true; breeze = 0; busy = true; } if (Math.abs(goal - near) + Math.abs(gx - tx) + Math.abs(gy - ty) > 0.002 || Math.abs(gust) > 0.004) busy = true; else gust = 0;
      late = dt > 0.027 ? late + 1 : Math.max(0, late - 0.5); if (busy && late > 7 && scale === 1) fill(scale = 0.6); if (!busy && scale < 1) { fill(scale = 1); late = 4; }
      place(); if (busy) wake();
    };
    const wake = () => { if (!frame && !document.hidden && S) { if (performance.now() - last > 100) last = 0; frame = requestAnimationFrame(tick); } };
    turn.current = (to, x = 0.9, y = -0.6) => { if (to === side(K)) return; carry(side(K), to); K += 1; shown.set(K, to); setOn(to); if (still) { ang.fill(K * HALF); return place(); } const now = performance.now(); for (let i = 0; i < n; i++) wait[i] = Math.max(away[i] > 0 ? wait[i] : 0, now + Math.hypot(map.c[i * 2] - x, map.c[i * 2 + 1] - y) * 210 + map.w[i * 4] * 70); wake(); };
    const files = ['/paper/me', ...rows.map((r) => r.art)], load = (k: number) => new Promise<void>((done) => { const m = new Image(); m.decoding = 'async'; m.onload = () => { engine.paint(k, m); has[k] = figure(m, map); if (k === side(K)) carry(k, k); done(); }; m.onerror = () => done(); m.src = k ? `${files[k]}.webp` : `${files[0]}${S * D > 1300 ? '' : '-s'}.webp`; });
    const size = new ResizeObserver(() => { const w = el.clientWidth; if (!w || w === S) return; const first = !S; S = w; D = Math.min(2.5, devicePixelRatio || 1); fill(1); if (!first) return wake();
      void load(0).then(() => { const now = performance.now(); /* The pieces blow in from the papers on the right and settle from the face outwards. */ for (let i = 0; i < n; i++) wait[i] = now + 120 + Math.hypot(map.c[i * 2] + 0.35, map.c[i * 2 + 1] - 0.1) * 520 + map.w[i * 4] * 160; setReady(true); if (still) place(); else wake(); for (let k = 1; k < files.length; k++) void load(k); }); }); size.observe(el);
    const where = (e: PointerEvent) => { const o = el.getBoundingClientRect(), x = ((e.clientX - o.left) / o.width * 2 - 1) * ASPECT, y = 1 - (e.clientY - o.top) / o.height * 2; vx += (x - px) * 1.5; px = x; py = y + (e.pointerType === 'mouse' ? 0 : 0.17); return o; };
    let id = -1, x0 = 0, y0 = 0; const down = (e: PointerEvent) => { if (e.button || still) return; id = e.pointerId; x0 = e.clientX; y0 = e.clientY; where(e); goal = 1.15; wake(); }, move = (e: PointerEvent) => { if (still) return; const o = where(e); if (e.pointerType === 'mouse') { goal = 0.9; gx = ((e.clientX - o.left) / o.width - 0.5) * -0.35; gy = ((e.clientY - o.top) / o.height - 0.5) * 0.25; } wake(); };
    const up = (e: PointerEvent) => { if (e.pointerId !== id) return; id = -1; if (e.pointerType !== 'mouse') goal = 0; const dx = e.clientX - x0, tap = Math.hypot(dx, e.clientY - y0) < 8; if (e.type === 'pointerup' && (tap || Math.abs(dx) > 46)) { const to = (side(K) + (dx < -46 ? files.length - 1 : 1)) % files.length; track('paper_turned', { to: files[to] }); turn.current(to, px, py); } wake(); }, leave = () => { goal = gx = gy = 0; wake(); };
    const scroll = () => { const by = scrollY - seen; seen = scrollY; if (still) return; gust = clamp(gust + by * 0.012, -0.8, 0.8); wake(); };
    el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('pointerleave', leave); addEventListener('scroll', scroll, { passive: true }); document.addEventListener('visibilitychange', wake);
    return () => { cancelAnimationFrame(frame); size.disconnect(); look.end(); el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); el.removeEventListener('pointerleave', leave); removeEventListener('scroll', scroll); document.removeEventListener('visibilitychange', wake); };
  }, [rows]);
  /* A press turns me into the project first, then opens it. New tabs and reduced motion go straight there. */
  const open = (e: MouseEvent, k: number, href: string) => { track('paper_opened', { to: href }); if (e.metaKey || e.ctrlKey || e.shiftKey || e.button || !ready || matchMedia('(prefers-reduced-motion: reduce)').matches || on === k) return; e.preventDefault(); clearTimeout(back.current); turn.current(k); setTimeout(() => router.push(href), 780); };
  const go = (k: number) => { if (flat) setOn(k); else turn.current(k); }, peek = (k: number) => { clearTimeout(back.current); go(k); }, home = () => { clearTimeout(back.current); back.current = window.setTimeout(() => go(0), 500); };
  return (
    <section className="paper" aria-label="Who I am and what I build">
      <div className="paper-top">{children}</div>
      <div className="paper-me" ref={box} data-flat={flat || undefined}><link rel="preload" as="image" href="/paper/me-s.webp" media="(max-width: 520px)" /><noscript><img src="/paper/me-s.webp" alt="" width={1240} height={1094} /></noscript>{flat && <img src={`${on ? rows[on - 1].art : '/paper/me-s'}.webp`} alt="" width={1240} height={1094} />}<canvas ref={canvas} role="img" aria-label={on ? rows[on - 1].alt : 'A portrait of Sai Prakash made of paper scales. At his shoulder they turn into pages of an agreement.'} /></div>
      <ul className="paper-rows" onPointerLeave={(e) => { if (e.pointerType === 'mouse') home(); }}>{rows.map((r, i) => <li key={r.href} data-on={on === i + 1 || undefined}><Link href={r.href} onPointerEnter={(e) => { if (e.pointerType === 'mouse') peek(i + 1); }} onFocus={(e) => { if (e.currentTarget.matches(':focus-visible')) peek(i + 1); }} onClick={(e) => open(e, i + 1, r.href)}><i aria-hidden="true" /><span><strong>{r.name}</strong><small>{r.result}</small></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 18L18 6M8 6h10v10" /></svg></Link></li>)}</ul>
      <div className="paper-foot">{foot}</div>
    </section>
  );
}
