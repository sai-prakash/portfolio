'use client';
import { useEffect, useRef } from 'react';
import { landscape, ROWS } from '@/lib/landscape';
import { POINTS } from '@/lib/series';
import { isDark } from '@/components/ground/materials';
import { token } from './gl';

type RGB = [number, number, number];
const css = (c: RGB, a = 1) => `rgb(${c.map((v) => Math.round(v * 255)).join(' ')} / ${a})`, mix = (a: number, b: number, k: number) => a + (b - a) * k, blend = (a: RGB, b: RGB, k: number) => a.map((v, i) => mix(v, b[i], k)) as RGB;

/** A still of the trading instrument. Every line is worked out from the 100,000 made-up prices. */
export default function ChartStill({ found }: { found: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!, data = landscape(), g = canvas.getContext('2d')!;
    function draw() {
      const box = canvas.getBoundingClientRect(), W = box.width, H = box.height, dpr = Math.min(devicePixelRatio || 1, 2); if (!W) return; canvas.width = W * dpr; canvas.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
      const dark = isDark(), ink: RGB = dark ? [0.93, 0.92, 0.88] : [0.11, 0.12, 0.14], base: RGB = token('paper'), haldi = token('haldi'), small = W < 520;
      // The bed of the instrument: a slab of polished stone, seen from the front and a little above
      const left = W * (small ? 0.06 : 0.075), right = W * (small ? 0.95 : 0.90), front = H * (small ? 0.62 : 0.635), back = H * 0.27, tall = H * 0.0093, shift = W * 0.052, face = H * (small ? 0.31 : 0.278), waist = 0.80;
      const place = (k: number) => { const e = 1 - (1 - k) ** 0.8, s = mix(waist, 1, e), mid = (left + right) / 2 + (1 - e) * shift; return { x: (t: number) => mid + (t - 0.5) * (right - left) * s, y: (p: number) => mix(back, front, e) - (p - 84) * tall * mix(0.62, 1, e), floor: mix(back, front, e) + 3 * s, s }; };
      const F = place(1), B = place(0), lamp = W * 0.34;
      g.save(); g.shadowColor = css([0, 0, 0], dark ? 0.75 : 0.28); g.shadowBlur = 60; g.shadowOffsetX = 22; g.shadowOffsetY = 34; g.fillStyle = css(base); g.beginPath(); g.moveTo(B.x(-0.03), B.floor - 6); g.lineTo(B.x(1.03), B.floor - 6); g.lineTo(F.x(1.025), F.floor + 10); g.lineTo(F.x(1.025), F.floor + face); g.lineTo(F.x(-0.025), F.floor + face); g.lineTo(F.x(-0.025), F.floor + 10); g.closePath(); g.fill(); g.restore();
      const top = g.createLinearGradient(0, B.floor, 0, F.floor); top.addColorStop(0, css(blend(base, ink, dark ? 0.03 : 0.05))); top.addColorStop(1, css(blend(base, ink, dark ? 0.09 : 0.02))); g.fillStyle = top; g.beginPath(); g.moveTo(B.x(-0.03), B.floor - 6); g.lineTo(B.x(1.03), B.floor - 6); g.lineTo(F.x(1.025), F.floor + 10); g.lineTo(F.x(-0.025), F.floor + 10); g.closePath(); g.fill();
      const side = g.createLinearGradient(F.x(0), F.floor, F.x(1), F.floor + face); side.addColorStop(0, css(blend(base, ink, dark ? 0.085 : 0.11))); side.addColorStop(0.35, css(blend(base, ink, dark ? 0.12 : 0.06))); side.addColorStop(1, css(blend(base, ink, dark ? 0.025 : 0.15))); g.fillStyle = side; g.fillRect(F.x(-0.025), F.floor + 10, F.x(1.025) - F.x(-0.025), face - 10);
      const lip = g.createLinearGradient(F.x(0), 0, F.x(1), 0); lip.addColorStop(0, css(ink, 0.25)); lip.addColorStop(0.32, css(ink, 0.85)); lip.addColorStop(1, css(ink, 0.12)); g.strokeStyle = lip; g.lineWidth = 1.2; g.beginPath(); g.moveTo(F.x(-0.025), F.floor + 10); g.lineTo(F.x(1.025), F.floor + 10); g.stroke();

      // Back to front. Each row hides what is behind it, as a real relief would.
      for (let r = 0; r < ROWS; r++) {
        const k = r / (ROWS - 1), P = place(k), row = data.rows[r]; g.beginPath(); for (let c = 0; c < row.length; c += 1) { const x = P.x(c / (row.length - 1)), y = P.y(row[c]); c ? g.lineTo(x, y) : g.moveTo(x, y); } const edge = new Path2D(); for (let c = 0; c < row.length; c++) { const x = P.x(c / (row.length - 1)), y = P.y(row[c]); c ? edge.lineTo(x, y) : edge.moveTo(x, y); }
        g.lineTo(P.x(1), P.floor); g.lineTo(P.x(0), P.floor); g.closePath(); const body = g.createLinearGradient(0, P.y(118), 0, P.floor); body.addColorStop(0, css(blend(base, ink, dark ? 0.10 + 0.05 * k : 0.02))); body.addColorStop(1, css(blend(base, ink, dark ? 0.01 : 0.10))); g.fillStyle = body; g.fill();
        const shine = g.createRadialGradient(lamp, H * 0.12, 10, lamp, H * 0.2, W * 0.75); shine.addColorStop(0, css(dark ? [1, 0.965, 0.86] : ink, mix(0.45, 0.95, k))); shine.addColorStop(0.5, css(ink, mix(0.22, 0.55, k))); shine.addColorStop(1, css(ink, mix(0.08, 0.22, k))); g.strokeStyle = shine; g.lineWidth = mix(0.55, 0.95, k); g.lineJoin = 'round'; g.stroke(edge);
      }
      // The chart itself stands at the front: one hair of light for every price it draws
      const line = found ? data.whole : data.thin, gap = 11; g.save(); g.translate(0, gap); const wash = g.createLinearGradient(0, F.y(118), 0, F.floor + 2); wash.addColorStop(0, css(base, dark ? 0.55 : 0.4)); wash.addColorStop(1, css(base, dark ? 0.92 : 0.85)); g.fillStyle = wash; g.beginPath(); line.forEach((d, i) => { const x = F.x(d.at / POINTS), y = F.y(Math.max(d.price, 82)); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.lineTo(F.x(1), F.floor); g.lineTo(F.x(0), F.floor); g.closePath(); g.fill();
      const hair = g.createLinearGradient(0, F.y(115), 0, F.floor); hair.addColorStop(0, css(ink, 0.34)); hair.addColorStop(1, css(ink, 0.01)); g.strokeStyle = hair; g.lineWidth = 0.45; g.beginPath(); for (const d of line) { const x = F.x(d.at / POINTS); if (d.price < 80) continue; g.moveTo(x, F.y(d.price)); g.lineTo(x, F.floor); } g.stroke();
      const bright = g.createLinearGradient(F.x(0), 0, F.x(1), 0); bright.addColorStop(0, css(ink, 0.8)); bright.addColorStop(0.3, css(dark ? [1, 0.985, 0.93] : ink, 1)); bright.addColorStop(1, css(ink, 0.66)); g.strokeStyle = bright; g.lineWidth = small ? 1 : 1.35; g.beginPath(); let started = false; for (const d of line) { if (d.price < 80) continue; const x = F.x(d.at / POINTS), y = F.y(d.price); started ? g.lineTo(x, y) : g.moveTo(x, y); started = true; } g.stroke(); g.restore();

      // The scale, engraved down the face
      const foot = F.y(61) + gap; g.font = `500 ${small ? 10 : 12}px 'Hanken Grotesk Variable'`; g.textBaseline = 'middle';
      for (let p = 80; p >= 60; p -= 1) { const y = F.y(p) + gap, big = p % 10 === 0; if (y < F.floor + 14) continue; g.strokeStyle = css(ink, big ? 0.75 : 0.3); g.lineWidth = 1; g.beginPath(); g.moveTo(F.x(0), y); g.lineTo(F.x(0) + (big ? 16 : p % 5 ? 6 : 10), y); g.stroke(); if (big) { g.fillStyle = css(ink, 0.85); g.fillText(`${p}`, F.x(0) + 22, y); } }
      // The rail and its carriage
      const at = found ? data.crash.at / POINTS : 0.79, cx = F.x(at), rail = F.floor + face - (small ? 11 : 18); g.strokeStyle = css([0, 0, 0], dark ? 0.8 : 0.25); g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(F.x(0.0), rail); g.lineTo(F.x(1), rail); g.stroke(); g.strokeStyle = css(ink, 0.35); g.lineWidth = 1; g.beginPath(); g.moveTo(F.x(0), rail + 3); g.lineTo(F.x(1), rail + 3); g.stroke();
      if (found) { // Three prices, falling straight through the bed
        const y0 = F.y(100) + gap; g.save(); g.shadowColor = css(haldi, 0.9); g.shadowBlur = dark ? 22 : 8; const fall = g.createLinearGradient(0, y0, 0, foot); fall.addColorStop(0, css(haldi, 0.75)); fall.addColorStop(1, css(haldi, 1)); g.strokeStyle = fall; g.lineWidth = small ? 1.8 : 2.4; g.beginPath(); g.moveTo(cx, y0); g.lineTo(cx, foot); g.stroke(); g.fillStyle = css(haldi); g.beginPath(); g.arc(cx, foot, small ? 3.4 : 5, 0, 7); g.fill(); g.restore();
      }
      g.strokeStyle = css(haldi, found ? 0.28 : 0.9); g.lineWidth = found ? 1 : 1.4; g.beginPath(); g.moveTo(cx, H * 0.17); g.lineTo(cx, rail); g.stroke();
      const w = small ? 30 : 44, h = small ? 16 : 22, steel = g.createLinearGradient(0, rail - h / 2, 0, rail + h / 2); steel.addColorStop(0, css([0.93, 0.92, 0.89])); steel.addColorStop(0.45, css([0.62, 0.62, 0.61])); steel.addColorStop(0.5, css([0.42, 0.42, 0.43])); steel.addColorStop(1, css([0.72, 0.71, 0.69])); g.save(); g.shadowColor = css([0, 0, 0], 0.7); g.shadowBlur = 12; g.shadowOffsetY = 6; g.fillStyle = steel; g.beginPath(); g.roundRect(cx - w / 2, rail - h / 2, w, h, 3); g.fill(); g.restore(); g.strokeStyle = css([0.15, 0.15, 0.16], 0.55); g.lineWidth = 1; for (let i = -3; i <= 3; i++) { if (!i) continue; g.beginPath(); g.moveTo(cx + i * w * 0.115, rail - h * 0.28); g.lineTo(cx + i * w * 0.115, rail + h * 0.28); g.stroke(); } g.fillStyle = css(haldi); g.fillRect(cx - 1.2, rail - h / 2, 2.4, h);

      if (found) { // What the glass sees: every price around the fall
        const R = small ? W * 0.185 : H * 0.185, lx = small ? W * 0.74 : cx + R * 1.18, ly = H * (small ? 0.19 : 0.205), x = (i: number) => lx + ((i - 50) / 50) * R * 0.98, y = (p: number) => ly + R * 0.62 - ((p - 61) / 45) * R * 1.12;
        g.save(); g.shadowColor = css([0, 0, 0], dark ? 0.85 : 0.35); g.shadowBlur = 40; g.shadowOffsetX = 14; g.shadowOffsetY = 24; g.fillStyle = css(blend(base, ink, dark ? 0.05 : 0)); g.beginPath(); g.arc(lx, ly, R, 0, 7); g.fill(); g.restore(); g.save(); g.beginPath(); g.arc(lx, ly, R, 0, 7); g.clip();
        g.strokeStyle = css(ink, 0.13); g.lineWidth = 1; for (let i = 0; i <= 100; i += 10) { g.beginPath(); g.moveTo(x(i), ly - R); g.lineTo(x(i), ly + R); g.stroke(); } g.strokeStyle = css(ink, 0.45); g.lineWidth = 1; g.beginPath(); data.close.forEach((p, i) => (i ? g.lineTo(x(i), y(p)) : g.moveTo(x(i), y(p)))); g.stroke();
        data.close.forEach((p, i) => { const low = p < 70, kept = (data.crash.at - 50 + i) % 100 === 0; g.fillStyle = low ? css(haldi) : css(ink, 0.9); g.beginPath(); g.arc(x(i), y(p), low ? 4 : kept ? 4.4 : 1.35, 0, 7); g.fill(); if (kept) { g.fillStyle = css(base); g.beginPath(); g.arc(x(i), y(p), 2.2, 0, 7); g.fill(); } });
        const glass = g.createLinearGradient(lx - R, ly - R, lx + R, ly + R); glass.addColorStop(0, css([1, 1, 1], 0.17)); glass.addColorStop(0.36, css([1, 1, 1], 0.02)); glass.addColorStop(1, css([1, 1, 1], 0)); g.fillStyle = glass; g.fillRect(lx - R, ly - R, 2 * R, 2 * R); g.restore();
        const ring = g.createConicGradient(-2.2, lx, ly); [[0, 0.96], [0.14, 0.5], [0.3, 0.72], [0.5, 0.3], [0.68, 0.85], [0.82, 0.42], [1, 0.96]].forEach(([s, v]) => ring.addColorStop(s, css([v, v * 0.99, v * 0.96]))); g.strokeStyle = ring; g.lineWidth = small ? 4 : 7; g.beginPath(); g.arc(lx, ly, R, 0, 7); g.stroke(); g.strokeStyle = css([0, 0, 0], 0.5); g.lineWidth = 1; g.beginPath(); g.arc(lx, ly, R - (small ? 2.5 : 4), 0, 7); g.stroke();
      }
    }
    document.fonts.ready.then(draw); const o = new ResizeObserver(draw); o.observe(canvas); const tone = new MutationObserver(draw); tone.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); return () => { o.disconnect(); tone.disconnect(); };
  }, [found]);
  return (
    <div className="still-chart" role="img" aria-label={found ? 'The chart now shows a fall to 61 that lasted three prices.' : 'A chart of 100,000 made-up prices. The lowest price drawn is 83.1.'}>
      <canvas ref={ref} />
      <dl className="still-read" aria-hidden="true"><div><dt>Prices drawn</dt><dd>{found ? '2,000' : '1,000'} <small>of 100,000</small></dd></div><div data-hot={found || undefined}><dt>Lowest price</dt><dd>{found && <del>83.1</del>} {found ? '61.0' : '83.1'}</dd></div></dl>
    </div>
  );
}
