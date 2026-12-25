'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { site } from '@/lib/site';
import { EMPTY, guess, host, mood, nextStep, radius, span, why, type Notes } from '@/lib/notice';
import { DOT_HELD, hearDot, WHO_EVENT } from './bus';
import './dot.css';

const KEY = 'yellow-dot';
const PAGES: Record<string, string> = { '/': 'the home page', '/work': 'my work', '/about': 'my story', '/cv': 'my CV', '/hire': 'the contact page', '/playground': 'the playground', '/writing': 'my writing', '/system': 'the design system' };
const read = (): Notes => { try { return { ...EMPTY, ...JSON.parse(sessionStorage.getItem(KEY) ?? '{}') }; } catch { return { ...EMPTY }; } };
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const WHO = { manager: 'you’re hiring', recruiter: 'you’re a recruiter', maker: 'you design or build', curious: 'you’re curious' } as const;

/** The visitor, as a dot. It grows with time, changes colour with what they do, and shows everything it noticed when opened. */
export default function Dot() {
  const path = usePathname();
  const button = useRef<HTMLButtonElement>(null), panel = useRef<HTMLDivElement>(null);
  const notes = useRef<Notes>({ ...EMPTY });
  const [open, setOpen] = useState(false);
  const [tip, setTip] = useState<'lost' | 'talk' | ''>('');
  const [, refresh] = useState(0);
  const names = useRef<Record<string, string>>({});
  const at = useRef(path);

  useEffect(() => {
    const el = button.current!; const n = notes.current; Object.assign(n, read());
    if (!n.from) n.from = host(document.referrer, location.hostname);
    el.hidden = false;
    let x = innerWidth / 2, y = -30, vx = 0, vy = 0, r = 8, frame = 0, last = 0, acted = performance.now();
    let held: null | { x: number; y: number; t: number; vx: number; vy: number; moved: number } = null, fly = 0;
    let visit: Element | null = null, snap = false, tap: null | { x: number; y: number; until: number } = null;
    let dir = 0, lastY = scrollY, turnedAt = 0;
    const still = calm();

    const goal = (now: number) => {
      if (visit?.isConnected) { const b = visit.getBoundingClientRect(); if (b.bottom > 0 && b.top < innerHeight) return { x: b.left + b.width / 2, y: b.top + (snap ? b.height / 2 : Math.min(b.height / 2, 14)), snap }; }
      if (tap && now < tap.until) return tap;
      const stop = document.querySelector('[data-dot-home]')?.getBoundingClientRect();
      if (stop && stop.top > 0 && stop.bottom < innerHeight) return { x: stop.left + stop.width / 2, y: stop.top + stop.height / 2, home: stop.width / 2 };
      const room = document.documentElement.scrollHeight - innerHeight, k = room > 0 ? scrollY / room : 0;
      return { x: document.documentElement.clientWidth - (innerWidth < 700 ? 13 : 30), y: 96 + k * (innerHeight - 192) };
    };
    const step = (now: number) => {
      frame = 0; const dt = Math.min(40, now - last || 16); last = now;
      const g = goal(now) as { x: number; y: number; home?: number; snap?: boolean }, want = Math.max(radius(n.active), g.home ?? 0);
      if (held) { x = held.x; y = held.y; }
      else if (still || (g.snap && Math.hypot(g.x - x, g.y - y) < 60)) { x = g.x; y = g.y; vx = vy = 0; }
      else if (now < fly) {
        vy += dt * 0.0016; x += vx * dt; y += vy * dt;
        if (x < r || x > innerWidth - r) { x = Math.max(r, Math.min(innerWidth - r, x)); vx *= -0.78; }
        if (y < r || y > innerHeight - r) { y = Math.max(r, Math.min(innerHeight - r, y)); vy *= -0.78; vx *= 0.94; }
      } else { const e = 1 - Math.exp(-dt / 95); vx = (g.x - x) * e; vy = (g.y - y) * e; x += vx; y += vy; vx /= dt; vy /= dt; }
      r += ((held ? want * 1.25 : want) - r) * (still ? 1 : 0.16);
      el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`; el.style.setProperty('--r', `${r.toFixed(1)}px`);
      const m = mood(n); if (el.dataset.mood !== m) el.dataset.mood = m;
      if (held || now < fly || Math.hypot(g.x - x, g.y - y) > 0.4 || Math.abs(want - r) > 0.2 || (tap && now < tap.until)) wake();
    };
    const wake = () => { if (!frame && !document.hidden) frame = requestAnimationFrame(step); };

    /* Time counts only while someone is here and doing something. */
    const second = setInterval(() => {
      if (document.hidden || performance.now() - acted > 45000) return;
      n.active += 1000; const p = at.current; n.pages[p] = (n.pages[p] ?? 0) + 1000;
      if (n.turns > 0 && performance.now() - turnedAt > 6000) n.turns = Math.max(0, n.turns - 1);
      const m = mood(n);
      if (m === 'lost' && !n.said.includes('lost')) { n.said.push('lost'); setTip('lost'); }
      else if (m === 'interested' && n.active > 170000 && !n.said.includes('talk') && p !== '/hire') { n.said.push('talk'); setTip('talk'); }
      save(); wake(); if (panel.current) refresh((v) => v + 1);
    }, 1000);
    const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify(n)); } catch { /* private windows */ } };
    const active = () => { acted = performance.now(); };
    const scroll = () => {
      active(); const d = scrollY - lastY;
      if (Math.abs(d) > 24) { const s = Math.sign(d); if (dir && s !== dir) { n.turns++; turnedAt = performance.now(); } dir = s; lastY = scrollY; }
      if (scrollY > 40) tap = null; wake();
    };
    const click = (e: MouseEvent) => {
      active(); const t = e.target as Element;
      if (el.contains(t) || panel.current?.contains(t) || !e.clientX) return;
      if (t.closest('button, input, select, summary, [role=switch], canvas')) n.tried++;
      if (!t.closest('a')) tap = { x: e.clientX, y: e.clientY, until: performance.now() + 420 };
      wake(); setTimeout(wake, 440);
    };
    const down = (e: PointerEvent) => { el.setPointerCapture(e.pointerId); held = { x, y, t: performance.now(), vx: 0, vy: 0, moved: 0 }; fly = 0; wake(); };
    const move = (e: PointerEvent) => {
      if (!held) return; const now = performance.now(), dt = Math.max(8, now - held.t);
      held.moved += Math.hypot(e.clientX - held.x, e.clientY - held.y); held.vx = held.vx * 0.5 + (e.clientX - held.x) / dt * 0.5; held.vy = held.vy * 0.5 + (e.clientY - held.y) / dt * 0.5;
      if (held.moved > 6) { held.x = e.clientX; held.y = e.clientY; tellHeld(false); } held.t = now; wake();
    };
    let thrown = false;
    const tellHeld = (done: boolean) => { if (held) dispatchEvent(new CustomEvent(DOT_HELD, { detail: { x: held.x, y: held.y, done } })); };
    const up = () => {
      if (!held) return; const h = held, soft = Math.hypot(h.vx, h.vy) <= 0.25; if (h.moved > 8 && soft) tellHeld(true); held = null; thrown = h.moved > 8;
      if (thrown) { n.throws++; vx = Math.max(-2.4, Math.min(2.4, h.vx)); vy = Math.max(-2.4, Math.min(2.4, h.vy)); if (!still && Math.hypot(vx, vy) > 0.25) fly = performance.now() + 1900; }
      wake();
    };
    const guard = (e: MouseEvent) => { if (thrown) { e.stopImmediatePropagation(); e.preventDefault(); thrown = false; } };
    const off = hearDot((s) => {
      active(); if ('visit' in s) { visit = s.visit ?? null; snap = Boolean(s.snap); }
      if (s.note) n[s.note]++; if (s.who) { n.who = s.who as Notes['who']; refresh((v) => v + 1); }
      wake();
    });
    el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('click', guard, true);
    addEventListener('scroll', scroll, { passive: true }); addEventListener('click', click); addEventListener('keydown', active); addEventListener('pointermove', active, { passive: true }); addEventListener('resize', wake); document.addEventListener('visibilitychange', wake); addEventListener('dot:wake', wake);
    wake(); const fonts = document.fonts?.ready.then(wake); void fonts;
    dispatchEvent(new CustomEvent(WHO_EVENT, { detail: { who: n.who, guess: guess(n.from), from: n.from } }));
    return () => { clearInterval(second); cancelAnimationFrame(frame); off(); removeEventListener('scroll', scroll); removeEventListener('click', click); removeEventListener('keydown', active); removeEventListener('pointermove', active); removeEventListener('resize', wake); document.removeEventListener('visibilitychange', wake); removeEventListener('dot:wake', wake); el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); el.removeEventListener('click', guard, true); };
  }, []);

  /* A new page: remember how long the last one held them. */
  useEffect(() => {
    const n = notes.current, before = at.current;
    if (before !== path) { n.visits = [...n.visits, { path: before, ms: n.pages[before] ?? 0 }].slice(-6); n.turns = 0; }
    at.current = path; setOpen(false); setTip('');
    const t = setTimeout(() => { names.current[path] = PAGES[path] ?? (document.title.split(/[:—·]/)[0].trim() || 'this page'); dispatchEvent(new Event('dot:wake')); }, 60);
    return () => clearTimeout(t);
  }, [path]);

  useEffect(() => {
    if (!open) return;
    panel.current?.querySelector<HTMLElement>('h2')?.focus();
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); button.current?.focus(); } };
    const outside = (e: PointerEvent) => { if (!panel.current?.contains(e.target as Node) && !button.current?.contains(e.target as Node)) setOpen(false); };
    addEventListener('keydown', key); addEventListener('pointerdown', outside);
    return () => { removeEventListener('keydown', key); removeEventListener('pointerdown', outside); };
  }, [open]);

  const n = notes.current, next = nextStep(n, path);
  const longest = Object.entries(n.pages).sort((a, b) => b[1] - a[1])[0];
  const forget = () => { Object.assign(n, EMPTY, { pages: {}, visits: [], said: ['lost', 'talk'] }); try { sessionStorage.removeItem(KEY); } catch { /* nothing to remove */ } refresh((v) => v + 1); dispatchEvent(new Event('dot:wake')); };
  return (
    <>
      <button ref={button} hidden type="button" className="dot" aria-label="The yellow dot. See what it noticed about your visit" aria-expanded={open} aria-controls="dot-panel" onClick={() => { setTip(''); setOpen((v) => !v); }} />
      {tip && !open && (
        <div className="dot-tip" role="status">
          <p>{tip === 'lost' ? 'Looking for something? This is a good place to start.' : 'You’ve been here a while. Shall we talk?'}</p>
          <Link href={tip === 'lost' ? next.href : '/hire#time'} onClick={() => setTip('')}>{tip === 'lost' ? next.label : 'Pick a time'}</Link>
          <button type="button" onClick={() => setTip('')}>No, thanks</button>
        </div>
      )}
      {open && (
        <div className="dot-panel" id="dot-panel" ref={panel} role="dialog" aria-labelledby="dot-title">
          <h2 id="dot-title" tabIndex={-1}>This dot is you</h2>
          <p className="dot-big">{span(n.active)}</p>
          <p>That’s how long you’ve been here, and why I’m this big.</p>
          <ul>
            <li>{why(n)}</li>
            {longest && longest[1] > 8000 && Object.keys(n.pages).length > 1 && <li>You spent the longest on {names.current[longest[0]] ?? PAGES[longest[0]] ?? 'one page'}.</li>}
            {n.asked > 0 && <li>You asked {n.asked} {n.asked === 1 ? 'question' : 'questions'}.</li>}
            {n.who && <li>You told me {WHO[n.who]}.</li>}
            {n.from && <li>You came from {n.from}.</li>}
            {n.throws > 0 && <li>You threw me {n.throws === 1 ? 'once' : `${n.throws} times`}. I came back.</li>}
          </ul>
          <div className="dot-next">
            <Link className="btn" href={next.href} onClick={() => setOpen(false)}>{next.label}</Link>
            <a className="btn ghost" href={`mailto:${site.email}`}>Email me</a>
          </div>
          <p className="dot-small">I only notice what you do in this tab. I don’t know your name, and I send nothing. The site itself counts page views and a few clicks, without names. <button type="button" onClick={forget}>Forget my visit</button></p>
        </div>
      )}
    </>
  );
}
