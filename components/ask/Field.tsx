'use client';
import { useCallback, useEffect, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { arrange, PICTURES, type Arrange, type Box, type Label, type Line } from '@/lib/ask/field';
import { PLACES } from '@/lib/ask/places';
import { palette } from '@/lib/palette';
import { DOT_HELD, tellDot } from '@/components/dot/bus';

/** A very short sentence brings the one before it, so it makes sense on its own. */
export type Sentence = { text: string; before: string; source: string; url: string };
export type FieldApi = { rect: (i: number) => DOMRect | null; visit: (i: number) => void; order: (o: Arrange) => void };
/** `over` lifts the sentence clear of a finger or the dragged dot. */
type Open = { i: number; how: 'near' | 'kept' | 'shown'; over?: boolean };
type Props = { lines: Line[]; starts: number[]; small: boolean; heat: Map<number, number>; won: number[]; say: string; api: React.Ref<FieldApi>; load: () => Promise<Sentence[]>; how: () => void };

const WAYS: { order: Arrange; say: string }[] = [{ order: 'page', say: 'Back to a page' }, { order: 'time', say: 'Sort by year' }, { order: 'project', say: 'Sort by project' }, { order: 'triangle', say: 'Draw a picture' }, { order: 'temple', say: 'Draw another' }, { order: 'monster', say: 'Draw one more' }];
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const ease = (t: number) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/** Every sentence on this site as a bar. Read one, light some up by typing, or rearrange them all. */
export default function Field({ lines, starts, small, heat, won, say, api, load, how }: Props) {
  const slot = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), reader = useRef<HTMLDivElement>(null), spot = useRef<HTMLElement>(null);
  const engine = useRef<Engine | null>(null), texts = useRef<Sentence[] | null>(null), touched = useRef(false);
  const [, ready] = useState(0);
  const [order, setOrder] = useState<Arrange>('page');
  const [open, setOpen] = useState<Open | null>(null);
  const [labels, setLabels] = useState<Label[]>([]);
  const seen = useRef(new Set<number>()); const [count, setCount] = useState(0);
  const now = useRef(open); now.current = open;
  const kind = useRef(order); kind.current = order;
  const picture = PICTURES.find((p) => p.kind === order);

  const get = useCallback(async () => { if (!texts.current) { texts.current = await load(); ready((v) => v + 1); } return texts.current; }, [load]);
  /* Each look has a number. If the finger has gone by the time the words load, that look is dropped. */
  const look = useRef(0);
  const read = useCallback((i: number, how: Open['how'], over = false) => { if (how !== 'shown') touched.current = true; const id = ++look.current; get().then(() => id === look.current && setOpen((o) => o?.i === i && o.how === how ? o : { i, how, over })).catch(() => {}); }, [get]);

  useImperativeHandle(api, () => ({
    rect: (i) => { const b = engine.current?.goal(i), o = slot.current?.getBoundingClientRect(); return b && o ? new DOMRect(o.left + b.x, o.top + b.y, b.w, b.h) : null; },
    visit: (i) => { const b = engine.current?.goal(i); if (!b || !spot.current) return; spot.current.style.transform = `translate(${b.x + Math.min(b.w / 2, 12)}px, ${b.y + b.h / 2}px)`; tellDot({ visit: spot.current, snap: true }); },
    order: setOrder,
  }), []);

  useEffect(() => {
    const e = engine.current = makeEngine(canvas.current!, lines), box = slot.current!, timers: ReturnType<typeof setTimeout>[] = [];
    const size = new ResizeObserver(() => setLabels(e.size(box.clientWidth, box.clientHeight))); size.observe(box);
    const idle = window.requestIdleCallback ?? ((f: () => void) => window.setTimeout(f, 600)), first = () => { get().catch(() => {}); };
    /* Once per visit: the triangle becomes the page, then the dot opens one sentence to show how this works. */
    let fresh = !calm(); try { if (sessionStorage.getItem('field-seen')) fresh = false; sessionStorage.setItem('field-seen', '1'); } catch { /* private windows */ }
    if (fresh) {
      e.start('triangle'); timers.push(setTimeout(() => { if (kind.current === 'page') setLabels(e.arrange('page')); }, 850));
      timers.push(setTimeout(async () => { await get().catch(() => null); if (!touched.current && scrollY < 40) read(starts[0], 'shown'); }, 2300), setTimeout(() => setOpen((o) => o?.how === 'shown' ? null : o), 6400));
    } else { e.start('page'); idle(first); }
    const other = (ev: PointerEvent) => { touched.current = true; if (now.current?.how === 'shown' || !box.contains(ev.target as Node)) { look.current++; setOpen(null); } };
    const key = (ev: KeyboardEvent) => { touched.current = true; if (ev.key === 'Escape') { look.current++; setOpen(null); } };
    const held = (ev: Event) => { const d = (ev as CustomEvent).detail as { x: number; y: number; done: boolean }, o = box.getBoundingClientRect(), x = d.x - o.left, y = d.y - o.top;
      if (x < 0 || y < 0 || x > o.width || y > o.height) { if (now.current?.how === 'near') setOpen(null); return; } read(e.near(x, y), d.done ? 'kept' : 'near', true); };
    addEventListener('pointerdown', other); addEventListener('keydown', key); addEventListener(DOT_HELD, held);
    return () => { timers.forEach(clearTimeout); size.disconnect(); e.end(); removeEventListener('pointerdown', other); removeEventListener('keydown', key); removeEventListener(DOT_HELD, held); };
  }, [lines, starts, get, read]);

  /* Before anyone asks, a few good sentences glow. Each stops once it has been read. */
  const quiet = !small && !say && !heat.size && !won.length;
  useEffect(() => { engine.current?.light(quiet ? new Map(starts.filter((i) => !seen.current.has(i)).map((i) => [i, 1])) : heat, won, quiet); }, [heat, won, quiet, starts, count]);
  useEffect(() => { if (small) setOrder('page'); }, [small]);
  const begun = useRef(false);
  useEffect(() => { if (!begun.current) { begun.current = true; return; } setLabels(engine.current!.arrange(order)); setOpen(null); }, [order]);

  /* The open sentence sits over its own bar, and the bars around it make room. */
  useLayoutEffect(() => {
    const e = engine.current, el = reader.current, box = slot.current; if (!e || !box) return;
    if (!open || !el) { e.part(null); if (open === null && !won.length) tellDot({ visit: null }); return; }
    const b = e.goal(open.i), w = el.offsetWidth, h = el.offsetHeight, x = clamp(b.x + b.w / 2 - w / 2, 0, box.clientWidth - w), mid = open.over ? (b.y > 104 ? b.y - h - 26 : b.y + b.h + 34) : b.y + b.h / 2 - h / 2, y = clamp(mid, 0, Math.max(0, box.clientHeight - h));
    el.style.transform = `translate(${x}px, ${y}px)`; e.part({ x, y, w, h }, open.i, open.over);
    if (spot.current) spot.current.style.transform = `translate(${x}px, ${y}px)`;
    if (open.how !== 'near' || !document.querySelector('.dot:active')) tellDot({ visit: spot.current, snap: true });
    const t = setTimeout(() => { if (open.how === 'shown' || seen.current.has(open.i)) return; seen.current.add(open.i); e.seen(open.i); setCount(seen.current.size); }, open.how === 'near' ? 380 : 0);
    return () => clearTimeout(t);
  }, [open, labels, won.length]);

  const point = (ev: React.PointerEvent) => {
    if (open?.how === 'kept' || (ev.pointerType !== 'mouse' && !ev.buttons) || (ev.target as Element).closest('a, button')) return;
    const o = slot.current!.getBoundingClientRect(); read(engine.current!.near(ev.clientX - o.left, ev.clientY - o.top), 'near', ev.pointerType !== 'mouse');
  };
  const from = useRef([0, 0]), lifted = useRef(0);
  const lift = (ev: React.PointerEvent) => { if (ev.pointerType === 'mouse' || now.current?.how !== 'near') return; if (Math.hypot(ev.clientX - from.current[0], ev.clientY - from.current[1]) > 8) lifted.current = performance.now(); read(now.current.i, 'kept', true); };
  const leave = () => { if (now.current?.how !== 'kept' && !lifted.current) look.current++; setOpen((o) => o?.how === 'near' ? null : o); };
  const keep = (ev: React.MouseEvent) => { if ((ev.target as Element).closest('a, button')) return; if (performance.now() - lifted.current < 500) return; const o = slot.current!.getBoundingClientRect(); read(open?.how === 'near' ? open.i : engine.current!.near(ev.clientX - o.left, ev.clientY - o.top), 'kept'); tellDot({ note: 'opened' }); };
  const surprise = async () => { const t = await get().catch(() => null); if (!t) return; const best = starts.filter((i) => !seen.current.has(i)), good = best.length ? best : t.flatMap((s, i) => s.text.length > 45 && s.text.length < 150 && !seen.current.has(i) ? [i] : []); if (good.length) read(good[best.length ? 0 : Math.floor(Math.random() * good.length)], 'kept'); };
  const s = open && texts.current?.[open.i];
  /* One button that says what it will do next. */
  const next = WAYS[(WAYS.findIndex((w) => w.order === order) + 1) % WAYS.length];

  return (
    <div className="field" data-small={small || undefined} data-tall={order === 'time' || order === 'project' || undefined}>
      <div className="field-top"><p className="field-say" role="status">{say || (picture ? <>{picture.say}. <Link href={picture.href}>{picture.link}</Link></> : count >= 4 ? <>You’ve read {count} of my {lines.length} sentences. <Link href="/hire#time">Hear the rest from me</Link></> : count ? `You’ve read ${count} of the ${lines.length} sentences on this site.` : `${lines.length} sentences from this site.${quiet ? ' Start with a yellow one.' : ' One bar each.'}`)}</p>{!small && <button type="button" onClick={how}>See how it works</button>}</div>
      <div className="field-slot" ref={slot} onPointerMove={point} onPointerUp={lift} onPointerDown={(ev) => { from.current = [ev.clientX, ev.clientY]; lifted.current = 0; }} onPointerCancel={() => { look.current++; setOpen((o) => o?.how === 'near' ? null : o); }} onPointerLeave={leave} onClick={keep}>
        <canvas ref={canvas} aria-hidden="true" />
        {labels.map((l) => <span key={l.text} className="field-label" style={{ left: l.x, top: l.y - 16, maxWidth: l.w }}>{l.text}</span>)}
        <i className="field-spot" ref={spot} aria-hidden="true" />
        {s && <div className="field-read" ref={reader} data-how={open.how} aria-live={open.how === 'kept' ? 'polite' : undefined} aria-hidden={open.how === 'kept' ? undefined : true}>
          <p>{s.before && <span>{s.before} </span>}{s.text}</p>
          {open.how === 'kept' ? <div><Link href={s.url}>{s.source}</Link><button type="button" onClick={() => read((open.i + 1) % lines.length, 'kept')}>Next sentence</button></div> : <small>{s.source}</small>}
        </div>}
      </div>
      <div className="field-ways">
        <button type="button" onClick={surprise}>Open one for me</button>
        <button type="button" onClick={() => setOrder(next.order)}>{next.say}</button>
      </div>
    </div>
  );
}

type Engine = ReturnType<typeof makeEngine>;
/** Moves and draws the bars. It stops drawing as soon as nothing is moving. */
function makeEngine(canvas: HTMLCanvasElement, lines: Line[]) {
  const c = canvas.getContext('2d')!, n = lines.length, still = calm(), LAST = 420, MOVE = 760;
  const at = new Float32Array(n * 4), from = new Float32Array(n * 4), wait = new Float32Array(n), glow = new Float32Array(n), aim = new Float32Array(n), read = new Uint8Array(n);
  let to: Box[] = [], kind: Arrange = 'page', W = 0, H = 0, t0 = -1, frame = 0, last = 0, winners = new Set<number>(), some = 0, someAim = 0;
  let lens: Box | null = null, want: Box | null = null, k = 0, chosen = -1, apart = false;
  const look = palette({ line: 'field', mark: 'haldi', wash: 'haldi-wash', ink: 'ink' }, () => wake());
  function lay() { if (!W || !H) return []; const small = H < 300 && (kind === 'time' || kind === 'project'), r = arrange(small ? 'page' : kind, lines, { x: 0, y: 0, w: W, h: H }, PLACES); to = r.at; return r.labels; }
  function go(now: boolean) {
    if (!to.length) return; from.set(at); t0 = now || still ? -1 : performance.now();
    to.forEach((b, i) => { if (t0 < 0) at.set([b.x, b.y, b.w, b.h], i * 4); wait[i] = (b.x / W * 0.35 + b.y / H * 0.65) * LAST; }); wake();
  }
  function draw(now: number) {
    frame = 0; const dt = Math.min(40, now - last || 16); last = now; let busy = false;
    if (t0 >= 0) { busy = true; const t = now - t0; to.forEach((b, i) => { const e = ease(clamp((t - wait[i]) / MOVE, 0, 1)), j = i * 4; at[j] = from[j] + (b.x - from[j]) * e; at[j + 1] = from[j + 1] + (b.y - from[j + 1]) * e; at[j + 2] = from[j + 2] + (b.w - from[j + 2]) * e; at[j + 3] = from[j + 3] + (b.h - from[j + 3]) * e; }); if (t > LAST + MOVE) t0 = -1; }
    const f = still ? 1 : 1 - Math.exp(-dt / 70), kAim = want ? 1 : 0; k += (kAim - k) * f; if (Math.abs(kAim - k) > 0.004) busy = true; else k = kAim;
    if (want) { const goal: Box = want, l: Box = lens ?? { ...goal }; for (const p of ['x', 'y', 'w', 'h'] as const) { l[p] += (goal[p] - l[p]) * f; if (Math.abs(goal[p] - l[p]) > 0.3) busy = true; } lens = l; } else if (!k) lens = null;
    some += (someAim - some) * f; if (Math.abs(someAim - some) > 0.01) busy = true; else some = someAim;
    c.clearRect(0, 0, W, H);
    const cy = lens ? lens.y + lens.h / 2 : 0, cx = lens ? lens.x + lens.w / 2 : 0;
    for (let i = 0; i < n; i++) {
      const j = i * 4, w = at[j + 2], x = at[j]; let y = at[j + 1], h = at[j + 3];
      glow[i] += (aim[i] - glow[i]) * f; if (Math.abs(aim[i] - glow[i]) > 0.01) busy = true; else glow[i] = aim[i];
      if (lens && k) {
        const near = Math.max(0, Math.max(x - cx, cx - x - w) - lens.w / 2), side = near ? Math.max(0, 1 - near / 240) : 1, half = (lens.h / 2 + 6) * k * side * side * (3 - 2 * side);
        if (half > 0.2) { const d = y + h / 2 - cy, up = d < 0, reach = Math.min(half * 2 + 90, Math.max(half, up ? cy : H - cy)), m = Math.abs(d); if (m < reach) { const s = (reach - half) / reach, y2 = half + m * s; h *= Math.max(0, s); y = cy + (up ? -y2 : y2) - h / 2; } }
      }
      if (i === chosen && !apart && k > 0.5) continue;
      const g = i === chosen && k ? 1 : glow[i]; c.globalAlpha = 1 - some * 0.45 * (1 - g); c.fillStyle = read[i] ? look.now.wash : look.now.line; c.fillRect(x, y, w, h);
      if (g > 0.01) { c.globalAlpha = g; c.fillStyle = look.now.mark; c.fillRect(x, y, w, h); }
      if (winners.has(i) || g > 0.95) { c.globalAlpha = winners.has(i) ? 1 : (g - 0.95) * 20; c.strokeStyle = look.now.ink; c.lineWidth = winners.has(i) ? 1.5 : 1; c.strokeRect(x - 1.5, y - 1.5, Math.max(w, 5) + 3, h + 3); }
    }
    c.globalAlpha = 1; if (busy) wake();
  }
  function wake() { if (!frame && W) frame = requestAnimationFrame(draw); }
  return {
    start(k0: Arrange) { kind = k0; lay(); go(true); },
    arrange(k0: Arrange) { kind = k0; const l = lay(); go(false); return l; },
    size(w: number, h: number) { const first = !W, d = Math.min(2, devicePixelRatio || 1); if (w === W && h === H) return lay(); W = w; H = h; canvas.width = w * d; canvas.height = h * d; c.setTransform(d, 0, 0, d, 0, 0); const l = lay(); go(first); if (!first) draw(performance.now()); return l; },
    light(heat: Map<number, number>, won: number[], quiet: boolean) { aim.fill(0); heat.forEach((v, i) => { aim[i] = v; }); won.forEach((i) => { aim[i] = 1; }); winners = new Set(won); someAim = !quiet && (heat.size || won.length) ? 1 : 0; wake(); },
    part(box: Box | null, i = -1, over = false) { want = box; chosen = i; apart = over; wake(); },
    seen(i: number) { read[i] = 1; wake(); },
    goal: (i: number) => to[i] ?? { x: 0, y: 0, w: 0, h: 0 },
    near(x: number, y: number) { let best = 0, top = Infinity; to.forEach((b, i) => { const dx = Math.max(b.x - x, 0, x - b.x - b.w), dy = Math.max(b.y - y, 0, y - b.y - b.h), d = Math.hypot(dx, dy * 2) - (aim[i] === 1 ? 14 : 0); if (d < top) { top = d; best = i; } }); return best; },
    end() { cancelAnimationFrame(frame); look.end(); },
  };
}
