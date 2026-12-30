'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { palette } from '@/lib/palette';
import { send } from '@/lib/visits';
import { PLACES, SCENES, type Pen, type Scene } from './scenes';
import { clamp, columns, face, letters, mix, noise, type Point } from './bars';
import Face from './Face';
import './story.css';

export type Say = { id: string; where: string; title: string; text?: string };
const SECONDS = 3.6, LAST = SCENES.length - 1, LENGTH = PLACES[LAST];
const time = (at: number) => { const s = Math.round(at * SECONDS); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const ease = (k: number) => k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2;
const R1 = Float32Array.from({ length: 2400 }, (_, i) => noise(i)), R2 = Float32Array.from({ length: 2400 }, (_, i) => noise(i + 999));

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

/** The story plays in its own window, and only when someone asks for it. It can be offered as my face with a yellow play button, as a plain link, or as a button. */
export default function Story({ says, words, end, as }: { says: Say[]; words: string; end: ReactNode; as?: 'portrait' | 'link' }) {
  const box = useRef<HTMLDialogElement>(null), stage = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), bar = useRef<HTMLInputElement>(null), clock = useRef<HTMLSpanElement>(null);
  const [open, setOpen] = useState(false), [on, setOn] = useState(0), [playing, setPlaying] = useState(false);
  const run = useRef(false), pos = useRef(0), stir = useRef(() => {});

  const show = (at: number, play: boolean) => { pos.current = at; if (!box.current?.open) box.current?.showModal(); setOpen(true); setPlaying(play); };
  const jump = (at: number) => { pos.current = clamp(at, 0, LENGTH); stir.current(); };
  /* A link to one part of the story opens it there, and waits. */
  useEffect(() => {
    if (as) return;
    const go = () => { const i = SCENES.findIndex((s) => s.id === location.hash.slice(1)); if (i > 0) show(PLACES[i], false); };
    go(); addEventListener('hashchange', go); return () => removeEventListener('hashchange', go);
  }, [as]);
  const closed = () => { setOpen(false); setPlaying(false); if (SCENES.some((s) => s.id === location.hash.slice(1))) history.replaceState(history.state, '', location.pathname + location.search); };

  useEffect(() => {
    if (!open) return;
    const c = canvas.current!, x = c.getContext('2d')!, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const look = palette({ ink: 'ink', soft: 'ink-2', mark: 'haldi', ring: 'sheet-ink', paper: 'paper', light: 'on-night' }, () => { atlas = null; pts = []; wake(); });
    let W = 0, H = 0, D = 1, n = 0, cols = 0, pts: (Point[] | undefined)[] = [], atlas: ReturnType<typeof letters> | null = null, frame = 0, shown = -1, boil = 0, moved = 0, px = -1e4, py = -1e4, push = 0, S = 0, X0 = 0, Y0 = 0, tone0 = '';
    const to = new Float32Array(2), rgb = (c: string) => c.match(/[\d.]+/g)!.map(Number);
    /* Words beside the picture, when there is room or when a phone is held sideways. */
    const side = () => W >= 860 || W > H * 1.25;
    const dark = () => Number(/^rgb\((\d+)/.exec(look.now.paper)?.[1] ?? 255) < 90;
    const scene = (i: number) => { pts[0] ??= face(cols, words, dark()); n = pts[0].length; return pts[i] ??= SCENES[i].words ? pts[0] : bars(SCENES[i], n); };
    const size = () => {
      const w = stage.current!.clientWidth, h = stage.current!.clientHeight; if (w === W && h === H) return; W = w; H = h; D = Math.min(w < 860 ? 1.75 : 2, devicePixelRatio || 1); c.width = W * D; c.height = H * D;
      const wide = side();
      S = wide ? Math.min(W * 0.46, H * 0.74) : Math.min(W * 0.82, H * 0.38); X0 = wide ? W * 0.75 - S / 2 : (W - S) / 2; Y0 = wide ? (H - S) / 2 - H * 0.03 : H * 0.03; const fit = columns(S, wide); if (fit !== cols) { cols = fit; pts = []; } atlas = null; wake();
    };
    const cell = () => Math.ceil(S / cols * 1.76 * 1.25 * D);
    /* Which scene is on, with the part after the point saying how far it is to the next one. */
    const where = () => { const t = pos.current; let a = 0; while (a < LAST - 1 && PLACES[a + 1] <= t) a++; return a + (t - PLACES[a]) / (PLACES[a + 1] - PLACES[a]); };
    const cam = (s: Scene, p: number) => s.cam?.(p) ?? { s: 1, x: 50, y: 50, dx: 0 };
    const place = (q: Point, m: ReturnType<typeof cam>) => [(m.x + (q.x - m.x) * m.s + m.dx) / 100 * S + X0, (m.y + (q.y - m.y) * m.s) / 100 * S + Y0];
    const pen = (alpha: number): Pen => {
      const w = (i: number) => still ? 0 : (noise(i * 7 + boil * 13) - 0.5) * S * 0.006, P = (a: number[], i: number) => [a[0] / 100 * S + X0 + w(i), a[1] / 100 * S + Y0 + w(i + 50)];
      return {
        line: (list, t = 1) => { if (side() && list.some((a) => a[0] / 100 * S + X0 < W * 0.47)) return; x.globalAlpha = alpha; x.strokeStyle = tone0; x.lineWidth = Math.max(1.5, t * 0.6 / 100 * S); x.lineCap = x.lineJoin = 'round'; x.beginPath(); list.forEach((a, i) => { const q = P(a, i); if (i) x.lineTo(q[0], q[1]); else x.moveTo(q[0], q[1]); }); x.stroke(); },
        ring: (a, b, r, t = 1) => { const q = P([a, b], a); x.globalAlpha = alpha; x.strokeStyle = tone0; x.lineWidth = Math.max(1, t * 0.6 / 100 * S); x.beginPath(); x.arc(q[0], q[1], r / 100 * S, 0, 7); x.stroke(); },
        mark: (a, b, w1, h1) => { const l = a / 100 * S + X0, m = side() ? Math.max(l, W * 0.49) : l, w2 = l + w1 / 100 * S - m; if (w2 <= 0) return; x.globalAlpha = alpha * 0.85; x.globalCompositeOperation = 'destination-over'; x.fillStyle = look.now.mark; x.fillRect(m, b / 100 * S + Y0, w2, h1 / 100 * S); x.globalCompositeOperation = 'source-over'; },
        type: (t, a, b, z, onMark) => { x.globalAlpha = alpha; x.fillStyle = onMark ? look.now.ring : tone0; x.font = `600 ${z / 100 * S}px 'Hanken Grotesk Variable', sans-serif`; x.textAlign = 'center'; x.fillText(t, a / 100 * S + X0, b / 100 * S + Y0); },
      };
    };
    const draw = (now: number) => {
      frame = 0; if (document.hidden || !W) return; atlas ??= letters(words, cell(), look.now.ink); const { sheet, at } = atlas;
      const now0 = where(), i = Math.min(LAST, Math.round(now0)), a = Math.min(LAST - 1, Math.floor(now0)), f = now0 - a;
      /* A scene holds the stage for a while, then hands over to the next one. */
      const k = still ? (f < 0.5 ? 0 : 1) : clamp((f - 0.34) / 0.4), pa = still ? 0.72 : clamp(f + 0.46), pb = still ? 0.72 : clamp(f - 0.54), A = SCENES[a], B = SCENES[a + 1], qa = scene(a), qb = scene(a + 1), ma = cam(A, still ? 0.5 : pa), mb = cam(B, still ? 0.5 : pb), black = (A.night ? 1 - k : 0) + (B.night ? k : 0), from = rgb(look.now.ink), into = rgb(look.now.light), u = cell(), wide = side(), z0 = S / 100, ax = X0 + (ma.x * (1 - ma.s) + ma.dx) * z0, ay = Y0 + ma.y * (1 - ma.s) * z0, bx = X0 + (mb.x * (1 - mb.s) + mb.dx) * z0, by = Y0 + mb.y * (1 - mb.s) * z0, as = ma.s * z0, bs = mb.s * z0, tail = R1.length;
      if (now - moved < 260 || run.current) { const b = Math.floor(now / 125); if (b !== boil) boil = b; }
      x.setTransform(D, 0, 0, D, 0, 0); x.clearRect(0, 0, W, H);
      tone0 = `rgb(${from.map((v, q) => Math.round(mix(v, into[q] ?? v, black))).slice(0, 3).join(' ')})`;
      x.fillStyle = tone0; const big = u / D;
      let shade = -1;
      for (let j = 0; j < n; j++) {
        const r = R1[j % tail], P = qa[j], Q = qb[j], e = k === 0 ? 0 : k === 1 ? 1 : ease(clamp(k * 1.5 - r * 0.5)), fly = e > 0 && e < 1 ? Math.sin(e * Math.PI) * S * 0.1 : 0;
        let px0 = P.x, py0 = P.y, qx = Q.x, qy = Q.y;
        if (A.move) { to[0] = to[1] = 0; A.move(to, px0, py0, pa); px0 += to[0]; py0 += to[1]; }
        if (B.move) { to[0] = to[1] = 0; B.move(to, qx, qy, pb); qx += to[0]; qy += to[1]; }
        let X = (ax + px0 * as) * (1 - e) + (bx + qx * bs) * e + (r - 0.5) * 2 * fly, Y = (ay + py0 * as) * (1 - e) + (by + qy * bs) * e + (R2[j % tail] - 0.5) * 2 * fly;
        if (push > 0.01) { const dx = X - px, dy = Y - py, d = Math.hypot(dx, dy), R = S * 0.22; if (d < R && d > 0.1) { const v = Math.sin(d / R * Math.PI) * push * S; X += dx / d * v * 0.017; Y += dy / d * v * 0.004; } }
        if (X < -9 || X > W + 9) continue;
        const room = wide ? clamp((X - W * 0.46) / (W * 0.05)) : 1; if (!room) continue;
        const letter = e < 0.5 ? P.g && P : Q.g && Q;
        if (letter) { const z = big * (e < 0.5 ? ma.s : mb.s); if (room !== shade) x.globalAlpha = shade = room; x.drawImage(sheet, at.get(letter.g)! * u, letter.l * u, u, u, X - z / 2, Y - z / 2, z, z); continue; }
        const bw = mix(P.w * as, Q.w * bs, e), bh = mix(P.h * as, Q.h * bs, e), al = Math.round(room * mix(P.a, Q.a, e) * 20) / 20;
        if (al !== shade) x.globalAlpha = shade = al; x.fillRect(X - bw / 2, Y - bh / 2, bw, bh);
      }
      if (k < 0.5) A.live?.(pen(1 - k * 2), pa); else B.live?.(pen(k * 2 - 1), pb);
      const da = A.dot(pa), db = B.dot(pb), kd = ease(k), hop = Math.sin(kd * Math.PI) * S * 0.12; x.globalAlpha = 1; x.beginPath();
      x.arc(mix(da[0], db[0], kd) / 100 * S + X0, mix(da[1], db[1], kd) / 100 * S + Y0 - hop, mix(da[2], db[2], kd) / 100 * S, 0, 7); x.fillStyle = look.now.mark; x.fill(); x.lineWidth = 2.5; x.strokeStyle = look.now.ring; x.stroke();
      if (bar.current) { bar.current.value = String(pos.current); bar.current.style.setProperty('--at', `${pos.current / LENGTH * 100}%`); if (clock.current) clock.current.textContent = `${time(pos.current)} / ${time(LENGTH)}`; }
      if (i !== shown) { shown = i; setOn(i); }
      if (now - moved < 260 || push > 0.01) { if (now - moved > 260) push *= 0.86; wake(); }
    };
    const wake = () => { if (!frame) frame = requestAnimationFrame(draw); };
    stir.current = () => { moved = performance.now(); wake(); };
    const move = (e: PointerEvent) => { if (still || e.pointerType !== 'mouse') return; const o = c.getBoundingClientRect(); px = e.clientX - o.left; py = e.clientY - o.top; push = 1; moved = performance.now(); wake(); };
    const fit = new ResizeObserver(size); fit.observe(stage.current!); size();
    stage.current!.addEventListener('pointermove', move); document.addEventListener('visibilitychange', wake); document.fonts?.ready.then(() => { atlas = null; pts = []; wake(); }); const room = stage.current!;
    return () => { cancelAnimationFrame(frame); fit.disconnect(); look.end(); stir.current = () => {}; room.removeEventListener('pointermove', move); document.removeEventListener('visibilitychange', wake); };
  }, [open, words]);

  /* Which scenes hold people, and where they leave. */
  const met = useRef(new Set([0]));
  useEffect(() => { if (met.current.has(on)) return; met.current.add(on); send(on === LAST ? 'story_finished' : 'story_scene', { scene: SCENES[on].id, number: on, playing: run.current }); }, [on]);

  /* Play moves at a steady pace. With reduced motion it goes from scene to scene instead. */
  useEffect(() => {
    run.current = playing; if (!playing) return;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches; let t = performance.now(), held = 0, frame = 0;
    if (pos.current >= LENGTH - 0.02) pos.current = 0;
    const step = (now: number) => {
      const d = Math.min(60, now - t); t = now;
      if (still) { held += d; if (held > SECONDS * 1000) { held = 0; pos.current = PLACES.find((v) => v > pos.current + 0.02) ?? LENGTH; } } else pos.current = Math.min(LENGTH, pos.current + d / (SECONDS * 1000));
      stir.current(); if (pos.current >= LENGTH) return setPlaying(false); frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step); return () => cancelAnimationFrame(frame);
  }, [playing]);

  const keys = (e: React.KeyboardEvent) => {
    const to = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? PLACES.find((v) => v > pos.current + 0.02) : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? [...PLACES].reverse().find((v) => v < pos.current - 0.02) : undefined;
    if (to === undefined) return; e.preventDefault(); setPlaying(false); jump(to);
  };
  const play = () => { show(0, true); send('story_opened', { from: as ? 'home' : 'about' }); };
  return (
    <>
      {as === 'portrait' ? <Face words={words} play={play} /> : as === 'link' ? <button type="button" className="story-link" onClick={play}>Play my story</button> : <button type="button" className="play" onClick={play}><i aria-hidden="true" />Play my story<small>1 min</small></button>}
      <dialog className="tale" ref={box} aria-label="My story" onClose={closed} onClick={(e) => { const el = e.target as Element; if (el.closest('a')) box.current?.close(); else if (!el.closest('button, input')) setPlaying((v) => !v); }}>
        <div className="tale-stage" ref={stage} data-night={SCENES[on].night ? '' : undefined}>
          <canvas ref={canvas} aria-hidden="true" />
          <ol className="tale-says wrap">
            <li data-on={on === 0 ? '' : undefined}><h2>I’m Sai Prakash</h2><p>This is how I got here.</p></li>
            {says.map((s, i) => <li key={s.id} id={s.id} data-on={on === i + 1 ? '' : undefined}><p className="tale-where">{s.where}</p><h2>{s.title}</h2>{s.text && <p>{s.text}</p>}</li>)}
            <li id={SCENES[LAST].id} data-on={on === LAST ? '' : undefined}>{end}</li>
          </ol>
          <button type="button" className="tale-close" onClick={() => box.current?.close()}>Close</button>
          <div className="tale-bar wrap">
            <button type="button" className="tale-play" autoFocus onClick={() => setPlaying(!playing)}>{playing ? 'Pause' : on === LAST ? 'Play again' : 'Play'}</button>
            <input ref={bar} type="range" min={0} max={LENGTH} step={0.01} defaultValue={0} aria-label="Move through my story" aria-valuetext={on === 0 ? 'The start' : says[on - 1]?.title ?? 'The end'} onKeyDown={keys} onInput={(e) => { setPlaying(false); jump(Number(e.currentTarget.value)); }} />
            <span className="tale-time" ref={clock} aria-hidden="true">0:00 / {time(LENGTH)}</span>
          </div>
        </div>
      </dialog>
    </>
  );
}
