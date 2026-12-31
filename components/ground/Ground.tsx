'use client';
import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import type { Ground as Sheet } from './paper';
import { dress } from './materials';
import { HANDS, lamp } from './lamp';
import './ground.css';

/** Waits until the page is loaded and the browser has nothing better to do, so the floor never delays the words. */
const later = (f: () => void) => { let id = 0, off = false; const idle = () => { if (!off) id = 'requestIdleCallback' in window ? requestIdleCallback(f, { timeout: 1500 }) : (setTimeout(f, 200) as unknown as number); }; if (document.readyState === 'complete') idle(); else addEventListener('load', idle, { once: true }); return () => { off = true; removeEventListener('load', idle); 'cancelIdleCallback' in window ? cancelIdleCallback(id) : clearTimeout(id); }; };

let now: Sheet | null = null; const waiting = new Set<() => void>();
/** Calls back with the floor under this page, now and whenever it is laid again. */
export const onPaper = (f: (paper: Sheet | null) => void) => { const tell = () => f(now); waiting.add(tell); if (now) tell(); return () => { waiting.delete(tell); }; };

/** The floor under every page: stone at night, paper-coloured stone by day, and one lamp. It is decoration: without it the site is the same site. */
export default function Ground() {
  const ref = useRef<HTMLCanvasElement>(null), path = usePathname();
  useEffect(() => {
    let g: Sheet | null = null, light: ReturnType<typeof lamp> | null = null, gone = false; dress();
    const shine = (x: number, y: number, touch: boolean) => { if (!touch) g?.lamp(x + scrollX, y + scrollY); };
    const wait = later(() => {
      light = lamp(); HANDS.add(shine); light.hold('.yours-board', 6);
      import('./paper').then(async ({ layGround, warm }) => { if (gone || !ref.current) return; await warm(ref.current); if (gone || !ref.current) return; g = layGround(ref.current, path); now = g; waiting.forEach((f) => f()); }).catch(() => { /* the plain page is the fallback */ });
    });
    const tone = new MutationObserver(dress); tone.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => { gone = true; wait(); tone.disconnect(); HANDS.delete(shine); light?.end(); g?.end(); now = null; };
  }, [path]);
  return <canvas key={path} ref={ref} className="ground" aria-hidden="true" />;
}
