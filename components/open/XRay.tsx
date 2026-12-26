'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import Face from '@/components/story/Face';
import { clamp, isDark, write } from '@/components/story/bars';
import { palette } from '@/lib/palette';
import { track } from '@/lib/visits';
import './open.css';

type Note = { x: number; y: number; w: number; h: number; tag: string; facts: string };
const MONO = "'JetBrains Mono Variable', monospace";

/** One screen, two sides. Left of the yellow dot is the design. Right of it is how the same screen is built, measured live. */
export default function XRay({ words, code, says, children }: { words: string; code: string; says: ReactNode; children: ReactNode }) {
  const root = useRef<HTMLElement>(null), front = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), knob = useRef<HTMLDivElement>(null);
  const [notes, setNotes] = useState<Note[]>([]);
  useEffect(() => {
    const el = root.current!, k = knob.current!, still = matchMedia('(prefers-reduced-motion: reduce)').matches; let at = 0, goal = 0.6, speed = 0, frame = 0, last = 0, held = false, begun = performance.now() + 650, used = false;
    const rest = () => innerWidth >= 900 ? 0.655 : 0.53; goal = rest(); if (still) at = goal;
    const look = palette({ ink: 'ink', paper: 'paper' }, () => paint());
    const paint = () => { const c = canvas.current!, S = c.clientWidth; if (!S) return; const d = Math.min(2.5, devicePixelRatio || 1); c.width = c.height = S * d; const g = c.getContext('2d')!; g.scale(d, d); write(g, S, S > 420 ? 78 : 56, code, look.now.paper, !isDark(look.now.paper), MONO, 0.34); };
    /* Real sizes, read from the page itself. */
    const measure = () => {
      const o = el.getBoundingClientRect(), tidy = (v: number) => String(Math.round(v * 100) / 100);
      setNotes([...front.current!.querySelectorAll<HTMLElement>('h1, h1 + p, .btn, .face')].map((e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e), size = parseFloat(s.fontSize);
        const tag = e.matches('h1') ? '<h1>' : e.matches('.btn') ? '<a class="btn">' : e.matches('.face') ? '<canvas>' : '<p>';
        return { x: r.left - o.left, y: r.top - o.top, w: r.width, h: r.height, tag, facts: e.matches('.face') ? `${Math.round(r.width)} × ${Math.round(r.height)}` : e.matches('.btn') ? `${Math.round(r.height)}px tall` : `${tidy(size)}px / ${tidy(parseFloat(s.lineHeight) / size)}` }; }));
    };
    const place = () => { el.style.setProperty('--x', `${at * 100}%`); k.setAttribute('aria-valuenow', String(Math.round(at * 100))); };
    const step = (now: number) => {
      frame = 0; const dt = Math.min(0.032, (now - last) / 1000 || 0.016); last = now; if (now < begun) return wake();
      const stiff = held ? 900 : used ? 150 : 34, damp = held ? 58 : used ? 15 : 10.4; speed += (stiff * (goal - at) - damp * speed) * dt; at += speed * dt; place(); if (Math.abs(goal - at) > 0.0005 || Math.abs(speed) > 0.002) wake();
    };
    const wake = () => { if (!frame) { if (performance.now() - last > 100) last = 0; frame = requestAnimationFrame(step); } };
    const go = (v: number) => { goal = clamp(v, 0.03, 0.97); if (!used) { used = true; track('design_xray'); } begun = 0; if (still) { at = goal; place(); } else wake(); };
    const size = new ResizeObserver(() => { paint(); measure(); if (!used) { goal = rest(); if (still) { at = goal; place(); } } }); size.observe(el);
    let off = 0;
    const down = (e: PointerEvent) => { if (e.button) return; held = true; k.setPointerCapture(e.pointerId); k.dataset.held = ''; const o = el.getBoundingClientRect(); off = e.clientX - (o.left + at * o.width); go(at); }, move = (e: PointerEvent) => { if (!held) return; const o = el.getBoundingClientRect(); go((e.clientX - off - o.left) / o.width); }, up = () => { held = false; delete k.dataset.held; wake(); };
    const keys = (e: KeyboardEvent) => { const v = { ArrowLeft: goal - 0.06, ArrowRight: goal + 0.06, ArrowDown: goal - 0.06, ArrowUp: goal + 0.06, Home: 0.03, End: 0.97 }[e.key]; if (v === undefined) return; e.preventDefault(); go(v); };
    k.addEventListener('pointerdown', down); k.addEventListener('pointermove', move); k.addEventListener('pointerup', up); k.addEventListener('pointercancel', up); k.addEventListener('keydown', keys);
    /* On a phone, a sideways drag anywhere in the picture moves the line too. Up and down still scrolls the page. */
    let id = -1, x0 = 0, y0 = 0, from = 0, drag = false;
    const press = (e: PointerEvent) => { if (e.button || (e.target as Element).closest('a, button, .xray-knob')) return; id = e.pointerId; x0 = e.clientX; y0 = e.clientY; from = at; drag = false; };
    const pull = (e: PointerEvent) => { if (e.pointerId !== id) return; const dx = e.clientX - x0; if (!drag && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(e.clientY - y0)) { drag = held = true; el.setPointerCapture(id); k.dataset.held = ''; x0 = e.clientX; } if (drag) go(from + (e.clientX - x0) / el.clientWidth); };
    const drop = (e: PointerEvent) => { if (e.pointerId !== id) return; id = -1; if (drag) up(); };
    el.addEventListener('pointerdown', press); el.addEventListener('pointermove', pull); el.addEventListener('pointerup', drop); el.addEventListener('pointercancel', drop);
    document.fonts?.ready.then(() => { paint(); measure(); }); place(); wake();
    return () => { el.removeEventListener('pointerdown', press); el.removeEventListener('pointermove', pull); el.removeEventListener('pointerup', drop); el.removeEventListener('pointercancel', drop); cancelAnimationFrame(frame); size.disconnect(); look.end(); k.removeEventListener('pointerdown', down); k.removeEventListener('pointermove', move); k.removeEventListener('pointerup', up); k.removeEventListener('pointercancel', up); k.removeEventListener('keydown', keys); };
  }, [code]);
  return (
    <section className="xray" ref={root} aria-label="Who I am">
      <div className="hero wrap" ref={front}>
        <div>{says}<div className="actions"><a className="btn" href="#work">See my work</a>{children}</div></div>
        <Face words={words} />
      </div>
      {/* The same screen from the other side. It is decoration for people who can see it, so it is hidden from screen readers. */}
      <div className="xray-back" aria-hidden="true">
        <div className="hero wrap" inert><div><div className="xray-says">{says}</div><div className="actions"><span className="btn">See my work</span><span className="story-link">Play my story</span></div></div><div className="face"><canvas ref={canvas} /></div></div>
        {notes.map((n) => <div className="xray-note" key={n.tag} style={{ left: n.x, top: n.y, width: n.w, height: n.h }}><span>{n.tag} <b>{n.facts}</b></span></div>)}
      </div>
      <div className="xray-knob" ref={knob} role="slider" tabIndex={0} aria-label="Move between the design and how it is built" aria-valuemin={3} aria-valuemax={97} aria-valuenow={80}><i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 7l-5 5 5 5M15 7l5 5-5 5" /></svg></i></div>
    </section>
  );
}
