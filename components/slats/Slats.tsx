'use client';
import { useEffect, useRef, useState, type KeyboardEvent as Key, type ReactNode } from 'react';
import { isDark } from '@/components/story/bars';
import { palette } from '@/lib/palette';
import { track } from '@/lib/visits';
import { blind, type Slat } from './engine';
import { picture, slatHeight } from './pictures';
import './slats.css';

export type Side = { id: string; name: string; alt: string; body: ReactNode };
const rgb = (c: string) => (c.match(/[\d.]+/g) ?? ['255', '215', '80']).slice(0, 3).map((v) => Number(v) / 255), clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v)), HALF = Math.PI;

/** My portrait is a blind. Choose something I built and the slats turn from me to the work. */
export default function Slats({ title, sides, words }: { title: ReactNode; sides: Side[]; words: string }) {
  const [on, setOn] = useState(0), box = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), rail = useRef<HTMLDivElement>(null), turn = useRef<(n: number, y?: number) => void>(() => {});
  const count = sides.length;
  useEffect(() => {
    const el = box.current!, c = canvas.current!, still = matchMedia('(prefers-reduced-motion: reduce)').matches, engine = blind(c), flat = engine ? null : c.getContext('2d');
    let S = 0, D = 1, pad = 0, step = 0.05, N = 0, frame = 0, last = 0, K = 0, live = 0, near = 0, nearGoal = 0, py = 0, tx = 0, ty = 0, gx = 0, gy = 0, gust = 0, seen = scrollY, drag = 0, ready = false;
    let ang: number[] = [], vel: number[] = [], wait: number[] = []; const seq = new Map<number, number>([[0, 0]]), art: HTMLCanvasElement[] = [];
    const look = palette({ ink: 'ink', soft: 'ink-2', paper: 'paper', card: 'card', line: 'line', mark: 'haldi', dark: 'sheet-ink' }, () => { paint(); wake(); });
    const paint = () => { if (!S) return; for (let n = 0; n < count; n++) { art[n] = picture(n, S, D, look.now, words); engine?.paint(n, art[n]); } };
    const mod = (v: number) => ((v % count) + count) % count, side = (k: number) => seq.get(k) ?? 0;
    const place = () => {
      if (!engine) { flat?.setTransform(1, 0, 0, 1, 0, 0); flat?.clearRect(0, 0, c.width, c.height); if (art[side(K)]) flat?.drawImage(art[side(K)], pad * D, pad * D); return; }
      const o = el.getBoundingClientRect(), slats: Slat[] = [];
      for (let i = 0; i < N; i++) {
        const y = (i + 0.5) * step; let more = 0;
        if (!still) {
          if (near > 0.003) more -= 0.42 * near * Math.exp(-(((y - py) / 0.13) ** 2));
          /* Scrolling is wind. Near the top of the screen the slats close, one after another. */
          more += gust * Math.sin(y * 7 + 1) * 0.5 + gust * 0.5; const gone = clamp((74 - (o.top + y * S)) / 90, 0, 1); if (o.top < 0) more += gone * 1.35;
        }
        const a = ang[i] + more, lo = Math.floor(a / HALF), even = lo % 2 === 0 ? lo : lo + 1, odd = lo % 2 === 0 ? lo + 1 : lo; slats.push({ angle: a, front: side(even), back: side(odd) });
      }
      engine.draw(slats, step, (S + 2 * pad) / S, [tx, ty], rgb(look.now.mark), isDark(look.now.paper));
    };
    const tick = (now: number) => {
      frame = 0; if (!ready) return; const dt = Math.min(0.032, (now - last) / 1000 || 0.016); last = now; let busy = false;
      const goal = (K + drag) * HALF;
      for (let i = 0; i < N; i++) {
        if (now < wait[i]) { busy = true; continue; }
        const held = live ? 1 - Math.min(0.72, Math.abs((i + 0.5) * step - py) * 0.9) : 0, k = live ? 60 + 420 * held : 62, f = live ? 2 * Math.sqrt(k) : 10.6; vel[i] += (k * (goal - ang[i]) - f * vel[i]) * dt; ang[i] += vel[i] * dt;
        if (Math.abs(goal - ang[i]) > 0.0008 || Math.abs(vel[i]) > 0.004) busy = true; else { ang[i] = goal; vel[i] = 0; }
      }
      const e = 1 - Math.exp(-dt * 9); near += (nearGoal - near) * e; tx += (gx - tx) * e; ty += (gy - ty) * e; gust *= Math.exp(-dt * 5); if (Math.abs(nearGoal - near) + Math.abs(gx - tx) + Math.abs(gy - ty) > 0.002 || Math.abs(gust) > 0.004) busy = true; else gust = 0;
      place(); if (busy) wake();
    };
    const wake = () => { if (!frame && !document.hidden) { if (performance.now() - last > 100) last = 0; frame = requestAnimationFrame(tick); } };
    /* The turn starts level with the finger and spreads up and down. */
    const spread = (from: number, pace: number) => { const now = performance.now(); wait = ang.map((_, i) => now + Math.abs((i + 0.5) * step - from) * pace); };
    const settle = (n: number, by: number, from = 0.3, pace = 820) => { K += by; if (by) seq.set(K, n); setOn(n); if (still || !engine) { ang = ang.map(() => K * HALF); vel = vel.map(() => 0); place(); } else { spread(from, pace); wake(); } };
    turn.current = (n, y) => { if (n === side(K)) return; track('slats_turned', { to: sides[n].id }); settle(n, n > side(K) ? 1 : -1, y ?? 0.3); };
    const size = new ResizeObserver(() => {
      const w = Math.round(el.clientWidth); if (!w || w === S) return; const first = !S; S = w; D = Math.min(2.5, devicePixelRatio || 1); pad = Math.round(S * 0.09); c.style.inset = `${-pad}px`; c.style.width = c.style.height = `${S + 2 * pad}px`; c.width = c.height = Math.round((S + 2 * pad) * D);
      step = slatHeight(S); N = Math.ceil(1 / step - 0.02); ang = Array.from({ length: N }, () => K * HALF); vel = ang.map(() => 0); wait = ang.map(() => 0); paint(); ready = true;
      /* They arrive edge on, as thin yellow lines, and turn into a face. */
      if (first && !still && engine) { ang = ang.map(() => -HALF / 2); spread(0, 760); wait = wait.map((v) => v + 340); } place(); wake();
    }); size.observe(el);
    let id = -1, x0 = 0, y0 = 0, far = 0;
    const where = (e: PointerEvent) => { const o = el.getBoundingClientRect(); py = clamp((e.clientY - o.top) / o.height, 0, 1); return o; };
    const down = (e: PointerEvent) => { if (e.button) return; id = e.pointerId; x0 = e.clientX; y0 = e.clientY; far = 0; where(e); nearGoal = 1; wake(); };
    const move = (e: PointerEvent) => {
      if (id < 0) { if (e.pointerType === 'mouse' && !still) { const o = where(e); nearGoal = 0.8; gx = ((e.clientX - o.left) / o.width - 0.5) * 0.22; gy = (py - 0.5) * 0.14; wake(); } return; }
      if (e.pointerId !== id) return; const dx = e.clientX - x0; far = Math.max(far, Math.hypot(dx, e.clientY - y0)); if (Math.abs(dx) < 7 && !live) return;
      if (!live) { live = 1; el.setPointerCapture(id); wait = wait.map(() => 0); } where(e); nearGoal = 0; drag = clamp(dx / (S * 0.62), -1, 1); if (drag) seq.set(K + Math.sign(drag), mod(side(K) + Math.sign(drag))); wake();
    };
    const up = (e: PointerEvent) => { if (e.pointerId !== id) return; id = -1; nearGoal = 0; const go = live && e.type !== 'pointercancel' && Math.abs(drag) > 0.22 ? Math.sign(drag) : 0; live = 0; drag = 0; if (go) { const n = mod(side(K) + go); track('slats_turned', { to: sides[n].id, by: 'hand' }); settle(n, go, py, 160); } else if (far < 7 && e.type === 'pointerup') { const n = mod(side(K) + 1); track('slats_turned', { to: sides[n].id, by: 'tap' }); settle(n, 1, py); } else wake(); };
    const leave = () => { if (id < 0) { nearGoal = gx = gy = 0; wake(); } };
    const scroll = () => { const by = scrollY - seen; seen = scrollY; if (still) return; gust = clamp(gust + by * 0.006, -0.42, 0.42); wake(); };
    const lost = (e: Event) => e.preventDefault();
    el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('pointerleave', leave); addEventListener('scroll', scroll, { passive: true }); document.addEventListener('visibilitychange', wake); c.addEventListener('webglcontextlost', lost);
    document.fonts?.ready.then(() => { paint(); wake(); });
    return () => { cancelAnimationFrame(frame); size.disconnect(); look.end(); el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); el.removeEventListener('pointerleave', leave); removeEventListener('scroll', scroll); document.removeEventListener('visibilitychange', wake); c.removeEventListener('webglcontextlost', lost); };
  }, [words, sides, count]);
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
