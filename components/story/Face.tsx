'use client';
import { useEffect, useRef } from 'react';
import { LENDERS } from '@/components/Turn';
import { HANDS } from '@/components/ground/lamp';
import { touchPortrait } from './touch';

/** My face, in lines that comb the way they are stroked and turn towards the hand. The yellow dot plays my story. */
export default function Face({ words, play }: { words: string; play: () => void }) {
  const slot = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = canvas.current!, box = slot.current!, t = touchPortrait(box, c, words), near = (v: number) => Math.max(-1, Math.min(1, v));
    const hand = (x: number, y: number) => { const b = box.getBoundingClientRect(); if (b.bottom <= 0) return; const dx = x - b.left - b.width / 2, dy = y - b.top - b.height / 2, k = Math.max(0, 1 - Math.hypot(Math.max(0, Math.abs(dx) - b.width / 2), Math.max(0, Math.abs(dy) - b.height / 2)) / 140); t.turn(near(dx / 700) * k, near(dy / 600) * k); }; HANDS.add(hand);
    const lend = () => { const o = c.getBoundingClientRect(), { pts, S } = t.points(); return pts.filter((_, i) => i % 9 === 0).map((p) => ({ x: o.left + p.x / 100 * S - 3, y: o.top + p.y / 100 * S - 2, w: 7, h: 4 })); }; LENDERS.add(lend);
    return () => { t.end(); HANDS.delete(hand); LENDERS.delete(lend); };
  }, [words]);
  return (
    <div className="face" ref={slot}>
      <canvas ref={canvas} role="img" aria-label="A portrait of Sai Prakash, drawn with lines and words from this site. The lines move when you stroke them" />
      <button type="button" className="face-play" onClick={play}><i aria-hidden="true" /><span><span className="visually-hidden">Play </span>My story<small>1 min</small></span></button>
    </div>
  );
}
