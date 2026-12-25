'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { LENDERS } from '@/components/Turn';
import { palette } from '@/lib/palette';
import { SCENES, type Pen, type Scene } from './scenes';
import './story.css';

export type Say = { id: string; where: string; title: string; text: string };
type Point = { x: number; y: number; s: number };
const STEP = 0.72, SECONDS = 3.8, LETTERS = 'designbuildtestlisten';
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a: number, b: number, k: number) => a + (b - a) * k;
const ease = (k: number) => k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2;
/** A steady random number for each letter. */
const noise = (i: number) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const R1 = Float32Array.from({ length: 2400 }, (_, i) => noise(i)), R2 = Float32Array.from({ length: 2400 }, (_, i) => noise(i + 999));

/** Turn a drawing into `n` points, row by row like a page of text. Darker places get more and larger letters. */
function sample(scene: Scene, n: number): Point[] {
  const k = 3, c = document.createElement('canvas'); c.width = 200 * k; c.height = 100 * k; const g = c.getContext('2d', { willReadFrequently: true })!;
  g.setTransform(k, 0, 0, k, 50 * k, 0); scene.see(g); const d = g.getImageData(0, 0, c.width, c.height).data, at = (x: number, y: number) => d[(Math.min(c.height - 1, y) * c.width + Math.min(c.width - 1, x)) * 4 + 3] / 255;
  let ink = 0; for (let y = 0; y < c.height; y += 2) for (let x = 0; x < c.width; x += 2) ink += at(x, y);
  const row = clamp(Math.sqrt(ink * 4 / n) * 1.05, 2, 12), rows: number[] = []; for (let y = row / 2; y < c.height; y += row) rows.push(Math.round(y));
  let total = 0; for (const y of rows) for (let x = 0; x < c.width; x++) total += at(x, y);
  const each = total / n, out: Point[] = []; let sum = 0;
  rows.forEach((y, r) => { for (let q = 0; q < c.width; q++) { const x = r % 2 ? c.width - 1 - q : q, a = at(x, y); sum += a; while (sum >= each && out.length < n) { sum -= each; out.push({ x: x / k - 50, y: y / k, s: (0.62 + a * 0.5) * Math.min(1.25, row / 2.35) }); } } });
  while (out.length < n) out.push(out[out.length % Math.max(1, out.length - 1)] ?? { x: 50, y: 50, s: 0 });
  return out;
}

export default function Story({ says, intro, end }: { says: Say[]; intro: ReactNode; end: ReactNode }) {
  const track = useRef<HTMLDivElement>(null), stage = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), bar = useRef<HTMLElement>(null);
  const [on, setOn] = useState(0), [playing, setPlaying] = useState(false);
  const run = useRef(false);

  useEffect(() => {
    const c = canvas.current!, x = c.getContext('2d')!, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const look = palette({ ink: 'ink', soft: 'ink-2', mark: 'haldi', ring: 'sheet-ink', paper: 'paper' }, () => { atlas = null; wake(); });
    let W = 0, H = 0, D = 1, n = 0, pts: (Point[] | undefined)[] = [], atlas: HTMLCanvasElement | null = null, frame = 0, seen = true, shown = -1, boil = 0, moved = 0, px = -1e4, py = -1e4, stir = 0, S = 0, X0 = 0, Y0 = 0;
    const scene = (i: number) => pts[i] ??= sample(SCENES[i], n);
    const size = () => {
      const w = stage.current!.clientWidth, h = stage.current!.clientHeight; if (w === W && h === H) return; W = w; H = h; D = Math.min(w < 860 ? 1.75 : 2, devicePixelRatio || 1); c.width = W * D; c.height = H * D;
      const wide = W >= 860, count = wide ? 2300 : 1500; if (count !== n) { n = count; pts = []; }
      S = wide ? Math.min(W * 0.46, H * 0.74) : Math.min(W * 0.82, H * 0.38); X0 = wide ? W * 0.75 - S / 2 : (W - S) / 2; Y0 = wide ? (H - S) / 2 - H * 0.03 : H * 0.03; atlas = null; wake();
    };
    /* Every letter is drawn once at about its final size, then stamped. */
    const cell = () => Math.ceil(S / 100 * (n > 2000 ? 2.9 : 3.4) * D);
    const letters = () => { const u = cell(), a = document.createElement('canvas'); a.width = u * (LETTERS.length + 1); a.height = u; const g = a.getContext('2d')!; g.fillStyle = look.now.ink; g.font = `700 ${u * 0.86}px 'Hanken Grotesk Variable', sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; [...LETTERS].forEach((l, i) => g.fillText(l, u * (i + 0.5), u * 0.5)); g.beginPath(); g.arc(u * (LETTERS.length + 0.5), u / 2, u * 0.24, 0, 7); g.fill(); return a; };
    const where = () => { const b = track.current!.getBoundingClientRect(); return clamp(-b.top / (innerHeight * STEP), 0, SCENES.length - 1); };
    const cam = (s: Scene, p: number) => s.cam?.(p) ?? { s: 1, x: 50, y: 50, dx: 0 };
    const place = (q: Point, m: ReturnType<typeof cam>) => [(m.x + (q.x - m.x) * m.s + m.dx) / 100 * S + X0, (m.y + (q.y - m.y) * m.s) / 100 * S + Y0];
    const pen = (alpha: number): Pen => {
      const w = (i: number) => still ? 0 : (noise(i * 7 + boil * 13) - 0.5) * S * 0.006, P = (a: number[], i: number) => [a[0] / 100 * S + X0 + w(i), a[1] / 100 * S + Y0 + w(i + 50)];
      return {
        line: (list, t = 1) => { if (W >= 860 && list.some((a) => a[0] / 100 * S + X0 < W * 0.47)) return; x.globalAlpha = alpha; x.strokeStyle = look.now.ink; x.lineWidth = t / 100 * S; x.lineCap = x.lineJoin = 'round'; x.beginPath(); list.forEach((a, i) => { const q = P(a, i); if (i) x.lineTo(q[0], q[1]); else x.moveTo(q[0], q[1]); }); x.stroke(); },
        ring: (a, b, r, t = 1) => { const q = P([a, b], a); x.globalAlpha = alpha; x.strokeStyle = look.now.ink; x.lineWidth = t / 100 * S; x.beginPath(); x.arc(q[0], q[1], r / 100 * S, 0, 7); x.stroke(); },
        mark: (a, b, w1, h1) => { x.globalAlpha = alpha * 0.85; x.globalCompositeOperation = 'destination-over'; x.fillStyle = look.now.mark; x.fillRect(a / 100 * S + X0, b / 100 * S + Y0, w1 / 100 * S, h1 / 100 * S); x.globalCompositeOperation = 'source-over'; },
        type: (t, a, b, z) => { x.globalAlpha = alpha; x.fillStyle = look.now.ink; x.font = `600 ${z / 100 * S}px 'Hanken Grotesk Variable', sans-serif`; x.textAlign = 'center'; x.fillText(t, a / 100 * S + X0, b / 100 * S + Y0); },
      };
    };
    const draw = (now: number) => {
      frame = 0; if (!seen || document.hidden || !W) return; atlas ??= letters();
      const at = where(), i = Math.min(SCENES.length - 1, Math.round(at)), a = Math.min(SCENES.length - 2, Math.floor(at)), f = at - a;
      /* A scene holds the stage for a while, then hands over to the next one. */
      const k = still ? (f < 0.5 ? 0 : 1) : clamp((f - 0.34) / 0.4), pa = clamp(f + 0.5), pb = clamp(f - 0.5), A = SCENES[a], B = SCENES[a + 1], qa = scene(a), qb = scene(a + 1), ma = cam(A, still ? 0.5 : pa), mb = cam(B, still ? 0.5 : pb), u = cell(), wide = W >= 860, z0 = S / 100, ax = X0 + (ma.x * (1 - ma.s) + ma.dx) * z0, ay = Y0 + ma.y * (1 - ma.s) * z0, bx = X0 + (mb.x * (1 - mb.s) + mb.dx) * z0, by = Y0 + mb.y * (1 - mb.s) * z0, as = ma.s * z0, bs = mb.s * z0, tail = R1.length;
      if (now - moved < 260 || run.current) { const b = Math.floor(now / 125); if (b !== boil) boil = b; }
      x.setTransform(D, 0, 0, D, 0, 0); x.clearRect(0, 0, W, H);
      for (const [s, p, al] of [[A, pa, 1 - k], [B, pb, k]] as const) if (s.tint && al > 0) { const dark = /^rgb\((\d+)/.exec(look.now.paper)?.[1]; x.globalAlpha = al; x.fillStyle = `oklch(${Number(dark) < 90 ? 0.32 : 0.9} 0.09 ${s.tint(p)})`; x.fillRect(0, 0, W, H); }
      const unit = S / 100 * (n > 2000 ? 2.5 : 3);
      let shade = -1;
      for (let j = 0; j < n; j++) {
        const r = R1[j % tail], P = qa[j], Q = qb[j], e = k === 0 ? 0 : k === 1 ? 1 : ease(clamp(k * 1.5 - r * 0.5)), fly = e > 0 && e < 1 ? Math.sin(e * Math.PI) * S * 0.1 : 0;
        let X = (ax + P.x * as) * (1 - e) + (bx + Q.x * bs) * e + (r - 0.5) * 2 * fly, Y = (ay + P.y * as) * (1 - e) + (by + Q.y * bs) * e + (R2[j % tail] - 0.5) * 2 * fly;
        if (stir > 0.01) { const dx = X - px, dy = Y - py, d = Math.hypot(dx, dy), R = S * 0.16; if (d < R && d > 0.1) { const v = (1 - d / R) ** 2 * R * 0.5 * stir; X += dx / d * v; Y += dy / d * v; } }
        const z = unit * mix(P.s * ma.s, Q.s * mb.s, e), l = r < 0.4 ? LETTERS.length : j % LETTERS.length; if (z < 0.2 || X < -z || X > W + z) continue;
        const room = wide ? clamp((X - W * 0.46) / (W * 0.05)) : 1; if (!room) continue;
        if (room !== shade) { shade = room; x.globalAlpha = 0.92 * room; } x.drawImage(atlas, l * u, 0, u, u, X - z / 2, Y - z / 2, z, z);
      }
      if (k < 0.5) A.live?.(pen(1 - k * 2), still ? 1 : clamp(pa * 1.25 - 0.3)); else B.live?.(pen(k * 2 - 1), still ? 1 : clamp(pb * 1.25 + 0.0));
      const da = A.dot(still ? 0.7 : clamp(pa * 1.25 - 0.3)), db = B.dot(still ? 0.7 : clamp(pb * 1.25)), kd = ease(k), hop = Math.sin(kd * Math.PI) * S * 0.12; x.globalAlpha = 1; x.beginPath();
      x.arc(mix(da[0], db[0], kd) / 100 * S + X0, mix(da[1], db[1], kd) / 100 * S + Y0 - hop, mix(da[2], db[2], kd) / 100 * S, 0, 7); x.fillStyle = look.now.mark; x.fill(); x.lineWidth = 2.5; x.strokeStyle = look.now.ring; x.stroke();
      if (bar.current) bar.current.style.transform = `scaleX(${at / (SCENES.length - 1)})`;
      if (i !== shown) { shown = i; setOn(i); }
      if (now - moved < 260 || stir > 0.01) { if (now - moved > 260) stir *= 0.86; wake(); }
    };
    const wake = () => { if (!frame) frame = requestAnimationFrame(draw); };
    const scroll = () => { moved = performance.now(); wake(); };
    const move = (e: PointerEvent) => { if (still || e.pointerType !== 'mouse') return; const o = c.getBoundingClientRect(); px = e.clientX - o.left; py = e.clientY - o.top; stir = 1; moved = performance.now(); wake(); };
    const fit = new ResizeObserver(size); fit.observe(stage.current!); size();
    const view = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake(); }); view.observe(stage.current!);
    const lend = () => { const o = c.getBoundingClientRect(), m = cam(SCENES[0], 0.5); if (where() > 0.3) return []; return scene(0).filter((_, j) => j % 5 === 0).map((q) => { const [a, b] = place(q, m); return { x: o.left + a - 3, y: o.top + b - 2, w: 7, h: 4 }; }); };
    LENDERS.add(lend); addEventListener('scroll', scroll, { passive: true }); stage.current!.addEventListener('pointermove', move); document.addEventListener('visibilitychange', wake); document.fonts?.ready.then(() => { atlas = null; pts = []; wake(); });
    return () => { cancelAnimationFrame(frame); fit.disconnect(); view.disconnect(); look.end(); LENDERS.delete(lend); removeEventListener('scroll', scroll); document.removeEventListener('visibilitychange', wake); };
  }, []);

  /* Play moves the scroll bar at a steady pace. Any touch, wheel or key gives control back. */
  useEffect(() => {
    run.current = playing; if (!playing) return;
    const top = track.current!.getBoundingClientRect().top + scrollY, one = innerHeight * STEP, last = top + one * (SCENES.length - 1), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let y = scrollY >= last - 4 || scrollY < top ? top : scrollY, t = performance.now(), frame = 0, held = 0; scrollTo({ top: y, behavior: 'instant' });
    const step = (now: number) => { const d = Math.min(60, now - t); t = now; if (still) { held += d; if (held > SECONDS * 1000) { held = 0; y = Math.min(last, y + one); scrollTo({ top: y, behavior: 'instant' }); } } else { y += one / (SECONDS * 1000) * d; scrollTo({ top: Math.min(y, last), behavior: 'instant' }); } if (y >= last) return setPlaying(false); frame = requestAnimationFrame(step); };
    const stop = (e: Event) => { if (!(e.target as Element).closest?.('.tale-play')) setPlaying(false); };
    frame = requestAnimationFrame(step); for (const e of ['wheel', 'touchstart', 'keydown', 'pointerdown']) addEventListener(e, stop, { passive: true });
    return () => { cancelAnimationFrame(frame); for (const e of ['wheel', 'touchstart', 'keydown', 'pointerdown']) removeEventListener(e, stop); };
  }, [playing]);

  const button = (first: boolean) => <button type="button" className={first ? 'btn tale-play' : 'btn small tale-play'} onClick={() => setPlaying(!playing)}>{playing ? 'Pause' : first ? 'Play my story' : on === SCENES.length - 1 ? 'Play again' : 'Play'}</button>;
  return (
    <section className="tale-track" ref={track} aria-label="My story" style={{ height: `calc(100vh * ${(SCENES.length - 1) * STEP + 1})` }}>
      {SCENES.map((s, i) => <i key={s.id} id={s.id} style={{ top: `calc(100vh * ${i * STEP})` }} />)}
      <i id="bca" style={{ top: `calc(100vh * ${SCENES.findIndex((s) => s.id === 'first-job') * STEP})` }} />
      <div className="tale-stage" ref={stage}>
        <canvas ref={canvas} aria-hidden="true" />
        <ol className="tale-says wrap">
          <li data-on={on === 0 ? '' : undefined}>{intro}<div className="row">{button(true)}<a className="tale-skip" href="#path">Skip to my work history</a></div></li>
          {says.map((s, i) => <li key={s.id} data-on={on === i + 1 ? '' : undefined} data-tint={SCENES[i + 1].tint ? '' : undefined}><p className="tale-where">{s.where}</p><h2>{s.title}</h2><p>{s.text}</p></li>)}
          <li data-on={on === SCENES.length - 1 ? '' : undefined}>{end}</li>
        </ol>
        <div className="tale-bar wrap" data-on={on > 0 ? '' : undefined}>{button(false)}<div aria-hidden="true"><i ref={bar} /></div></div>
      </div>
    </section>
  );
}
