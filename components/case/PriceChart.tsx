'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { CRASH_PRICE, CRASH_LENGTH, POINTS, everyNth, lowAndHigh, lowest, makeSeries, type Dot } from '@/lib/series';
import { useWork } from '../work/ShowWork';

/* 100,000 prices, about a thousand columns of pixels. Two ways to choose what to draw. */
const COLUMNS = 1000;
const HEIGHT = 300;
const [TOP, BOTTOM] = [125, 55];
const n = new Intl.NumberFormat('en-GB');
// Each detail view has one sample in the middle, with 50 prices on either side.
const PLACES = [63_200, 21_800, 88_400, 40_100];
// Generate once for this demo, outside render, with the drop outside the data.
const original = makeSeries(POINTS).prices;

export default function PriceChart() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [keep, setKeep] = useState<'nth' | 'range'>('nth');
  const [place, setPlace] = useState(0);
  const [offset, setOffset] = useState(18);
  const sample = PLACES[place];
  const start = sample - 50;
  const series = useMemo(() => {
    const crash = sample + offset - 1;
    const prices = original.slice();
    prices.fill(CRASH_PRICE, crash, crash + CRASH_LENGTH);
    return { prices, crash };
  }, [sample, offset]);
  const dots: Dot[] = useMemo(() => (keep === 'nth' ? everyNth : lowAndHigh)(series.prices, COLUMNS), [keep, series]);
  const low = lowest(dots);
  const real = useMemo(() => series.prices.reduce((a, b) => Math.min(a, b)), [series]);
  const seen = low === real;
  const yDetail = (v: number) => 8 + (TOP - v) / (TOP - BOTTOM) * 108;
  const detail = Array.from(series.prices.subarray(start, start + 101), (price, i) =>
    (i ? 'L' : 'M') + i + ' ' + yDetail(price)).join(' ');
  const retained = dots.filter(d => d.at >= start && d.at <= start + 100);

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext('2d');
    if (!el || !ctx) return;
    const css = getComputedStyle(el);
    const x = (at: number) => (at / POINTS) * COLUMNS;
    const y = (price: number) => ((TOP - price) / (TOP - BOTTOM)) * HEIGHT;
    ctx.clearRect(0, 0, COLUMNS, HEIGHT);
    ctx.fillStyle = css.getPropertyValue('--sheet-mark'); ctx.fillRect(x(sample) - 9, 0, 18, HEIGHT);
    ctx.strokeStyle = css.getPropertyValue('--sheet-ink');
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (const d of dots) ctx.lineTo(x(d.at), y(d.price));
    ctx.stroke();
  }, [dots, sample]);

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
        <canvas ref={canvas} width={COLUMNS} height={HEIGHT} role="img" aria-label={`Price chart. The lowest price drawn is ${low.toFixed(1)}. ${seen ? 'The crash is visible.' : 'The crash is missing.'}`} />
      </div>
      <div className="pc-zoom">
        <div className="pc-bridge" style={{ left: (sample / POINTS * 100) + '%' }} aria-hidden="true" />
        <div className="pc-meta"><strong>101 prices up close</strong><span>Low in data <b>{real}</b> · On chart <b>{low.toFixed(1)}</b></span></div>
        <div className="pc-lens">
          <svg viewBox="0 0 100 124" preserveAspectRatio="none" aria-hidden="true">
            <path d={detail} fill="none" stroke="currentColor" strokeWidth="1.7" vectorEffect="non-scaling-stroke" />
          </svg>
          {retained.map(d => <i aria-hidden="true" key={d.at} style={{left: (d.at - start) + '%', top: yDetail(d.price) / 124 * 100 + '%'}} />)}
          <span className="pc-probe" aria-hidden="true" style={{left: (50 + offset) + '%'}}><b>↔</b></span>
          <input type="range" aria-label="Position of the three-price drop" min="-48" max="48" step="1" value={offset}
            aria-valuetext={`Drop centred on index ${n.format(sample + offset)}. ${seen ? 'Visible' : 'Missing'} in the overview.`}
            onChange={e => setOffset(Number(e.currentTarget.value))} />
        </div>
        <div className="pc-meta"><span>Drag the yellow line or use arrow keys.</span><span>● Kept on chart</span></div>
        <button type="button" className="cbtn" onClick={() => setOffset(Math.abs(offset) < 2 ? 17 : 0)}>
          {Math.abs(offset) < 2 ? 'Move between samples' : 'Centre the drop'}
        </button>
      </div>
      <div className="pc-read">
        <div role="status">
          <p className="sc-lead">{seen ? `The crash to ${real} is on the chart` : 'This chart is hiding a crash'}</p>
          <p>{seen ? `${n.format(dots.length)} of ${n.format(POINTS)} points are drawn, including the lowest price.` : `The price fell to ${real}. The lowest point drawn is ${low.toFixed(1)}, so the overview misses the drop.`}</p>
        </div>
        <button type="button" className="cbtn" onClick={() => setPlace((place + 1) % PLACES.length)}>Move the crash</button>
      </div>
    </div>
  );
}
