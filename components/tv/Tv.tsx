'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { monster, paint, SIZE, sun, type Key, type Show } from './shows';
import { tellDot } from '@/components/dot/bus';
import './tv.css';

type Channel = { name: string; about: string; show?: typeof sun; go?: string; art: string };
const CHANNELS: Channel[] = [
  { name: 'See the sun before you buy', about: 'From an app I made for home buyers', show: sun, art: '<rect width="160" height="100" fill="#26364f"/><circle cx="118" cy="28" r="13" fill="#ffd84d"/><path d="M30 80V38l24-12 24 12v42z" fill="#c9d2e0"/><path d="M54 26v54h24V38z" fill="#93a1b8"/><path d="M54 80L0 94v6h60l18-20z" fill="#18233a"/>' },
  { name: 'Monster’s ice cream day', about: 'From a game that teaches my child about everyday life', show: monster, art: '<rect width="160" height="100" fill="#5a3d8a"/><path d="M50 92V56a30 30 0 0 1 60 0v36z" fill="#7fdcb5"/><circle cx="70" cy="50" r="8" fill="#fff"/><circle cx="90" cy="50" r="8" fill="#fff"/><circle cx="71" cy="51" r="4"/><circle cx="91" cy="51" r="4"/><path d="M68 64q12 12 24 0z" fill="#3a2060"/>' },
  { name: 'Mix a colour', about: 'From a camera toy that lets children paint real things', show: paint, art: '<rect width="160" height="100" fill="#f1ede4"/><circle cx="62" cy="36" r="24" fill="#e5383b"/><circle cx="98" cy="36" r="24" fill="#ffd23f"/><circle cx="80" cy="58" r="24" fill="#2667c9"/><path d="M80 20a24 24 0 0 1 0 32 24 24 0 0 1 0-32z" fill="#f08a24"/>' },
  { name: 'Draw a kolam', about: 'One line around every dot', go: '#kolam', art: '<rect width="160" height="100" fill="#7a2f2a"/><g fill="none" stroke="#fff" stroke-width="2.5"><path d="M80 12c26 0 26 26 0 30s-26 30 0 30 26-26 0-30-26-30 0-30z"/><path d="M50 42c0-26 26-26 30 0s30 26 30 0-26-26-30 0-30 26-30 0z"/></g><g fill="#fff"><circle cx="80" cy="27" r="2.5"/><circle cx="80" cy="57" r="2.5"/><circle cx="65" cy="42" r="2.5"/><circle cx="95" cy="42" r="2.5"/></g>' },
  { name: 'The form that fools the test', about: 'A perfect score, and nobody can pay', go: '#form', art: '<rect width="160" height="100" fill="#20484a"/><rect x="42" y="10" width="76" height="60" rx="4" fill="#fff"/><path d="M50 22h40M50 34h60M50 46h60" stroke="#20484a" stroke-width="4"/><path d="M84 58h26" stroke="#c33" stroke-width="7" stroke-dasharray="4 4"/>' },
  { name: 'A model in your browser', about: 'Let a small AI build a screen, then grade it', go: '#generate', art: '<rect width="160" height="100" fill="#30343d"/><g stroke="#ffd84d" stroke-width="1.5" fill="#30343d"><path d="M44 18L80 18L116 18M44 18L80 42L116 18M44 42L80 18L116 42M44 42L80 42L116 42M44 42L80 66L116 42M44 66L80 42L116 66M44 66L80 66L116 66"/><circle cx="44" cy="18" r="5"/><circle cx="44" cy="42" r="5"/><circle cx="44" cy="66" r="5"/><circle cx="80" cy="18" r="5"/><circle cx="80" cy="42" r="5"/><circle cx="80" cy="66" r="5"/><circle cx="116" cy="18" r="5"/><circle cx="116" cy="42" r="5"/><circle cx="116" cy="66" r="5"/></g>' },
];
const KEYS: Record<string, Key | 'b'> = { ArrowLeft: 'l', ArrowRight: 'r', ArrowUp: 'u', ArrowDown: 'd', Enter: 'o', ' ': 'o', Escape: 'b' };

/** Passion TV. The remote below it works, and so do the arrow keys when the TV is selected. */
export default function Tv() {
  const [on, setOn] = useState(-1);
  const [pick, setPick] = useState(0);
  const [line, setLine] = useState('');
  const canvas = useRef<HTMLCanvasElement>(null), screen = useRef<HTMLDivElement>(null), marker = useRef<HTMLElement>(null), show = useRef<Show | null>(null);
  const tune = useCallback((i: number) => { const c = CHANNELS[i]; tellDot({ note: 'tried' }); setPick(i); if (c.go) { document.querySelector(c.go)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); return; } setOn(i); }, []);

  useEffect(() => {
    if (on < 0) { show.current = null; tellDot({ visit: null }); return; }
    const x = canvas.current!.getContext('2d')!, still = matchMedia('(prefers-reduced-motion: reduce)').matches; setLine('');
    const s = show.current = CHANNELS[on].show!({ x, say: setLine, still }); let frame = 0, last = performance.now(), seen = true;
    const step = (now: number) => { frame = 0; if (!seen) return; x.clearRect(0, 0, ...SIZE); const p = s.frame(now, Math.min(50, now - last)); last = now; const m = marker.current; if (p && m) { m.style.left = `${p[0] / SIZE[0] * 100}%`; m.style.top = `${p[1] / SIZE[1] * 100}%`; tellDot({ visit: m, snap: true }); } frame = requestAnimationFrame(step); };
    const view = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && !frame) frame = requestAnimationFrame(step); if (!seen) tellDot({ visit: null }); }); view.observe(canvas.current!);
    frame = requestAnimationFrame(step); screen.current?.focus({ preventScroll: true });
    return () => { cancelAnimationFrame(frame); view.disconnect(); tellDot({ visit: null }); };
  }, [on]);

  const press = (k: Key | 'b') => {
    if (k === 'b') { setOn(-1); return; }
    if (on >= 0) { show.current?.key(k); return; }
    if (k === 'o') { tune(pick); return; }
    const r = Math.floor(pick / 3), c = pick % 3; setPick(k === 'l' ? pick - (c ? 1 : 0) : k === 'r' ? pick + (c < 2 ? 1 : 0) : k === 'u' ? pick - (r ? 3 : 0) : pick + (r ? 0 : 3));
  };
  const key = (e: React.KeyboardEvent) => { const k = KEYS[e.key]; if (!k || (k === 'b' && on < 0)) return; e.preventDefault(); press(k); };
  return (
    <section className="tv-room" id="tv" aria-labelledby="tv-name">
      <div className="tv">
        <div className="tv-screen" ref={screen} tabIndex={0} role="group" aria-label={on < 0 ? 'Passion TV. Arrow keys choose a channel, Enter opens it' : `${CHANNELS[on].name}. Arrow keys and Enter play, Escape goes back`} onKeyDown={key} data-on={on >= 0 || undefined}>
          {on < 0 ? <div className="tv-guide">
            <h2 id="tv-name">Passion <b>TV</b></h2>
            {CHANNELS.map((c, i) => <button key={c.name} type="button" tabIndex={-1} className="tv-tile" aria-current={i === pick || undefined} onClick={() => tune(i)}><svg viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true" dangerouslySetInnerHTML={{ __html: c.art }} /><span>{c.name}</span></button>)}
          </div> : <><h2 id="tv-name" className="visually-hidden">Passion TV: {CHANNELS[on].name}</h2><canvas ref={canvas} width={SIZE[0]} height={SIZE[1]} aria-hidden="true" /><i ref={marker} className="tv-marker" aria-hidden="true" /></>}
        </div>
      </div>
      <p className="tv-line" aria-live="polite">{on < 0 ? CHANNELS[pick].about : line}</p>
      <div className="tv-remote" role="group" aria-label="Remote control">
        <button type="button" className="u" aria-label="Up" onClick={() => press('u')}>▲</button>
        <button type="button" className="l" aria-label="Left" onClick={() => press('l')}>◀</button>
        <button type="button" className="o" onClick={() => press('o')}>OK</button>
        <button type="button" className="r" aria-label="Right" onClick={() => press('r')}>▶</button>
        <button type="button" className="d" aria-label="Down" onClick={() => press('d')}>▼</button>
        <button type="button" className="b" onClick={() => press('b')} disabled={on < 0}>Back</button>
      </div>
    </section>
  );
}
