'use client';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { drawRoad, GROUND } from './line';
import * as toys from './toys';
import type { MakeToy, Toy } from './toys';
import { tellDot } from '@/components/dot/bus';
import './road.css';

export type Stop = { file: string; short: string; title: string; text: string };
const TOYS: Record<string, MakeToy> = { 'school-road': toys.street, cards: toys.card, triangle: toys.logo, marquee: toys.marquee, invite: toys.invite, themes: toys.themes, 'visual-basic': toys.form, 'design-team': toys.flock };

/** One line from Chapra to Bengaluru. It draws itself as you walk, and there is something to try at each stop. */
export default function Road({ stops }: { stops: Stop[] }) {
  const canvas = useRef<HTMLCanvasElement>(null), box = useRef<HTMLDivElement>(null), marker = useRef<HTMLElement>(null), title = useRef<HTMLHeadingElement>(null);
  const walk = useRef<(i: number, focus?: boolean) => void>(() => {});
  const [at, setAt] = useState(0);
  const [there, setThere] = useState(false);
  const follow = useRef(false);
  /* “Walk on” takes keyboard focus to the new title in the same step that shows it, unless someone has moved on. */
  useLayoutEffect(() => {
    if (!there || !follow.current) return; follow.current = false;
    const now = document.activeElement; if (now === document.body || title.current?.parentElement?.contains(now)) title.current?.focus({ preventScroll: true });
  }, [there]);

  useEffect(() => {
    const c = canvas.current!, x = c.getContext('2d')!, road = drawRoad(), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const swatch = document.createElement('i'); swatch.hidden = true; document.body.append(swatch); let look = { card: '', ink: '', soft: '', line: '', mark: '' };
    const colours = () => { const get = (v: string) => { swatch.style.color = `var(--${v})`; return getComputedStyle(swatch).color; }; look = { card: get('card'), ink: get('ink'), soft: get('ink-2'), line: get('line'), mark: get('haldi') }; };
    colours(); const theme = new MutationObserver(colours); theme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); const scheme = matchMedia('(prefers-color-scheme: dark)'); scheme.addEventListener('change', colours);
    let pos = 0, want = 0, going = false, toy: Toy | null = null, frame = 0, last = 0, seen = true, stop = 0, drag: null | { x: number; pos: number; far: number } = null;
    const endToy = () => { toy?.end?.(); toy = null; box.current?.replaceChildren(); };
    const arrive = () => { setThere(true); const b = box.current!; b.replaceChildren(); toy = TOYS[stops[stop].file]?.({ box: b, still, colours: () => look }) ?? null; };
    walk.current = (i, f = false) => { stop = i; follow.current = f; want = road.stops[i]; going = true; endToy(); setAt(i); setThere(false); tellDot({ note: 'tried' }); wake(); };
    const far = [...Array(40)].map((_, i) => [i * 170 + (i * 73) % 60, 30 + (i * 47) % 46, 70 + (i * 31) % 60]);
    const draw = (now: number) => {
      frame = 0; if (!seen || document.hidden) return; const ms = Math.min(50, now - last || 16); last = now;
      const W = c.clientWidth, H = c.clientHeight, r = devicePixelRatio || 1; if (c.width !== Math.round(W * r) || c.height !== Math.round(H * r)) { c.width = Math.round(W * r); c.height = Math.round(H * r); } x.setTransform(r, 0, 0, r, 0, 0); x.clearRect(0, 0, W, H);
      if (going) { const d = want - pos, v = Math.sign(d) * Math.min(Math.abs(d), ms * Math.max(0.55, Math.min(2.2, Math.abs(d) / 260))); pos = still ? want : pos + v; if (Math.abs(want - pos) < 1) { pos = want; going = false; arrive(); } }
      const k = H / 238, top = H - 24 - GROUND * k, p = road.line[Math.max(0, Math.min(road.line.length - 1, Math.round(pos)))], off = Math.max(0, p[0] * k - W * 0.56), X = (v: number) => v * k - off, Y = (v: number) => top + v * k, city = road.signs.at(-1)!;
      x.fillStyle = look.line; x.globalAlpha = 0.5; for (const f of far) { const a = f[0] * k - off * 0.35; if (a < -110 * k || a > W) continue; x.beginPath(); if (p[0] > city.x - 200) x.rect(a, Y(GROUND - f[1] * 1.5), f[2] * k * 0.6, f[1] * 1.5 * k); else x.ellipse(a + f[2] * k / 2, Y(GROUND), f[2] * k * 0.75, f[1] * k * 0.8, 0, Math.PI, 0); x.fill(); } x.globalAlpha = 1;
      x.strokeStyle = look.ink; x.lineWidth = Math.max(1.6, k * 2); x.lineJoin = x.lineCap = 'round'; x.beginPath(); let pen = false; const end = Math.round(pos); for (let i = 0; i <= end; i++) { const q = road.line[i], a = X(q[0]); if (a < -200 || a > W + 200) { pen = false; continue; } if (pen) x.lineTo(a, Y(q[1])); else x.moveTo(a, Y(q[1])); pen = true; } x.stroke();
      const passed = road.signs.filter((s) => pos >= s.at - 2), sign = passed.at(-1); if (sign) { x.fillStyle = look.ink; x.font = `600 ${W < 600 ? 17 : 20}px 'Hanken Grotesk Variable', sans-serif`; x.fillText(sign.name, Math.max(2, X(sign.x)), 20); }
      toy?.frame?.(now, ms); const o = c.getBoundingClientRect(), t = toy?.dot?.(), m = marker.current!; const spot = t ?? (toy?.dot ? null : [o.left + X(p[0]), o.top + Y(p[1])]);
      if (spot) { m.style.transform = `translate(${spot[0] - o.left}px, ${spot[1] - o.top}px)`; tellDot({ visit: m, snap: true }); } else tellDot({ visit: null });
      if (going || toy?.frame || drag) wake();
    };
    const wake = () => { if (!frame) frame = requestAnimationFrame(draw); };
    const view = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake(); else tellDot({ visit: null }); }); view.observe(c.closest('.road')!);
    const down = (e: PointerEvent) => { drag = { x: e.clientX, pos, far: 0 }; c.setPointerCapture(e.pointerId); };
    const move = (e: PointerEvent) => { if (!drag) return; const d = drag.x - e.clientX; drag.far = Math.max(drag.far, Math.abs(d)); if (drag.far > 6) { if (toy) endToy(); going = false; setThere(false); pos = want = Math.max(0, Math.min(road.stops.at(-1)!, drag.pos + d * 2.4)); wake(); } };
    const up = () => { if (drag && drag.far > 6) walk.current(road.stops.reduce((b, s, i) => Math.abs(s - pos) < Math.abs(road.stops[b] - pos) ? i : b, 0)); drag = null; };
    c.addEventListener('pointerdown', down); c.addEventListener('pointermove', move); c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up); addEventListener('resize', wake); document.addEventListener('visibilitychange', wake);
    const hash = () => { const i = stops.findIndex((s) => `#${s.file}` === location.hash); if (i >= 0) { walk.current(i); c.closest('.road')!.scrollIntoView({ block: 'start' }); } return i >= 0; };
    addEventListener('hashchange', hash);
    if (!hash()) { stop = 0; want = road.stops[0]; going = true; wake(); }
    return () => { cancelAnimationFrame(frame); endToy(); view.disconnect(); theme.disconnect(); scheme.removeEventListener('change', colours); swatch.remove(); removeEventListener('hashchange', hash); removeEventListener('resize', wake); document.removeEventListener('visibilitychange', wake); tellDot({ visit: null }); };
  }, [stops]);

  const s = stops[at], end = at === stops.length - 1;
  return (
    <section className="road" aria-label="The road from Chapra to Bengaluru">
      <div className="road-street"><canvas ref={canvas} aria-hidden="true" /><i ref={marker} className="road-marker" aria-hidden="true" /></div>
      <nav className="road-stops" aria-label="Stops on the road"><ol>{stops.map((p, i) => <li key={p.file}><button type="button" aria-current={i === at ? 'step' : undefined} onClick={() => walk.current(i)}>{p.short}</button></li>)}</ol></nav>
      <div className="road-moment" data-there={there || undefined}>
        <div>
          <h2 ref={title} tabIndex={-1}>{s.title}</h2>
          <p>{s.text}</p>
          <div className="row"><button type="button" className="btn" onClick={() => walk.current(end ? 0 : at + 1, true)}>{end ? 'Walk it again' : 'Walk on'}</button>{end && <Link className="btn ghost" href="/hire#time">Say hello</Link>}</div>
        </div>
        <div className="road-toy" ref={box} />
      </div>
    </section>
  );
}
