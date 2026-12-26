'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { LENDERS } from '@/components/Turn';
import { palette } from '@/lib/palette';
import { PLACES, SCENES, type Pen, type Scene } from './scenes';
import { SIDE, tone } from './portrait';
import './story.css';

export type Say = { id: string; where: string; title: string; text?: string };
type Point = { x: number; y: number; w: number; h: number; a: number; g: number; l: number };
const STEP = 0.72, SECONDS = 3.6, LEVELS = 10, LAST = SCENES.length - 1, LENGTH = PLACES[LAST];
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a: number, b: number, k: number) => a + (b - a) * k;
const ease = (k: number) => k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2;
/** A steady random number for each letter. */
const noise = (i: number) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const R1 = Float32Array.from({ length: 2400 }, (_, i) => noise(i)), R2 = Float32Array.from({ length: 2400 }, (_, i) => noise(i + 999));

/** My face, set as lines of text. Darker places get a heavier letter. On a dark page, light and dark swap so it isn't a negative. */
function face(cols: number, words: string, dark: boolean): Point[] {
  const w = 100 / cols, h = w * 1.76, out: Point[] = [];
  for (let y = h / 2; y < 100; y += h) for (let x = w / 2; x < 100; x += w) {
    const t = tone(x / 100, y / 100); if (t < 0) continue;
    const fade = clamp((100 - y) / 17) * clamp((100 - x) / 8), a = (dark ? 0.1 + 0.9 * (1 - t) : t) * fade;
    out.push({ x, y, w: w * 0.9, h: h * 0.4, a: (0.16 + 0.84 * a) * Math.min(1, fade * 1.6), g: words.charCodeAt(out.length % words.length), l: Math.min(LEVELS - 1, Math.floor(a * LEVELS)) });
  }
  return out;
}

/** The same face as one soft shade, to sit behind the letters. */
function shadow(ink: string, dark: boolean) {
  const c = document.createElement('canvas'); c.width = c.height = SIDE; const g = c.getContext('2d')!, m = g.createImageData(SIDE, SIDE), rgb = ink.match(/\d+/g)!.map(Number);
  for (let y = 0; y < SIDE; y++) for (let x = 0; x < SIDE; x++) {
    const t = tone((x + 0.5) / SIDE, (y + 0.5) / SIDE), i = (y * SIDE + x) * 4; if (t < 0) continue;
    m.data.set([rgb[0], rgb[1], rgb[2], 255 * (dark ? 0.5 * (1 - t) : 0.62 * t ** 1.2) * clamp((SIDE - y) / SIDE / 0.17) * clamp((SIDE - x) / SIDE / 0.08)], i);
  }
  g.putImageData(m, 0, 0); return c;
}

/** Turn a drawing into rows of thin bars, like the ones on Home, then cut the bars into `n` pieces so every letter has a place to go. */
function bars(scene: Scene, n: number): Point[] {
  const k = 4, c = document.createElement('canvas'); c.width = 200 * k; c.height = 100 * k; const g = c.getContext('2d', { willReadFrequently: true })!;
  g.setTransform(k, 0, 0, k, 50 * k, 0); scene.see!(g); const d = g.getImageData(0, 0, c.width, c.height).data, row = scene.row ?? 1.7;
  const runs: { x: number; y: number; w: number; a: number }[] = []; let i = 0;
  for (let y = row / 2; y < 100; y += row) {
    const line = Math.floor(y * k) * c.width; let from = -1, sum = 0, max = 0;
    const end = (q: number) => { if (from >= 0 && q - from > 1) runs.push({ x: from / k - 50, y, w: (q - from) / k, a: sum / (q - from) }); from = -1; sum = 0; };
    for (let q = 0; q < c.width; q++) {
      const a = d[(line + q) * 4 + 3] / 255, on = a > 0.06;
      if (from >= 0 && (!on || Math.abs(a - sum / (q - from)) > 0.18 || q - from > max)) { const full = on && q - from > max; end(q); if (full) q += Math.round(0.55 * k); }
      if (on && from < 0) { from = q; max = (3 + noise(i++) * 8) * k; }
      if (from >= 0) sum += a;
    }
    end(c.width);
  }
  const all = runs.reduce((v, r) => v + r.w, 0), out: Point[] = []; let done = 0;
  runs.forEach((r) => { const before = Math.round(done / all * n); done += r.w; const m = Math.round(done / all * n) - before; for (let q = 0; q < m; q++) out.push({ x: r.x + r.w * (q + 0.5) / m, y: r.y, w: r.w / m + 0.06, h: row * (0.2 + 0.4 * r.a), a: 0.35 + 0.6 * r.a, g: 0, l: 0 }); });
  while (out.length < n) out.push({ ...(out[0] ?? { x: 50, y: 50, g: 0, l: 0 }), w: 0, h: 0, a: 0 } as Point);
  return out;
}

export default function Story({ says, words, intro, end }: { says: Say[]; words: string; intro: ReactNode; end: ReactNode }) {
  const track = useRef<HTMLDivElement>(null), stage = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), bar = useRef<HTMLElement>(null);
  const [on, setOn] = useState(0), [playing, setPlaying] = useState(false);
  const run = useRef(false);

  useEffect(() => {
    const c = canvas.current!, x = c.getContext('2d')!, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const look = palette({ ink: 'ink', soft: 'ink-2', mark: 'haldi', ring: 'sheet-ink', paper: 'paper', light: 'on-night' }, () => { atlas = shade0 = null; pts = []; wake(); });
    let W = 0, H = 0, D = 1, n = 0, cols = 0, pts: (Point[] | undefined)[] = [], atlas: HTMLCanvasElement | null = null, shade0: HTMLCanvasElement | null = null, at = new Map<number, number>(), frame = 0, seen = true, shown = -1, boil = 0, moved = 0, px = -1e4, py = -1e4, stir = 0, S = 0, X0 = 0, Y0 = 0, tone0 = '';
    const to = new Float32Array(2), rgb = (c: string) => c.match(/[\d.]+/g)!.map(Number);
    const dark = () => Number(/^rgb\((\d+)/.exec(look.now.paper)?.[1] ?? 255) < 90;
    const scene = (i: number) => { pts[0] ??= face(cols, words, dark()); n = pts[0].length; return pts[i] ??= SCENES[i].words ? pts[0] : bars(SCENES[i], n); };
    const size = () => {
      const w = stage.current!.clientWidth, h = stage.current!.clientHeight; if (w === W && h === H) return; W = w; H = h; D = Math.min(w < 860 ? 1.75 : 2, devicePixelRatio || 1); c.width = W * D; c.height = H * D;
      const wide = W >= 860;
      S = wide ? Math.min(W * 0.46, H * 0.74) : Math.min(W * 0.82, H * 0.38); X0 = wide ? W * 0.75 - S / 2 : (W - S) / 2; Y0 = wide ? (H - S) / 2 - H * 0.03 : H * 0.03; const fit = Math.round(clamp(S / (wide ? 4.1 : 3.3), 84, 144)); if (fit !== cols) { cols = fit; pts = []; } atlas = null; wake();
    };
    /* Every letter is drawn once in ten weights at its final size, then stamped. */
    const cell = () => Math.ceil(S / cols * 1.76 * 1.25 * D);
    const letters = () => {
      const u = cell(), set = [...new Set(words)], a = document.createElement('canvas'); a.width = u * set.length; a.height = u * LEVELS; const g = a.getContext('2d')!;
      g.fillStyle = look.now.ink; g.textAlign = 'center'; g.textBaseline = 'middle'; at.clear(); set.forEach((l, i) => at.set(l.charCodeAt(0), i));
      for (let v = 0; v < LEVELS; v++) { const p = v / (LEVELS - 1); g.globalAlpha = mix(0.26, 1, Math.min(1, p * 1.7)); g.font = `${Math.round(mix(280, 800, p))} ${u * 0.8}px 'Hanken Grotesk Variable', sans-serif`; set.forEach((l, i) => g.fillText(l, u * (i + 0.5), u * (v + 0.5))); }
      return a;
    };
    /* Which scene is on, with the part after the point saying how far it is to the next one. */
    const where = () => { const t = clamp(-track.current!.getBoundingClientRect().top / (innerHeight * STEP), 0, LENGTH); let a = 0; while (a < LAST - 1 && PLACES[a + 1] <= t) a++; return a + (t - PLACES[a]) / (PLACES[a + 1] - PLACES[a]); };
    const cam = (s: Scene, p: number) => s.cam?.(p) ?? { s: 1, x: 50, y: 50, dx: 0 };
    const place = (q: Point, m: ReturnType<typeof cam>) => [(m.x + (q.x - m.x) * m.s + m.dx) / 100 * S + X0, (m.y + (q.y - m.y) * m.s) / 100 * S + Y0];
    const pen = (alpha: number): Pen => {
      const w = (i: number) => still ? 0 : (noise(i * 7 + boil * 13) - 0.5) * S * 0.006, P = (a: number[], i: number) => [a[0] / 100 * S + X0 + w(i), a[1] / 100 * S + Y0 + w(i + 50)];
      return {
        line: (list, t = 1) => { if (W >= 860 && list.some((a) => a[0] / 100 * S + X0 < W * 0.47)) return; x.globalAlpha = alpha; x.strokeStyle = tone0; x.lineWidth = Math.max(1.5, t * 0.6 / 100 * S); x.lineCap = x.lineJoin = 'round'; x.beginPath(); list.forEach((a, i) => { const q = P(a, i); if (i) x.lineTo(q[0], q[1]); else x.moveTo(q[0], q[1]); }); x.stroke(); },
        ring: (a, b, r, t = 1) => { const q = P([a, b], a); x.globalAlpha = alpha; x.strokeStyle = tone0; x.lineWidth = Math.max(1, t * 0.6 / 100 * S); x.beginPath(); x.arc(q[0], q[1], r / 100 * S, 0, 7); x.stroke(); },
        mark: (a, b, w1, h1) => { const l = a / 100 * S + X0, m = W >= 860 ? Math.max(l, W * 0.49) : l, w2 = l + w1 / 100 * S - m; if (w2 <= 0) return; x.globalAlpha = alpha * 0.85; x.globalCompositeOperation = 'destination-over'; x.fillStyle = look.now.mark; x.fillRect(m, b / 100 * S + Y0, w2, h1 / 100 * S); x.globalCompositeOperation = 'source-over'; },
        type: (t, a, b, z) => { x.globalAlpha = alpha; x.fillStyle = tone0; x.font = `600 ${z / 100 * S}px 'Hanken Grotesk Variable', sans-serif`; x.textAlign = 'center'; x.fillText(t, a / 100 * S + X0, b / 100 * S + Y0); },
      };
    };
    const draw = (now: number) => {
      frame = 0; if (!seen || document.hidden || !W) return; atlas ??= letters();
      const now0 = where(), i = Math.min(LAST, Math.round(now0)), a = Math.min(LAST - 1, Math.floor(now0)), f = now0 - a;
      /* A scene holds the stage for a while, then hands over to the next one. */
      const k = still ? (f < 0.5 ? 0 : 1) : clamp((f - 0.34) / 0.4), pa = still ? 0.72 : clamp(f + 0.46), pb = still ? 0.72 : clamp(f - 0.54), A = SCENES[a], B = SCENES[a + 1], qa = scene(a), qb = scene(a + 1), ma = cam(A, still ? 0.5 : pa), mb = cam(B, still ? 0.5 : pb), black = (A.night ? 1 - k : 0) + (B.night ? k : 0), from = rgb(look.now.ink), into = rgb(look.now.light), u = cell(), wide = W >= 860, z0 = S / 100, ax = X0 + (ma.x * (1 - ma.s) + ma.dx) * z0, ay = Y0 + ma.y * (1 - ma.s) * z0, bx = X0 + (mb.x * (1 - mb.s) + mb.dx) * z0, by = Y0 + mb.y * (1 - mb.s) * z0, as = ma.s * z0, bs = mb.s * z0, tail = R1.length;
      if (now - moved < 260 || run.current) { const b = Math.floor(now / 125); if (b !== boil) boil = b; }
      x.setTransform(D, 0, 0, D, 0, 0); x.clearRect(0, 0, W, H);
      tone0 = `rgb(${from.map((v, q) => Math.round(mix(v, into[q] ?? v, black))).slice(0, 3).join(' ')})`;
      /* The shade leaves before the letters do, and comes back after they land. */
      shade0 ??= shadow(look.now.ink, dark());
      for (const [s, m, ox, oy, al] of [[A, as, ax, ay, 1 - k * 5], [B, bs, bx, by, k * 5 - 4]] as const) if (s.words && al > 0) { x.globalAlpha = al; x.imageSmoothingQuality = 'high'; x.drawImage(shade0, ox, oy, 100 * m, 100 * m); }
      x.fillStyle = tone0; const big = u / D;
      let shade = -1;
      for (let j = 0; j < n; j++) {
        const r = R1[j % tail], P = qa[j], Q = qb[j], e = k === 0 ? 0 : k === 1 ? 1 : ease(clamp(k * 1.5 - r * 0.5)), fly = e > 0 && e < 1 ? Math.sin(e * Math.PI) * S * 0.1 : 0;
        let px0 = P.x, py0 = P.y, qx = Q.x, qy = Q.y;
        if (A.move) { to[0] = to[1] = 0; A.move(to, px0, py0, pa); px0 += to[0]; py0 += to[1]; }
        if (B.move) { to[0] = to[1] = 0; B.move(to, qx, qy, pb); qx += to[0]; qy += to[1]; }
        let X = (ax + px0 * as) * (1 - e) + (bx + qx * bs) * e + (r - 0.5) * 2 * fly, Y = (ay + py0 * as) * (1 - e) + (by + qy * bs) * e + (R2[j % tail] - 0.5) * 2 * fly;
        if (stir > 0.01) { const dx = X - px, dy = Y - py, d = Math.hypot(dx, dy), R = S * 0.16; if (d < R && d > 0.1) { const v = (1 - d / R) ** 2 * R * 0.5 * stir; X += dx / d * v; Y += dy / d * v; } }
        if (X < -9 || X > W + 9) continue;
        const room = wide ? clamp((X - W * 0.46) / (W * 0.05)) : 1; if (!room) continue;
        const letter = e < 0.5 ? A.words && P : B.words && Q;
        if (letter) { const z = big * (e < 0.5 ? ma.s : mb.s); if (room !== shade) x.globalAlpha = shade = room; x.drawImage(atlas, at.get(letter.g)! * u, letter.l * u, u, u, X - z / 2, Y - z / 2, z, z); continue; }
        const bw = mix(P.w * as, Q.w * bs, e), bh = mix(P.h * as, Q.h * bs, e), al = Math.round(room * mix(P.a, Q.a, e) * 20) / 20;
        if (al !== shade) x.globalAlpha = shade = al; x.fillRect(X - bw / 2, Y - bh / 2, bw, bh);
      }
      if (k < 0.5) A.live?.(pen(1 - k * 2), pa); else B.live?.(pen(k * 2 - 1), pb);
      const da = A.dot(pa), db = B.dot(pb), kd = ease(k), hop = Math.sin(kd * Math.PI) * S * 0.12; x.globalAlpha = 1; x.beginPath();
      x.arc(mix(da[0], db[0], kd) / 100 * S + X0, mix(da[1], db[1], kd) / 100 * S + Y0 - hop, mix(da[2], db[2], kd) / 100 * S, 0, 7); x.fillStyle = look.now.mark; x.fill(); x.lineWidth = 2.5; x.strokeStyle = look.now.ring; x.stroke();
      if (bar.current) bar.current.style.transform = `scaleX(${mix(PLACES[a], PLACES[a + 1], f) / LENGTH})`;
      if (i !== shown) { shown = i; setOn(i); }
      if (now - moved < 260 || stir > 0.01) { if (now - moved > 260) stir *= 0.86; wake(); }
    };
    const wake = () => { if (!frame) frame = requestAnimationFrame(draw); };
    const scroll = () => { moved = performance.now(); wake(); };
    const move = (e: PointerEvent) => { if (still || e.pointerType !== 'mouse') return; const o = c.getBoundingClientRect(); px = e.clientX - o.left; py = e.clientY - o.top; stir = 1; moved = performance.now(); wake(); };
    const fit = new ResizeObserver(size); fit.observe(stage.current!); size();
    const view = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake(); }); view.observe(stage.current!);
    const lend = () => { const o = c.getBoundingClientRect(), m = cam(SCENES[0], 0.5); if (where() > 0.3) return []; return scene(0).filter((_, j) => j % 9 === 0).map((q) => { const [a, b] = place(q, m); return { x: o.left + a - 3, y: o.top + b - 2, w: 7, h: 4 }; }); };
    LENDERS.add(lend); addEventListener('scroll', scroll, { passive: true }); stage.current!.addEventListener('pointermove', move); document.addEventListener('visibilitychange', wake); document.fonts?.ready.then(() => { atlas = null; pts = []; wake(); });
    return () => { cancelAnimationFrame(frame); fit.disconnect(); view.disconnect(); look.end(); LENDERS.delete(lend); removeEventListener('scroll', scroll); document.removeEventListener('visibilitychange', wake); };
  }, []);

  /* Play moves the scroll bar at a steady pace. Any touch, wheel or key gives control back. */
  useEffect(() => {
    run.current = playing; if (!playing) return;
    const top = track.current!.getBoundingClientRect().top + scrollY, one = innerHeight * STEP, last = top + one * LENGTH, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let y = scrollY >= last - 4 || scrollY < top ? top : scrollY, t = performance.now(), frame = 0, held = 0; scrollTo({ top: y, behavior: 'instant' });
    const step = (now: number) => { const d = Math.min(60, now - t); t = now; if (still) { held += d; if (held > SECONDS * 1000) { held = 0; y = top + one * (PLACES.find((v) => top + one * v > y + 4) ?? LENGTH); scrollTo({ top: y, behavior: 'instant' }); } } else { y += one / (SECONDS * 1000) * d; scrollTo({ top: Math.min(y, last), behavior: 'instant' }); } if (y >= last) return setPlaying(false); frame = requestAnimationFrame(step); };
    const stop = (e: Event) => { if (!(e.target as Element).closest?.('.tale-play')) setPlaying(false); };
    frame = requestAnimationFrame(step); for (const e of ['wheel', 'touchstart', 'keydown', 'pointerdown']) addEventListener(e, stop, { passive: true });
    return () => { cancelAnimationFrame(frame); for (const e of ['wheel', 'touchstart', 'keydown', 'pointerdown']) removeEventListener(e, stop); };
  }, [playing]);

  const button = (first: boolean) => <button type="button" className={first ? 'btn tale-play' : 'btn small tale-play'} onClick={() => setPlaying(!playing)}>{playing ? 'Pause' : first ? 'Play my story' : on === LAST ? 'Play again' : 'Play'}</button>;
  return (
    <section className="tale-track" ref={track} aria-label="My story" style={{ height: `calc(100vh * ${LENGTH * STEP + 1})` }}>
      {SCENES.map((s, i) => <i key={s.id} id={s.id} style={{ top: `calc(100vh * ${PLACES[i] * STEP})` }} />)}
      <div className="tale-stage" ref={stage} data-night={SCENES[on].night ? '' : undefined}>
        <canvas ref={canvas} aria-hidden="true" />
        <ol className="tale-says wrap">
          <li data-on={on === 0 ? '' : undefined}>{intro}<div className="row">{button(true)}<a className="tale-skip" href="#path">Skip to my work history</a></div><p className="tale-note">My portrait is made of words from this site.</p></li>
          {says.map((s, i) => <li key={s.id} data-on={on === i + 1 ? '' : undefined}><p className="tale-where">{s.where}</p><h2>{s.title}</h2>{s.text && <p>{s.text}</p>}</li>)}
          <li data-on={on === LAST ? '' : undefined}>{end}</li>
        </ol>
        <div className="tale-bar wrap" data-on={on > 0 ? '' : undefined}>{button(false)}<div aria-hidden="true"><i ref={bar} /></div></div>
      </div>
    </section>
  );
}
