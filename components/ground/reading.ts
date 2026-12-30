import type { Ground } from './paper';

/* What held someone's attention, worked out from what is on their screen. It stays in the page's memory and ends with the visit. */
export type Stop = { id: string; kin?: string; name: string; short: string; ms: number };
export type Visit = { stops: Stop[]; ms: number; checked: boolean; prints: number; marks: number };
/** A part of the page. It runs to the bottom of its element, or down to the next heading. kin names the forms it belongs to. */
export type Place = { el: Element; to?: Element; kin?: string; id: string; name: string; short: string };

export function reading(paper: Ground, places: Place[], signal: AbortSignal) {
  const listen = { passive: true, signal };
  const stops: Stop[] = [], rested = new Set<string>(); let ms = 0, awake = performance.now(), checked = false, hand = 0, hx = innerWidth / 2, over: Place | null = null, lastY = scrollY;
  const stir = () => { awake = performance.now(); };
  for (const t of ['pointermove', 'pointerdown', 'keydown', 'scroll', 'touchstart']) addEventListener(t, stir, listen);
  const box = (p: Place) => { const b = p.el.getBoundingClientRect(), bottom = p.to ? p.to.getBoundingClientRect().top - 24 : b.bottom; return { left: b.left, width: b.width, top: b.top, bottom: Math.max(b.bottom, bottom) }; };
  const find = (e: Element | null) => places.find((p) => e && p.el.contains(e)) ?? null;
  addEventListener('pointermove', (e) => { if (e.pointerType === 'touch') return; hand = performance.now(); hx = e.pageX; over = find(e.target as Element); }, listen);
  addEventListener('touchstart', (e) => { hx = e.touches[0].pageX; }, listen);
  /* Eyes go along the lines on the way down. The trail does the same, inside the words on screen. */
  const follow = () => {
    if (Math.abs(scrollY - lastY) < 14) return; lastY = scrollY; const y = scrollY + innerHeight * (0.3 + 0.3 * scrollY / Math.max(1, document.body.scrollHeight - innerHeight)), p = here(); if (!p) return;
    const b = p.el.getBoundingClientRect(); paper.read(b.left + b.width * (0.5 + 0.42 * Math.sin(y / 74)), y);
  };
  addEventListener('scroll', follow, listen);
  addEventListener('focusin', (e) => { const el = e.target as Element, p = find(el); if (!p || !el.matches(':focus-visible')) return; over = p; hand = performance.now(); const b = el.getBoundingClientRect(); paper.read(b.left + b.width / 2 + scrollX, b.top + b.height / 2 + scrollY); }, listen);
  document.addEventListener('click', (e) => { if ((e.target as Element).closest?.('.sample button')) checked = true; }, { capture: true, signal });

  /** The hand says best what is being read. Without one, it is whatever sits on the reading line. */
  function here() {
    if (over && performance.now() - hand < 6000) { const b = box(over); if (b.bottom > 0 && b.top < innerHeight) return over; }
    const y = innerHeight * 0.42; let best: Place | null = null, far = 1e9;
    for (const p of places) { const b = box(p), d = y < b.top ? b.top - y : y > b.bottom ? y - b.bottom : 0, side = Math.abs(b.left + b.width / 2 - hx) / 1e4; if (d + side < far) { far = d + side; best = p; } } return far < innerHeight * 0.3 ? best : null;
  }
  const spent = new Map<string, number>();
  const tick = setInterval(() => {
    if (document.hidden || performance.now() - awake > 20000 || document.querySelector('dialog[open]')) return; ms += 250; const p = here(); if (!p) return;
    const last = stops[stops.length - 1]; if (last?.id === p.id) last.ms += 250; else { if (last && last.ms < 750) stops.pop(); const before = stops[stops.length - 1]; if (before?.id === p.id) before.ms += 250; else stops.push({ id: p.id, kin: p.kin, name: p.name, short: p.short, ms: 250 }); }
    const all = (spent.get(p.id) ?? 0) + 250; spent.set(p.id, all);
    // Three seconds is a stop. It leaves a dot in the margin, and later a dot in the kolam.
    if (all >= 3000 && !rested.has(p.id)) { const head = (p.el.querySelector('h1, h2, h3, blockquote') ?? p.el).getBoundingClientRect(), edge = p.el.getBoundingClientRect(); rested.add(p.id); paper.rest(Math.max(9, Math.min(head.left, edge.left + 40) - 16), head.top + scrollY + Math.min(18, head.height / 2), edge.left + edge.width / 2); }
  }, 250);
  signal.addEventListener('abort', () => clearInterval(tick));
  return {
    visit: (): Visit => { const s = paper.sheet(); return { stops: stops.filter((x) => x.ms >= 750), ms, checked, prints: s.prints.filter((p) => p.p >= 0).length, marks: s.marks.length }; },
    idle: () => performance.now() - awake, forget: () => { stops.length = 0; rested.clear(); spent.clear(); ms = 0; checked = false; },
  };
}

const total = (v: Visit) => { const m = new Map<string, Stop>(); for (const s of v.stops) { const x = m.get(s.id); m.set(s.id, x ? { ...x, ms: x.ms + s.ms } : { ...s }); } return [...m.values()]; };
export const longest = (v: Visit) => total(v).sort((a, b) => b.ms - a.ms)[0];
/** The order things were first seen in, with the time each one held. */
export const order = (v: Visit) => total(v);

/** What the path shows, said plainly. It describes the visit and never the visitor. */
export function tell(v: Visit): { title: string; text: string } {
  const all = total(v), top = longest(v), first = v.stops[0], secs = (n: number) => { const s = Math.round(n / 1000); return s < 60 ? `${s} second${s === 1 ? '' : 's'}` : `about ${Math.round(s / 60)} minute${Math.round(s / 60) === 1 ? '' : 's'}`; };
  if (!top || !first) return { title: 'You left a mark', text: 'A short visit still draws a line. This one is yours.' };
  const back = v.stops.find((s, i) => s.ms >= 2500 && v.stops.slice(0, i).some((p) => p.id === s.id && p.ms >= 1500)), path = first.id === top.id ? `You began with ${first.name}, and it held you longest: ${secs(top.ms)}.` : `You began with ${first.name} and stayed longest with ${top.name}: ${secs(top.ms)}.`;
  const extra = back && back.id !== top.id ? ` You also went back to ${back.name}.` : v.marks ? ' You kept some words, too.' : '';
  if (v.checked) return { title: 'You checked the source', text: `The AI said 60 days, and you looked at the page before you believed it. ${path}` };
  if (back) return { title: 'You went back for a second look', text: `${path}${extra || ` Then you came back to ${back.name}.`}` };
  if (v.marks) return { title: 'You kept the words', text: `Most people scroll past. You stopped and marked something. ${path}` };
  if (v.ms < 25000) return { title: 'You took the quick path', text: `${path} There’s more here when you have time.` };
  if (['checks', 'tyres', 'loans', 'work'].includes(top.id)) return { title: 'You went to the work', text: `${path}${extra}` };
  if (all.length >= 5) return { title: 'You took it all in', text: `You stopped at ${all.length} places. ${path}${extra}` };
  return { title: 'You took your time', text: `${path}${extra}` };
}
