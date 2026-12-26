'use client';
import { useEffect, useRef, useState } from 'react';
import { palette } from '@/lib/palette';
import { track } from '@/lib/visits';
import { clamp, columns, face, isDark, letters, write } from '@/components/story/bars';
import { tone } from '@/components/story/portrait';
import './open.css';

const SHEETS = ['Face', 'Words', 'System', 'Code'], MONO = "'JetBrains Mono Variable', monospace", TEXT = "'Hanken Grotesk Variable', sans-serif";

/** I opened a calculator once. Now people can open me: my face comes apart into what it is made of, and snaps back together. */
export default function OpenMe({ words, code }: { words: string; code: string }) {
  const box = useRef<HTMLDivElement>(null), stack = useRef<HTMLDivElement>(null), turn = useRef<(open: boolean) => void>(() => {});
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const el = box.current!, st = stack.current!, sheets = [...st.children] as HTMLElement[], names = [...el.querySelectorAll<HTMLElement>('.sheet-name')], still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const at: number[] = SHEETS.map(() => still ? 0 : 1.5), speed: number[] = SHEETS.map(() => 0); let goal = 0, spin = 0, spinGoal = 0, spinSpeed = 0, tiltX = 0, tiltY = 0, tx = 0, ty = 0, S = 0, frame = 0, last = 0, shown = still ? 1 : 0, hold = still ? 0 : performance.now() + 760, wide = false, ends = false;
    const look = palette({ ink: 'ink', paper: 'paper', mark: 'haldi', soft: 'ink-2' }, () => paint());
    /* Each sheet is drawn once. After that only its position changes, so it stays smooth on a slow phone. */
    const paint = () => {
      if (!S) return; const d = Math.min(2.5, devicePixelRatio || 1), dark = isDark(look.now.paper), cs = sheets.map((s) => s.querySelector('canvas')!);
      const g = cs.map((c) => { c.width = c.height = S * d; const x = c.getContext('2d')!; x.scale(d, d); return x; });
      const cols = columns(S, S > 420), u = Math.ceil(S / cols * 1.76 * 1.25 * d), { sheet, at: where } = letters(words, u, look.now.ink), z = u / d; g[0].fillStyle = look.now.ink;
      for (const p of face(cols, words, dark)) { const X = p.x / 100 * S, Y = p.y / 100 * S; if (p.g) { g[0].globalAlpha = 1; g[0].drawImage(sheet, where.get(p.g)! * u, p.l * u, u, u, X - z / 2, Y - z / 2, z, z); } else { g[0].globalAlpha = p.a; const w = p.w / 100 * S, h = p.h / 100 * S; g[0].fillRect(X - w / 2, Y - h / 2, w, h); } }
      write(g[1], S, S > 420 ? 74 : 56, words, look.now.ink, dark, TEXT);
      /* The system: one grid, one shape and a few steps of one colour. */
      const n = 24, q = S / n, y = g[2]; y.strokeStyle = look.now.soft; y.globalAlpha = 0.35; y.lineWidth = 0.75; for (let i = 0; i <= n; i += 2) { y.beginPath(); y.moveTo(i * q, 0); y.lineTo(i * q, S); y.moveTo(0, i * q); y.lineTo(S, i * q); y.stroke(); }
      y.fillStyle = look.now.ink; for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) { let sum = 0, m = 0; for (let a = 0; a < 9; a++) { const t = tone((c + (a % 3 + 0.5) / 3) / n, (r + (Math.floor(a / 3) + 0.5) / 3) / n); if (t >= 0) { sum += dark ? 1 - t : t; m++; } } if (m < 4) continue; const v = Math.ceil(sum / m * 5) / 5, w = q * (0.24 + 0.62 * v); y.globalAlpha = 0.25 + 0.75 * v; y.beginPath(); y.roundRect((c + 0.5) * q - w / 2, (r + 0.5) * q - w / 2, w, w, q * 0.14); y.fill(); }
      y.globalAlpha = 1; y.fillStyle = look.now.mark; y.beginPath(); y.arc(19.5 * q, 5.5 * q, q * 1.1, 0, 7); y.fill();
      write(g[3], S, S > 420 ? 74 : 56, code, look.now.ink, dark, MONO);
    };
    const place = () => {
      const o = at.reduce((a, b) => a + b, 0) / 4, k = clamp(o, 0, 1.3);
      st.style.transform = `translate(${(wide ? -7 : -8) * k}%, ${(wide ? 3 : 15) * k}%) rotateX(${(wide ? 58 : 55) * k + tiltX}deg) rotateY(${tiltY}deg) rotateZ(${-20 * k + spin}deg) scale(${1 - (wide ? 0.3 : 0.34) * k})`;
      sheets.forEach((s, i) => { s.style.transform = `translateZ(${(1.5 - i) * S * ((wide ? 0.4 : 0.385) * at[i] + 0.02 * Math.min(1, Math.hypot(tiltX, tiltY) / 6))}px)`; s.style.setProperty('--o', String(clamp(at[i] * 1.6))); if (i === 0) s.style.opacity = String(shown); });
      const b = el.getBoundingClientRect(); names.forEach((l, i) => { const p = sheets[i].lastElementChild!.getBoundingClientRect(); l.style.transform = `translate(${Math.min(p.left - b.left + 8, b.width - l.offsetWidth + (wide ? 60 : 14))}px, ${p.top - b.top - 10}px)`; l.style.opacity = String(clamp((at[i] - 0.55) * 3) * shown); });
    };
    const step = (now: number) => {
      frame = 0; const dt = Math.min(0.032, (now - last) / 1000 || 0.016); last = now; let busy = now < hold;
      shown = Math.min(1, shown + dt * 3.4); if (shown < 1) busy = true;
      const aim = now < hold ? 1.15 : goal;
      at.forEach((v, i) => { const pull = still ? 0 : (250 - i * 34) * (aim - v) - (19 - i * 1.6) * speed[i]; if (still) at[i] = aim; else { speed[i] += pull * dt; at[i] += speed[i] * dt; if (at[i] < 0) { if (!ends && speed[i] < -1.2 && i === 0) { ends = true; if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(9); } at[i] *= -0.12; speed[i] *= -0.22; } } if (Math.abs(aim - at[i]) > 0.001 || Math.abs(speed[i]) > 0.01) busy = true; else at[i] = aim; });
      spinSpeed += (120 * (spinGoal - spin) - 15 * spinSpeed) * dt; spin += spinSpeed * dt; if (Math.abs(spinGoal - spin) > 0.02 || Math.abs(spinSpeed) > 0.05) busy = true;
      const f = 1 - Math.exp(-dt * 9); tiltX += (tx - tiltX) * f; tiltY += (ty - tiltY) * f; if (Math.abs(tx - tiltX) + Math.abs(ty - tiltY) > 0.02) busy = true;
      place(); if (busy) wake();
    };
    const wake = () => { if (!frame) { frame = requestAnimationFrame(step); if (performance.now() - last > 100) last = 0; } };
    let isOpen = false; const settle = (v: boolean) => { if (v !== isOpen) { track('portrait_opened', { open: v }); ends = false; } isOpen = v; goal = v ? 1 : 0; spinGoal = 0; setOpen(v); wake(); }; turn.current = settle;
    const size = new ResizeObserver(() => { const w = el.clientWidth; if (w === S) return; S = w; wide = innerWidth >= 900; paint(); place(); wake(); }); size.observe(el);
    /* A finger or a mouse pulls the sheets apart. Up and down still scrolls the page. */
    let id = -1, x0 = 0, y0 = 0, far = 0;
    const down = (e: PointerEvent) => { if (e.button || (e.target as Element).closest('button')) return; id = e.pointerId; x0 = e.clientX; y0 = e.clientY; far = 0; hold = 0; };
    const move = (e: PointerEvent) => {
      if (e.pointerId !== id) { if (e.pointerType === 'mouse' && !still && !isOpen) { const o = el.getBoundingClientRect(); ty = ((e.clientX - o.left) / o.width - 0.5) * 16; tx = -((e.clientY - o.top) / o.height - 0.5) * 12; wake(); } return; }
      const dx = e.clientX - x0; far = Math.max(far, Math.hypot(dx, e.clientY - y0)); if (Math.abs(dx) > 6 && !el.hasPointerCapture(id)) el.setPointerCapture(id);
      tx = ty = 0; if (isOpen) spinGoal = clamp(dx * 0.35, -70, 70); else { goal = clamp((Math.abs(dx) - 4) / 130, 0, 1.12); spinGoal = clamp(dx * 0.06, -10, 10); } wake();
    };
    const up = (e: PointerEvent) => { if (e.pointerId !== id) return; id = -1; if (e.type === 'pointercancel') return settle(isOpen); if (far < 7) return settle(!isOpen); settle(isOpen || goal > 0.3); }, leave = () => { tx = ty = 0; wake(); };
    el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('pointerleave', leave);
    document.fonts?.ready.then(() => { paint(); wake(); }); wake();
    return () => { cancelAnimationFrame(frame); size.disconnect(); look.end(); el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); el.removeEventListener('pointerleave', leave); };
  }, [words, code]);
  return (
    <div className="face openme" ref={box} data-open={open || undefined}>
      <div className="sheets" ref={stack} role="img" aria-label={open ? 'The portrait, taken apart into four sheets: the face, the words, the design system and the code' : 'A portrait of Sai Prakash, drawn with lines and words from this site'}>
        {SHEETS.map((s) => <div className="sheet" key={s}><canvas /><i /></div>)}
      </div>
      {SHEETS.map((s) => <span className="sheet-name" key={s} aria-hidden="true">{s}</span>)}
      <button type="button" className="face-play open-btn" aria-expanded={open} onClick={() => turn.current(!open)}><i aria-hidden="true"><svg viewBox="0 0 24 24"><path d={open ? 'M7 3l5 5 5-5M7 21l5-5 5 5' : 'M7 9l5-5 5 5M7 15l5 5 5-5'} /></svg></i><span className={open ? 'visually-hidden' : undefined}>{open ? 'Close me' : 'Open me'}</span></button>
    </div>
  );
}
