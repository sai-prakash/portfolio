'use client';
import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { layGround, type Ground as Sheet } from './paper';
import { drawTrace } from './trace';
import { hear } from './hear';
import { HANDS, lamp } from './lamp';
import './ground.css';

let now: Sheet | null = null; const waiting = new Set<() => void>();
/** Calls back with the paper under this page, now and whenever it is laid again. */
export const onPaper = (f: (paper: Sheet | null) => void) => { const tell = () => f(now); waiting.add(tell); if (now) tell(); return () => { waiting.delete(tell); }; };

/** The paper under every page. It is decoration: without it the site is the same site. */
export default function Ground() {
  const ref = useRef<HTMLCanvasElement>(null), path = usePathname();
  useEffect(() => { const g = layGround(ref.current!, path); now = g; waiting.forEach((f) => f());
    // One lamp for the page, in the visitor's hand. A thumb has none over the paper, and phones scroll better without it.
    const light = lamp(), shine = (x: number, y: number, touch: boolean) => { if (!touch) g?.lamp(x + scrollX, y + scrollY); }; HANDS.add(shine);
    light.hold('main h1, main h2, .project h3, .home-quote blockquote'); light.hold('main .btn, dialog .btn'); light.hold('.project-art', 13, 460); light.hold('.sample-frame', 3.2, 760); light.hold('.yours-board', 7, 900);
    return () => { HANDS.delete(shine); light.end(); g?.end(); now = null; };
  }, [path]);
  return <canvas key={path} ref={ref} className="ground" aria-hidden="true" />;
}

/** At the foot of the page: the marks this visitor left, to see, hear or smooth away. */
export function YourMarks() {
  const canvas = useRef<HTMLCanvasElement>(null), player = useRef<ReturnType<typeof hear> | null>(null), [some, setSome] = useState(false), [playing, setPlaying] = useState(false), path = usePathname();
  useEffect(() => {
    if (path === '/') return; let off = () => {}, frame = 0, last = 0;
    const paint = () => { frame = 0; const c = canvas.current; if (!now || !c) return; const s = now.sheet(); setSome(s.pts.length + s.prints.length * 5 > 12); const p = player.current; drawTrace(c, s, p ? { at: p.now(), beats: p.beats } : null); if (p) frame = requestAnimationFrame(paint); };
    const ask = () => { const t = performance.now(); if (!frame && (player.current || t - last > 120)) { last = t; frame = requestAnimationFrame(paint); } };
    const join = () => { off(); off = now?.onChange(ask) ?? (() => {}); last = 0; ask(); };
    const theme = new MutationObserver(join), size = new ResizeObserver(join); theme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); if (canvas.current) size.observe(canvas.current);
    waiting.add(join); join(); addEventListener('ground:play', ask);
    return () => { off(); waiting.delete(join); theme.disconnect(); size.disconnect(); cancelAnimationFrame(frame); removeEventListener('ground:play', ask); player.current?.stop(); };
  }, [path]);
  if (path === '/') return null; // home ends with the kolam instead
  const play = () => { if (player.current) return player.current.stop(); if (!now) return; player.current = hear(now.sheet(), () => { player.current = null; setPlaying(false); dispatchEvent(new Event('ground:play')); }); setPlaying(true); dispatchEvent(new Event('ground:play')); };
  return (
    <section className="marks" data-some={some || undefined} aria-labelledby="marks-name">
      <div>
        <h2 id="marks-name">This page keeps your marks</h2>
        <p>The paper leaned where you moved. It keeps a fingerprint where you press, and yellow where you select words. Only this browser remembers.</p>
        <div className="row"><button type="button" className="btn ghost" onClick={play} disabled={!some}>{playing ? 'Stop' : 'Hear your visit'}</button><button type="button" className="marks-smooth" disabled={!some} onClick={() => { player.current?.stop(); now?.smooth(); setSome(false); }}>Smooth the paper</button></div>
      </div>
      <canvas ref={canvas} role="img" aria-label="Your path through this page, drawn as one line from top to bottom" />
    </section>
  );
}
