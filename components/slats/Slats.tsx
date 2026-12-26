'use client';
import { useEffect, useRef, useState, type KeyboardEvent as Key, type ReactNode } from 'react';
import { isDark } from '@/components/story/bars';
import { palette } from '@/lib/palette';
import { track } from '@/lib/visits';
import { RATIO, blind, type Slat } from './engine';
import './slats.css';

export type Side = { id: string; name: string; alt: string; plate: string; body: ReactNode };
const rgb = (c: string) => (c.match(/[\d.]+/g) ?? ['255', '215', '80']).slice(0, 3).map((v) => Number(v) / 255), clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v)), HALF = Math.PI, N = 17, step = 1 / N, STOCK = [0.975, 0.945, 0.89];
/* At rest no two slats sit quite the same. On my portrait two of them stay ajar, so you can see there is another side. */
const own = (i: number, k: number) => { const v = Math.sin(i * 91.7 + k * 17.3) * 43758.5; return (v - Math.floor(v)) * 2 - 1; }, AJAR: Record<number, number> = { 13: -0.62, 14: -0.34 };

/** My portrait is a blind. Choose something I built and the slats turn from me to the work. */
export default function Slats({ title, sides }: { title: ReactNode; sides: Side[] }) {
  const [on, setOn] = useState(0), box = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), rail = useRef<HTMLDivElement>(null), turn = useRef<(n: number, y?: number) => void>(() => {});
  const count = sides.length;
  useEffect(() => {
    const el = box.current!, c = canvas.current!, still = matchMedia('(prefers-reduced-motion: reduce)').matches, engine = blind(c), flat = engine ? null : c.getContext('2d');
    let S = 0, D = 1, padX = 0, padY = 0, frame = 0, last = 0, K = 0, live = 0, near = 0, nearGoal = 0, py = 0, tx = 0, ty = 0, gx = 0, gy = 0, gust = 0, seen = scrollY, drag = 0, ready = false, peek = still ? 1 : 0, scale = 1, late = 0;
    let ang = Array.from({ length: N }, () => 0), vel = ang.map(() => 0), wait = ang.map(() => 0); const seq = new Map<number, number>([[0, 0]]), art: HTMLImageElement[] = [];
    const look = palette({ paper: 'paper', mark: 'haldi' }, () => wake());
    const load = (n: number) => new Promise<void>((done) => { const m = new Image(); m.decoding = 'async'; m.onload = () => { art[n] = m; engine?.paint(n, m); wake(); if (!engine) place(); done(); }; m.onerror = () => done(); m.src = sides[n].plate; });
    const mod = (v: number) => ((v % count) + count) % count, side = (k: number) => seq.get(k) ?? 0;
    const place = () => {
      if (!engine) { flat?.setTransform(1, 0, 0, 1, 0, 0); flat?.clearRect(0, 0, c.width, c.height); if (art[side(K)] && flat) { flat.fillStyle = 'rgb(244 236 221)'; flat.fillRect(padX * D, padY * D, S * D, S * RATIO * D); flat.globalCompositeOperation = 'multiply'; flat.drawImage(art[side(K)], padX * D, padY * D, S * D, S * RATIO * D); flat.globalCompositeOperation = 'source-over'; } return; }
      const o = el.getBoundingClientRect(), slats: Slat[] = [];
      for (let i = 0; i < N; i++) {
        const y = (i + 0.5) * step; let more = 0;
        if (!still) {
          if (near > 0.003) more -= 0.42 * near * Math.exp(-(((y - py) / 0.13) ** 2));
          /* Scrolling is wind. Near the top of the screen the slats close, one after another. */
          more += gust * Math.sin(y * 7 + 1) * 0.5 + gust * 0.5; const gone = clamp((74 - (o.top + y * o.height)) / 90, 0, 1); if (o.top < 0) more += gone * 1.35;
        }
        const flatness = Math.abs(Math.cos(ang[i])) ** 6, me = side(Math.round(ang[i] / HALF)) === 0 ? 1 : 0; more += flatness * (0.045 + own(i, 1) * 0.022 + (AJAR[i] ?? 0) * me * peek);
        const a = ang[i] + more, lo = Math.floor(a / HALF), even = lo % 2 === 0 ? lo : lo + 1, odd = lo % 2 === 0 ? lo + 1 : lo; slats.push({ angle: a, lift: own(i, 2) * 0.006, front: side(even), back: side(odd) });
      }
      engine.draw(slats, { yaw: (still ? 0.13 : 0.13 + tx), pitch: 0.03 + ty, fit: [(S + 2 * padX) / S, (S * RATIO + 2 * padY) / S], edge: rgb(look.now.mark), stock: STOCK, dark: isDark(look.now.paper) });
    };
    const tick = (now: number) => {
      frame = 0; if (!ready) return; const dt = Math.min(0.032, (now - last) / 1000 || 0.016); last = now; let busy = false;
      const goal = (K + drag) * HALF; if (live) peek = 0;
      for (let i = 0; i < N; i++) {
        if (now < wait[i]) { busy = true; continue; }
        const held = live ? 1 - Math.min(0.72, Math.abs((i + 0.5) * step - py) * 0.9) : 0, k = live ? 60 + 420 * held : 62, f = live ? 2 * Math.sqrt(k) : 10.6; vel[i] += (k * (goal - ang[i]) - f * vel[i]) * dt; ang[i] += vel[i] * dt;
        if (Math.abs(goal - ang[i]) > 0.0008 || Math.abs(vel[i]) > 0.004) busy = true; else { ang[i] = goal; vel[i] = 0; }
      }
      const e = 1 - Math.exp(-dt * 9); near += (nearGoal - near) * e; tx += (gx - tx) * e; ty += (gy - ty) * e; gust *= Math.exp(-dt * 5); if (!wait.some((v) => now < v) && !live && Math.abs(vel[N - 1]) < 0.5 && peek < 1) { peek = Math.min(1, peek + dt * 1.6); busy = true; } if (Math.abs(nearGoal - near) + Math.abs(gx - tx) + Math.abs(gy - ty) > 0.002 || Math.abs(gust) > 0.004) busy = true; else gust = 0;
      /* On a slow phone, move at a lower resolution and finish sharp. */
      late = dt > 0.027 ? late + 1 : Math.max(0, late - 0.5); if (busy && late > 7 && scale === 1) fill(scale = 0.6); if (!busy && scale < 1) { fill(scale = 1); late = 4; }
      place(); if (busy) wake();
    };
    const fill = (k: number) => { c.width = Math.round((S + 2 * padX) * D * k); c.height = Math.round((S * RATIO + 2 * padY) * D * k); };
    const wake = () => { if (!frame && !document.hidden) { if (performance.now() - last > 100) last = 0; frame = requestAnimationFrame(tick); } };
    /* The turn starts level with the finger and spreads up and down. */
    const spread = (from: number, pace: number) => { const now = performance.now(); wait = ang.map((_, i) => now + Math.abs((i + 0.5) * step - from) * pace); };
    const settle = (n: number, by: number, from = 0.3, pace = 820) => { K += by; if (by) seq.set(K, n); setOn(n); if (still || !engine) { ang = ang.map(() => K * HALF); vel = vel.map(() => 0); place(); } else { spread(from, pace); wake(); } };
    turn.current = (n, y) => { if (n === side(K)) return; track('slats_turned', { to: sides[n].id }); settle(n, n > side(K) ? 1 : -1, y ?? 0.3); };
    const size = new ResizeObserver(() => {
      const w = Math.round(el.clientWidth); if (!w || w === S) return; const first = !S; S = w; D = Math.min(2, devicePixelRatio || 1); padX = Math.round(S * 0.16); padY = Math.round(S * 0.14); c.style.inset = `${-padY}px ${-padX}px`; c.style.width = `${S + 2 * padX}px`; c.style.height = `${S * RATIO + 2 * padY}px`; fill(scale);
      ready = true; if (!first) return place();
      /* They arrive edge on, as yellow lines, and turn into a face. The other sides load after it. */
      if (!still && engine) ang = ang.map(() => -HALF / 2); place();
      void load(0).then(() => { if (!still && engine) { spread(0, 900); wait = wait.map((v) => v + 200); } wake(); for (let n = 1; n < count; n++) void load(n); });
    }); size.observe(el);
    let id = -1, x0 = 0, y0 = 0, far = 0;
    const where = (e: PointerEvent) => { const o = el.getBoundingClientRect(); py = clamp((e.clientY - o.top) / o.height, 0, 1); return o; };
    const down = (e: PointerEvent) => { if (e.button) return; id = e.pointerId; x0 = e.clientX; y0 = e.clientY; far = 0; where(e); nearGoal = 1; wake(); };
    const move = (e: PointerEvent) => {
      if (id < 0) { if (e.pointerType === 'mouse' && !still) { const o = where(e); nearGoal = 0.8; gx = ((e.clientX - o.left) / o.width - 0.5) * 0.3; gy = (py - 0.5) * 0.16; wake(); } return; }
      if (e.pointerId !== id) return; const dx = e.clientX - x0; far = Math.max(far, Math.hypot(dx, e.clientY - y0)); if (Math.abs(dx) < 7 && !live) return;
      if (!live) { live = 1; el.setPointerCapture(id); wait = wait.map(() => 0); } where(e); nearGoal = 0; drag = clamp(dx / (S * 0.62), -1, 1); if (drag) seq.set(K + Math.sign(drag), mod(side(K) + Math.sign(drag))); wake();
    };
    const up = (e: PointerEvent) => { if (e.pointerId !== id) return; id = -1; nearGoal = 0; const go = live && e.type !== 'pointercancel' && Math.abs(drag) > 0.22 ? Math.sign(drag) : 0; live = 0; drag = 0; if (go) { const n = mod(side(K) + go); track('slats_turned', { to: sides[n].id, by: 'hand' }); settle(n, go, py, 160); } else if (far < 7 && e.type === 'pointerup') { const n = mod(side(K) + 1); track('slats_turned', { to: sides[n].id, by: 'tap' }); settle(n, 1, py); } else wake(); };
    const leave = () => { if (id < 0) { nearGoal = gx = gy = 0; wake(); } };
    const scroll = () => { const by = scrollY - seen; seen = scrollY; if (still) return; gust = clamp(gust + by * 0.006, -0.42, 0.42); wake(); };
    const lost = (e: Event) => e.preventDefault();
    el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('pointerleave', leave); addEventListener('scroll', scroll, { passive: true }); document.addEventListener('visibilitychange', wake); c.addEventListener('webglcontextlost', lost);
    return () => { cancelAnimationFrame(frame); size.disconnect(); look.end(); el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); el.removeEventListener('pointerleave', leave); removeEventListener('scroll', scroll); document.removeEventListener('visibilitychange', wake); c.removeEventListener('webglcontextlost', lost); };
  }, [sides, count]);
  /* The yellow dot stands under the name of what you see. */
  useEffect(() => { const r = rail.current!, set = () => { const b = r.children[on] as HTMLElement; r.style.setProperty('--at', `${b.offsetLeft + b.offsetWidth / 2}px`); }; set(); const o = new ResizeObserver(set); o.observe(r); return () => o.disconnect(); }, [on]);
  const keys = (e: Key) => { const n = { ArrowRight: (on + 1) % count, ArrowLeft: (on + count - 1) % count, Home: 0, End: count - 1 }[e.key]; if (n === undefined) return; e.preventDefault(); turn.current(n); (rail.current!.children[n] as HTMLElement).focus(); };
  return (
    <section className="hero slats" aria-label="Who I am and what I build">
      <div>
        {title}
        <div className="slats-rail" role="tablist" aria-label="Me and my work" ref={rail} onKeyDown={keys}>{sides.map((s, i) => <button key={s.id} type="button" role="tab" id={`tab-${s.id}`} aria-selected={on === i} aria-controls={`side-${s.id}`} tabIndex={on === i ? 0 : -1} onClick={() => turn.current(i)}>{s.name}</button>)}</div>
        <div className="slats-says">{sides.map((s, i) => <div key={s.id} role="tabpanel" id={`side-${s.id}`} aria-labelledby={`tab-${s.id}`} data-on={on === i ? '' : undefined}>{s.body}</div>)}</div>
      </div>
      <div className="blind" ref={box}><canvas ref={canvas} role="img" aria-label={sides[on].alt} /></div>
    </section>
  );
}
