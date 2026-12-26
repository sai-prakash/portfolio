'use client';
import { useEffect, useRef } from 'react';
import { LENDERS } from '@/components/Turn';
import { palette } from '@/lib/palette';
import { clamp, columns, face, letters, noise, type Point } from './bars';

/** My face, in bars that move aside under a finger or a pointer. The yellow dot plays my story. */
export default function Face({ words, play }: { words: string; play?: () => void }) {
  const slot = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = canvas.current!, x = c.getContext('2d')!, box = slot.current!, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let S = 0, D = 1, u = 0, pts: Point[] = [], atlas: ReturnType<typeof letters> | null = null, off = new Float32Array(0), frame = 0, t0 = -1, px = 0, py = 0, near = 0, aim = 0;
    const look = palette({ ink: 'ink', paper: 'paper' }, () => { pts = []; wake(); });
    const make = () => {
      const cols = columns(S, S > 420), dark = Number(/^rgb\((\d+)/.exec(look.now.paper)?.[1] ?? 255) < 90;
      pts = face(cols, words, dark); off = new Float32Array(pts.length * 2); u = Math.ceil(S / cols * 1.76 * 1.25 * D); atlas = letters(words, u, look.now.ink);
    };
    const draw = (now: number) => {
      frame = 0; if (!S) return; if (!pts.length) make(); if (t0 < 0) t0 = still ? -1e6 : now;
      const { sheet, at } = atlas!, z = u / D, R = S * 0.22; let busy = now - t0 < 1500, shade = -1; near += (aim - near) * 0.16; if (Math.abs(aim - near) > 0.004) busy = true; else near = aim;
      x.setTransform(D, 0, 0, D, 0, 0); x.clearRect(0, 0, S, S); x.fillStyle = look.now.ink;
      pts.forEach((p, i) => {
        /* The lines arrive like text being written, from top to bottom. */
        const k = clamp((now - t0 - p.y * 7 - noise(i) * 160) / 520), e = 1 - (1 - k) ** 3; if (!e) return;
        let X = p.x / 100 * S - (1 - e) * S * 0.05, Y = p.y / 100 * S, gx = 0, gy = 0;
        if (near) { const dx = X - px, dy = Y - py, d = Math.hypot(dx, dy); if (d < R && d > 0.1) { const v = Math.sin(d / R * Math.PI) * near; gx = dx / d * v * S * 0.017; gy = dy / d * v * S * 0.004; } }
        /* Lines slide along their own row, so the face stays a face. Each bar gives way quickly and settles slowly. */
        const q = i * 2; off[q] += (gx - off[q]) * 0.24; off[q + 1] += (gy - off[q + 1]) * 0.24; if (Math.abs(gx - off[q]) + Math.abs(gy - off[q + 1]) > 0.08) busy = true; X += off[q]; Y += off[q + 1];
        const a = Math.round((p.g ? 1 : p.a) * e * 20) / 20; if (a !== shade) x.globalAlpha = shade = a;
        if (p.g) x.drawImage(sheet, at.get(p.g)! * u, p.l * u, u, u, X - z / 2, Y - z / 2, z, z); else { const w = p.w / 100 * S, h = p.h / 100 * S; x.fillRect(X - w / 2, Y - h / 2, w, h); }
      });
      x.globalAlpha = 1; if (busy) wake();
    };
    const wake = () => { if (!frame) frame = requestAnimationFrame(draw); };
    const size = new ResizeObserver(() => { const w = box.clientWidth; if (w === S) return; S = w; D = Math.min(2, devicePixelRatio || 1); c.width = c.height = S * D; pts = []; wake(); }); size.observe(box);
    const move = (e: PointerEvent) => { const o = c.getBoundingClientRect(); px = e.clientX - o.left; py = e.clientY - o.top; if (!still) { aim = 1; wake(); } }, leave = () => { aim = 0; wake(); };
    const up = (e: PointerEvent) => { if (e.pointerType !== 'mouse') leave(); };
    box.addEventListener('pointermove', move); box.addEventListener('pointerdown', move); box.addEventListener('pointerup', up); box.addEventListener('pointerleave', leave); box.addEventListener('pointercancel', leave);
    const lend = () => { const o = c.getBoundingClientRect(); return pts.filter((_, i) => i % 9 === 0).map((p) => ({ x: o.left + p.x / 100 * S - 3, y: o.top + p.y / 100 * S - 2, w: 7, h: 4 })); }; LENDERS.add(lend);
    document.fonts?.ready.then(() => { pts = []; wake(); });
    return () => { cancelAnimationFrame(frame); size.disconnect(); look.end(); LENDERS.delete(lend); box.removeEventListener('pointermove', move); box.removeEventListener('pointerdown', move); box.removeEventListener('pointerup', up); box.removeEventListener('pointerleave', leave); box.removeEventListener('pointercancel', leave); };
  }, [words]);
  return (
    <div className="face" ref={slot}>
      <canvas ref={canvas} role="img" aria-label="A portrait of Sai Prakash, drawn with lines and words from this site" />
      {play && <button type="button" className="face-play" onClick={play}><i aria-hidden="true" /><span><span className="visually-hidden">Play </span>My story<small>1 min</small></span></button>}
    </div>
  );
}
