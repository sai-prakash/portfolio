'use client';
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import Link from 'next/link';
import { contrast, effectiveBackground, parseCssColor, toHex, composite } from '@/lib/contrast';
import { track } from '@/lib/visits';
import './break.css';

const PARTS = [
  { key: 'fade', name: 'Fade the headline', rule: 'at least 3 to 1', bad: (n: number) => n < 3, show: (n: number) => `${n.toFixed(1)} to 1`, says: (n: number) => `At ${n.toFixed(1)} to 1, many people can’t read the headline.` },
  { key: 'shrink', name: 'Shrink the button', rule: 'at least 44 px', bad: (n: number) => n < 44, show: (n: number) => `${Math.round(n)} px`, says: (n: number) => `At ${Math.round(n)} pixels, the button is hard to tap.` },
  { key: 'tilt', name: 'Tilt the page', rule: 'exactly 0°', bad: (n: number) => n >= 0.5, show: (n: number) => n < 0.05 ? '0°' : `${n.toFixed(1)}°`, says: (n: number) => `The page hangs ${n.toFixed(1)} degrees crooked.` },
] as const;
/* The tilt comes first: it is the one people remember. */
const ORDER = [2, 0, 1];
type Mood = 'rest' | 'self' | 'broken' | 'fixed' | 'done';
const TITLE: Record<Mood, string> = { rest: 'Go on, break this page.', self: 'Something broke.', broken: 'You broke it.', fixed: 'It fixed itself.', done: 'Still standing.' };
const ease = (t: number) => t < 0.5 ? 4 * t * t * t : 1 - (2 - 2 * t) ** 3 / 2, clamp = (v: number) => Math.max(0, Math.min(1, v));

/** The visitor breaks the real page. This reads the result back from the page, not from the sliders, and puts it right. */
export default function Break({ children, story, rows }: { children: ReactNode; story: ReactNode; rows: ReactNode }) {
  const root = useRef<HTMLElement>(null), button = useRef<HTMLAnchorElement>(null), slip = useRef<HTMLDivElement>(null), api = useRef<{ set: (i: number, v: number) => void; full: (i: number) => void; free: (i: number, wait: number) => void; hold: (i: number) => void; at: (i: number) => number } | null>(null);
  const [mood, setMood] = useState<Mood>('rest'), [why, setWhy] = useState(''), [said, setSaid] = useState('');

  useEffect(() => {
    const head = root.current!.querySelector('h1')!, btn = button.current!, page = document.getElementById('main')!, rowsOf = PARTS.map((p) => slip.current!.querySelector<HTMLElement>(`[data-part=${p.key}]`)!), still = matchMedia('(prefers-reduced-motion: reduce)');
    const at = [0, 0, 0], held = [false, false, false], broke = [false, false, false], tried = new Set<number>(), moves: ({ from: number; to: number; start: number; time: number; then?: () => void } | null)[] = [null, null, null], timers: number[] = [0, 0, 0]; let frame = 0, demo = 0, touched = false, alive = true, after = 0;
    const apply = () => {
      head.style.color = at[0] ? `color-mix(in srgb, var(--ink) ${(1 - at[0] * 0.94) * 100}%, var(--paper))` : '';
      btn.style.setProperty('--s', String(1 - at[1] * 0.54)); btn.style.fontSize = at[1] ? `calc(var(--fs-l) * ${1 - at[1] * 0.46})` : '';
      if (at[2]) { page.style.transformOrigin = `50% ${Math.round(scrollY + innerHeight * 0.42 - page.offsetTop)}px`; page.style.transform = `rotate(${at[2] * 5}deg)`; } else page.style.transform = page.style.transformOrigin = '';
      document.documentElement.toggleAttribute('data-tilt', at[2] > 0); };
    const read = [
      () => { const c = parseCssColor(getComputedStyle(head).color) ?? [0, 0, 0, 1], under = effectiveBackground(head); return contrast(toHex(composite(c, under)), toHex(under)); },
      () => btn.offsetHeight,
      () => { const m = getComputedStyle(page).transform.match(/matrix\(([^,]+), ([^,]+)/); return m ? Math.abs(Math.atan2(+m[2], +m[1]) * 180 / Math.PI) : 0; },
    ];
    const show = () => PARTS.map((p, i) => { const n = read[i](), bad = p.bad(n), el = rowsOf[i]; el.style.setProperty('--v', String(at[i])); el.toggleAttribute('data-bad', bad); el.querySelector('output')!.textContent = p.show(n); const input = el.querySelector('input')!; input.value = String(Math.round(at[i] * 100)); input.setAttribute('aria-valuetext', `${p.show(n)}. The rule is ${p.rule}.`); return { n, bad }; });
    const paint = (now: number) => {
      frame = 0; moves.forEach((m, i) => { if (!m) return; const t = still.matches ? 1 : clamp((now - m.start) / m.time); at[i] = m.from + (m.to - m.from) * ease(t); if (t === 1) { moves[i] = null; m.then?.(); } });
      apply(); show().forEach(({ n, bad }, i) => { if (bad && !broke[i]) { broke[i] = true; if (touched) { tried.add(i); clearTimeout(after); setMood('broken'); setSaid(''); } } if (bad && (held[i] || moves[i]?.to !== 0)) setWhy(PARTS[i].says(n)); });
      if (moves.some(Boolean)) wake(); };
    const wake = () => { if (!frame && alive) frame = requestAnimationFrame(paint); };
    const go = (i: number, to: number, time: number, then?: () => void) => { moves[i] = { from: at[i], to, start: performance.now(), time, then }; wake(); };
    const mend = (i: number) => { const was = broke[i]; go(i, 0, 760, () => { broke[i] = false; if (!was) return; if (!touched) { setMood('rest'); setWhy(''); return; } const all = tried.size === PARTS.length; setMood(all ? 'done' : 'fixed'); setWhy(''); setSaid(`${PARTS[i].name}: the page put it right. ${PARTS[i].show(read[i]())}.`); track('page_repaired', { part: PARTS[i].key }); }); };
    const free = (i: number, wait: number) => { held[i] = false; clearTimeout(timers[i]); timers[i] = window.setTimeout(() => mend(i), wait); };
    const hold = (i: number) => { if (!touched) { touched = true; clearTimeout(demo); moves.forEach((m, k) => { if (m && k !== i) go(k, 0, 300); }); try { sessionStorage.setItem('page-broken', '1'); } catch { /* private window */ } track('page_broken', { part: PARTS[i].key }); } clearTimeout(timers[i]); moves[i] = null; held[i] = true; };
    api.current = { at: (i) => at[i], hold, free, set: (i, v) => { at[i] = clamp(v); wake(); }, full: (i) => { held[i] = true; go(i, 1, 620, () => free(i, 1100)); } };
    /* It breaks one thing by itself, once, so nobody has to guess what this is. */
    let seen = false; try { seen = !!sessionStorage.getItem('page-broken'); } catch { /* private window */ }
    if (!seen && !still.matches) demo = window.setTimeout(() => { if (touched || document.hidden || scrollY > 60) return; setMood('self'); go(2, 1, 900, () => { demo = window.setTimeout(() => { if (!touched) mend(2); }, 1100); }); }, 1400);
    apply(); show(); const theme = () => { apply(); show(); }; addEventListener('theme-change', theme); void document.fonts?.ready.then(theme);
    return () => { alive = false; cancelAnimationFrame(frame); clearTimeout(demo); clearTimeout(after); timers.forEach(clearTimeout); removeEventListener('theme-change', theme); page.style.transform = page.style.transformOrigin = ''; document.documentElement.removeAttribute('data-tilt'); };
  }, []);

  /* A tap breaks it all the way. A sideways drag breaks it bit by bit. Positions come from the screen, so a tilted page can't pull the finger. */
  const drag = useRef({ id: -1, i: 0, x: 0, from: 0, wide: 1, moved: false });
  const down = (i: number) => (e: PointerEvent<HTMLDivElement>) => { if (e.button) return; const w = e.currentTarget.offsetWidth; drag.current = { id: e.pointerId, i, x: e.clientX, from: api.current!.at(i), wide: w * 0.8, moved: false }; };
  const move = (e: PointerEvent<HTMLDivElement>) => { const d = drag.current; if (d.id !== e.pointerId) return; const dx = e.clientX - d.x; if (!d.moved) { if (Math.abs(dx) < 6) return; d.moved = true; e.currentTarget.setPointerCapture(e.pointerId); api.current!.hold(d.i); } api.current!.set(d.i, d.from + dx / d.wide); };
  const up = (e: PointerEvent<HTMLDivElement>) => { const d = drag.current; if (d.id !== e.pointerId) return; d.id = -1; if (d.moved) api.current!.free(d.i, 1100); else if (e.type === 'pointerup') { api.current!.hold(d.i); api.current!.full(d.i); } else return; };
  const key = (i: number) => (e: KeyboardEvent<HTMLInputElement>) => { const by = { ArrowRight: 0.2, ArrowUp: 0.2, ArrowLeft: -0.2, ArrowDown: -0.2, End: 1, Home: -1 }[e.key]; if (by === undefined) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); api.current!.hold(i); api.current!.full(i); } return; } e.preventDefault(); api.current!.hold(i); api.current!.set(i, api.current!.at(i) + by); api.current!.free(i, 1800); };

  return (
    <section className="edition brk" aria-label="Who I am and what I build" ref={root}>
      <div className="identity">
        {children}
        <div className="brk-do"><Link className="btn brk-btn" href="/work" ref={button}>See my work</Link><Link href="/cv">Read my CV</Link></div>
      </div>
      <div className="kinetic">
        <div className="proof brk-slip" ref={slip} data-mood={mood}>
          <div className="imprint"><span>Page check</span><span>Live</span></div>
          <div className="brk-say"><h2 key={mood}>{TITLE[mood]}</h2></div>
          <div className="brk-rows">{ORDER.map((i) => [PARTS[i], i] as const).map(([p, i]) => (
            <div className="brk-row" data-part={p.key} key={p.key} onPointerDown={down(i)} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
              <span className="brk-name">{p.name}</span><output>&nbsp;</output>
              <span className="brk-line"><input type="range" min="0" max="100" defaultValue="0" aria-label={p.name} onKeyDown={key(i)} onChange={() => {}} /><i aria-hidden="true" /></span>
            </div>))}</div>
          <p className="brk-why">{why || (mood === 'rest' ? 'Tap or drag one. The numbers are measured live.' : mood === 'done' ? <><a href="#job">Now check me against your job</a></> : <>I built checks like this at work. <Link href="/work/design-system-checks">See how</Link></>)}</p>
          <p className="visually-hidden" role="status">{said}</p>
        </div>
      </div>
      <div className="chapters">{rows}</div>
      <div className="location"><p>Bengaluru. Open to moving to the EU, UK or Dubai.</p>{story}</div>
    </section>
  );
}
