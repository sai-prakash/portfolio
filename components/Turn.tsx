'use client';
import { useEffect, useLayoutEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { palette } from '@/lib/palette';
import './turn.css';

type Bar = { x: number; y: number; w: number; h: number };
/** A drawing can lend its own bars, so a page change starts or ends with them. */
export const LENDERS = new Set<() => Bar[]>();

/** The lines of text someone can see right now, as bars. */
function linesOnScreen(): Bar[] {
  const main = document.getElementById('main'), out: Bar[] = []; if (!main) return out;
  for (const lend of LENDERS) out.push(...lend().filter((b) => b.y + b.h > 0 && b.y < innerHeight));
  const walk = document.createTreeWalker(main, NodeFilter.SHOW_TEXT), r = document.createRange();
  while (walk.nextNode() && out.length < 900) {
    const t = walk.currentNode as Text; if (!t.data.trim() || t.parentElement?.closest('.visually-hidden, script, style, svg, noscript')) continue;
    r.selectNodeContents(t);
    for (const b of r.getClientRects()) { if (b.top > innerHeight) break; if (b.width > 5 && b.height > 6 && b.bottom > 0) out.push({ x: b.left, y: b.top + b.height * 0.3, w: b.width, h: b.height * 0.42 }); }
  }
  return out;
}

/** Between two pages, the lines you were reading become the lines of the next page. */
export default function Turn() {
  const path = usePathname(), canvas = useRef<HTMLCanvasElement>(null);
  const arrive = useRef<() => void>(() => {}), first = useRef(true);
  useEffect(() => {
    const c = canvas.current!, x = c.getContext('2d')!, root = document.documentElement; let from: Bar[] = [], frame = 0, late: ReturnType<typeof setTimeout>;
    const look = palette({ line: 'field' }, () => {});
    const end = () => { cancelAnimationFrame(frame); clearTimeout(late); from = []; x.clearRect(0, 0, c.width, c.height); delete root.dataset.turn; };
    const size = () => { const d = Math.min(2, devicePixelRatio || 1); c.width = innerWidth * d; c.height = innerHeight * d; x.setTransform(d, 0, 0, d, 0, 0); };
    const draw = (bars: Bar[], alpha = 1) => { x.clearRect(0, 0, innerWidth, innerHeight); x.globalAlpha = alpha; x.fillStyle = look.now.line; for (const b of bars) x.fillRect(b.x, b.y, b.w, b.h); };
    const leave = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const a = (e.target as Element).closest?.('a'); if (!a || a.target || a.hasAttribute('download')) return;
      const to = new URL(a.href, location.href); if (to.origin !== location.origin || to.pathname === location.pathname || /\.\w+$/.test(to.pathname)) return;
      end(); size(); from = linesOnScreen(); if (!from.length) return;
      draw(from); root.dataset.turn = 'out'; late = setTimeout(end, 2500);
    };
    arrive.current = () => {
      if (!from.length) return;
      requestAnimationFrame(() => requestAnimationFrame(() => {
        const a = from, b = linesOnScreen(); if (!b.length || !a.length) return end();
        /* Both pages are cut into the same number of pieces, so every piece has somewhere to go. */
        const n = Math.max(a.length, b.length), cut = (list: Bar[]) => { const m = list.length; return Array.from({ length: n }, (_, i) => { const k = Math.floor(i * m / n), s = Math.ceil(k * n / m), e = Math.ceil((k + 1) * n / m), t = list[k], w = t.w / (e - s); return { x: t.x + (i - s) * w, y: t.y, w: w + 0.4, h: t.h }; }); };
        const p = cut(a), q = cut(b), t0 = performance.now(), mix = (u: number, v: number, k: number) => u + (v - u) * k;
        const step = (now: number) => {
          const t = now - t0, bars = q.map((g, i) => { const k0 = Math.max(0, Math.min(1, (t - i / n * 140) / 420)), k = k0 < 0.5 ? 4 * k0 ** 3 : 1 - (-2 * k0 + 2) ** 3 / 2, s = p[i]; return { x: mix(s.x, g.x, k), y: mix(s.y, g.y, k), w: mix(s.w, g.w, k), h: mix(s.h, g.h, k) }; });
          if (t > 470) root.dataset.turn = 'in';
          draw(bars, t > 500 ? Math.max(0, 1 - (t - 500) / 220) : 1);
          if (t < 730) frame = requestAnimationFrame(step); else end();
        };
        frame = requestAnimationFrame(step);
      }));
    };
    document.addEventListener('click', leave, true); addEventListener('popstate', end);
    return () => { end(); look.end(); document.removeEventListener('click', leave, true); removeEventListener('popstate', end); };
  }, []);
  useLayoutEffect(() => { if (first.current) { first.current = false; return; } arrive.current(); }, [path]);
  return <canvas ref={canvas} className="turn" aria-hidden="true" />;
}
