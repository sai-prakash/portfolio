'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { site } from '@/lib/site';
import { EMPTY, guess, host, mood, nextStep, radius, span, why, type Notes } from '@/lib/notice';
import { hearDot, WHO_EVENT } from './bus';
import './dot.css';

const KEY = 'yellow-dot';
const PAGES: Record<string, string> = { '/': 'the home page', '/work': 'my work', '/about': 'my story', '/cv': 'my CV', '/hire': 'the contact page', '/playground': 'the playground', '/writing': 'my writing', '/system': 'the design system' };
const read = (): Notes => { try { return { ...EMPTY, ...JSON.parse(sessionStorage.getItem(KEY) ?? '{}') }; } catch { return { ...EMPTY }; } };
const WHO = { manager: 'you’re hiring', recruiter: 'you’re a recruiter', maker: 'you design or build', curious: 'you’re curious' } as const;
const SAYS = { scroll: 'Scroll for more', visit: 'Your visit', lost: 'Need a hand?', talk: 'Shall we talk?' } as const;

/** The visitor, as a dot. It stays in one corner and says in words what a press will do. It grows with time and shows everything it noticed. */
export default function Dot() {
  const path = usePathname();
  const button = useRef<HTMLButtonElement>(null), panel = useRef<HTMLDivElement>(null);
  const notes = useRef<Notes>({ ...EMPTY }), names = useRef<Record<string, string>>({}), at = useRef(path);
  const [open, setOpen] = useState(false);
  const [say, setSay] = useState<keyof typeof SAYS>('visit');
  const [ready, setReady] = useState(false), [away, setAway] = useState(false), [covers, setCovers] = useState(false);
  const [, refresh] = useState(0);
  const look = useRef(() => {});

  useEffect(() => {
    const n = notes.current; Object.assign(n, read()); if (!n.from) n.from = host(document.referrer, location.hostname);
    let acted = performance.now(), dir = 0, lastY = scrollY, turnedAt = 0;
    /* Would the button sit on top of something else a visitor can press or drag? Its resting place is worked out, not measured, because it may be moved aside. */
    const room = () => {
      const b = button.current; if (!b) return;
      const right = document.documentElement.clientWidth - 16, bottom = innerHeight - 16, w = b.offsetWidth, h = b.offsetHeight;
      setCovers([0, 1, 2, 3, 4, 5, 6].some((i) => [0, 1, 2, 3].some((j) => document.elementsFromPoint(right - 1 - (i / 6) * (w - 2), bottom - 1 - (j / 3) * (h - 2)).some((el) =>
        !el.closest('.dot, .dot-panel') && el.matches('button, input, select, textarea, summary, a, [role=switch]') && el.getBoundingClientRect().height < 90))));
    };
    let settle: ReturnType<typeof setTimeout>;
    const later = () => { clearTimeout(settle); settle = setTimeout(room, 120); };
    const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify(n)); } catch { /* private windows */ } };
    const active = () => { acted = performance.now(); };
    look.current = () => {
      const more = document.documentElement.scrollHeight > innerHeight * 1.2;
      setSay(scrollY < 40 && more ? 'scroll' : mood(n) === 'lost' ? 'lost' : n.active > 100000 && at.current !== '/hire' ? 'talk' : 'visit');
    };
    /* Time counts only while someone is here and doing something. */
    const second = setInterval(() => {
      if (document.hidden || performance.now() - acted > 45000) return;
      n.active += 1000; const p = at.current; n.pages[p] = (n.pages[p] ?? 0) + 1000;
      if (n.turns > 0 && performance.now() - turnedAt > 6000) n.turns = Math.max(0, n.turns - 1);
      save(); look.current(); later(); refresh((v) => v + 1);
    }, 1000);
    const scroll = () => {
      active(); const d = scrollY - lastY;
      if (Math.abs(d) > 24) { const s = Math.sign(d); if (dir && s !== dir) { n.turns++; turnedAt = performance.now(); } dir = s; lastY = scrollY; setAway(s > 0 && scrollY > 80); }
      look.current(); later();
    };
    const click = (e: MouseEvent) => { active(); const t = e.target as Element; if (!t.closest('.dot, .dot-panel') && t.closest('button, input, select, summary, [role=switch], canvas')) n.tried++; };
    const off = hearDot((s) => { active(); if (s.note) n[s.note]++; if (s.who) n.who = s.who as Notes['who']; refresh((v) => v + 1); });
    addEventListener('scroll', scroll, { passive: true }); addEventListener('click', click); addEventListener('keydown', active); addEventListener('pointermove', active, { passive: true }); addEventListener('resize', look.current); addEventListener('resize', later);
    look.current(); setReady(true); later();
    dispatchEvent(new CustomEvent(WHO_EVENT, { detail: { who: n.who, guess: guess(n.from), from: n.from } }));
    const resize = look.current;
    return () => { clearInterval(second); clearTimeout(settle); removeEventListener('resize', later); off(); removeEventListener('scroll', scroll); removeEventListener('click', click); removeEventListener('keydown', active); removeEventListener('pointermove', active); removeEventListener('resize', resize); };
  }, []);

  /* A new page: remember how long the last one held them. */
  useEffect(() => {
    const n = notes.current, before = at.current;
    if (before !== path) { n.visits = [...n.visits, { path: before, ms: n.pages[before] ?? 0 }].slice(-6); n.turns = 0; }
    at.current = path; setOpen(false);
    const t = setTimeout(() => { names.current[path] = PAGES[path] ?? (document.title.split(/[:—·]/)[0].trim() || 'this page'); look.current(); }, 120);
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

  const n = notes.current, next = say === 'talk' ? { label: 'Pick a time to talk', href: '/hire#time' } : nextStep(n, path);
  const longest = Object.entries(n.pages).sort((a, b) => b[1] - a[1])[0];
  const press = () => { if (say === 'scroll' && !open) scrollBy({ top: innerHeight * 0.8, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' }); else setOpen((v) => !v); };
  const forget = () => { Object.assign(n, EMPTY, { pages: {}, visits: [], said: [] }); try { sessionStorage.removeItem(KEY); } catch { /* nothing to remove */ } refresh((v) => v + 1); look.current(); };
  if (!ready) return null;
  return (
    <>
      <button ref={button} type="button" className="dot" data-away={away && !open && say === 'visit' ? '' : undefined} data-covers={covers && !open ? '' : undefined} data-mood={mood(n)} data-say={open ? 'close' : say} aria-expanded={say === 'scroll' ? undefined : open} aria-controls={say === 'scroll' ? undefined : 'dot-panel'} onClick={press}>
        <i aria-hidden="true" style={{ '--r': `${radius(n.active) * 0.62}px` } as React.CSSProperties} /><span>{open ? 'Close' : SAYS[say]}</span>
      </button>
      {open && (
        <div className="dot-panel" id="dot-panel" ref={panel} role="dialog" aria-labelledby="dot-title">
          <h2 id="dot-title" tabIndex={-1}>This dot is you</h2>
          <p className="dot-big">{span(n.active)}</p>
          <p>That’s how long you’ve been here. The dot grows with it.</p>
          <ul>
            <li>{why(n)}</li>
            {longest && longest[1] > 8000 && Object.keys(n.pages).length > 1 && <li>You spent the longest on {names.current[longest[0]] ?? PAGES[longest[0]] ?? 'one page'}.</li>}
            {n.asked > 0 && <li>You asked {n.asked} {n.asked === 1 ? 'question' : 'questions'}.</li>}
            {n.who && <li>You told me {WHO[n.who]}.</li>}
            {n.from && <li>You came from {n.from}.</li>}
          </ul>
          <div className="dot-next">
            <Link className="btn" href={next.href} onClick={() => setOpen(false)}>{next.label}</Link>
            <a className="btn ghost" href={`mailto:${site.email}`}>Email me</a>
          </div>
          <p className="dot-small">These notes stay in this tab, and I don’t know your name. The site counts pages and clicks, without names. <Link href="/privacy" onClick={() => setOpen(false)}>What’s counted</Link> <button type="button" onClick={forget}>Forget my visit</button></p>
        </div>
      )}
    </>
  );
}
