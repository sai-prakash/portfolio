'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { CRASH_LENGTH, POINTS, everyNth, lowAndHigh, lowest, makeSeries, type Dot } from '@/lib/series';
import { useWork } from '../work/ShowWork';

/* 100,000 prices, about a thousand columns of pixels. Two ways to choose what to draw. */
const COLUMNS = 1000;
const HEIGHT = 300;
const [TOP, BOTTOM] = [125, 55];
const n = new Intl.NumberFormat('en-GB');
// Places for the crash. Every 100th point misses all four.
const PLACES = [63_217, 21_840, 88_455, 40_099];

export default function PriceChart() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [keep, setKeep] = useState<'nth' | 'range'>('nth');
  const [place, setPlace] = useState(0);
  const series = useMemo(() => makeSeries(PLACES[place]), [place]);
  const dots: Dot[] = useMemo(() => (keep === 'nth' ? everyNth : lowAndHigh)(series.prices, COLUMNS), [keep, series]);
  const low = lowest(dots);
  const real = useMemo(() => series.prices.reduce((a, b) => Math.min(a, b)), [series]);
  const seen = low === real;

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext('2d');
    if (!el || !ctx) return;
    const css = getComputedStyle(el);
    const x = (at: number) => (at / POINTS) * COLUMNS;
    const y = (price: number) => ((TOP - price) / (TOP - BOTTOM)) * HEIGHT;
    ctx.clearRect(0, 0, COLUMNS, HEIGHT);
    if (seen) { ctx.fillStyle = css.getPropertyValue('--sheet-mark'); ctx.fillRect(x(series.crash) - 9, 0, 18, HEIGHT); }
    ctx.strokeStyle = css.getPropertyValue('--sheet-ink');
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (const d of dots) ctx.lineTo(x(d.at), y(d.price));
    ctx.stroke();
  }, [dots, seen, series]);

  useWork(
    keep === 'nth' ? ['i += step'] : ['prices[i] < prices[low]', 'prices[i] > prices[high]'],
    { points: POINTS, drawn: dots.length, lowestReal: real, lowestDrawn: Number(low.toFixed(1)), crash: { at: series.crash, points: CRASH_LENGTH } },
  );

  return (
    <div className="pc">
      <fieldset className="pc-keep">
        <legend>Which points should the chart keep?</legend>
        <label><input type="radio" name="keep" checked={keep === 'nth'} onChange={() => setKeep('nth')} /> Every 100th</label>
        <label><input type="radio" name="keep" checked={keep === 'range'} onChange={() => setKeep('range')} /> Lowest and highest in each column</label>
      </fieldset>
      <div className="pc-sheet">
        <canvas ref={canvas} width={COLUMNS} height={HEIGHT} role="img" aria-label={`Price chart. The lowest price drawn is ${low.toFixed(0)}. ${seen ? 'The crash is visible.' : 'The crash is missing.'}`} />
      </div>
      <div className="pc-read">
        <div role="status">
          <p className="sc-lead">{seen ? `The crash to ${real} is on the chart` : 'This chart is hiding a crash'}</p>
          <p>{seen ? `${n.format(dots.length)} of ${n.format(POINTS)} points are drawn, including the ones that matter.` : `The price fell to ${real}. The lowest point drawn is ${low.toFixed(0)}, and nothing on the chart says so.`}</p>
        </div>
        <button type="button" className="cbtn" onClick={() => setPlace((place + 1) % PLACES.length)}>Move the crash</button>
      </div>
    </div>
  );
}
