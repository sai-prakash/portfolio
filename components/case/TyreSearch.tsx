'use client';
import { useMemo, useState } from 'react';
import { CATALOGUE, SHOWN, SPEEDS, askForMatches, getEverything, seconds } from '@/lib/tyres';
import { useWork } from '../work/ShowWork';

const USUAL = ['Heron 205/55 R16', 'Tarn 185/60 R15', 'Birch 295/70 R22'];
const n = new Intl.NumberFormat('en-GB');
const size = (bytes: number) => (bytes > 1e6 ? `${(bytes / 1e6).toFixed(1)} MB` : bytes > 1e3 ? `${(bytes / 1e3).toFixed(1)} KB` : `${bytes} bytes`);

export default function TyreSearch() {
  const [way, setWay] = useState<'all' | 'ask'>('all');
  const [search, setSearch] = useState('205/55');
  const [speed, setSpeed] = useState<keyof typeof SPEEDS>('slow');
  const reply = useMemo(() => (way === 'all' ? getEverything : askForMatches)(search.trim()), [way, search]);
  const wait = seconds(reply.bytes, speed);
  const found = reply.shown.length;

  useWork(way === 'all' ? ['const sent = CATALOGUE'] : ['sent.length === SHOWN', 'sent.push(row(t))'], { search: search.trim(), rowsSent: reply.rows, rowsShown: found, bytesSent: reply.bytes, secondsToWait: Number(wait.toFixed(1)) });

  return (
    <div className="pc ty">
      <fieldset className="pc-keep">
        <legend>How should the page find a tyre?</legend>
        <label><input type="radio" name="way" checked={way === 'all'} onChange={() => setWay('all')} /> Get everything, then filter</label>
        <label><input type="radio" name="way" checked={way === 'ask'} onChange={() => setWay('ask')} /> Ask for what’s needed</label>
      </fieldset>
      <div className="pc-sheet ty-sheet">
        <label htmlFor="ty-search">Model or size</label>
        <input id="ty-search" type="search" value={search} autoComplete="off" onChange={(e) => setSearch(e.target.value)} />
        <div className="ty-usual" role="group" aria-label="Order again">
          <span>Order again</span>
          {USUAL.map((u) => <button key={u} type="button" aria-pressed={search === u} onClick={() => setSearch(u)}>{u}</button>)}
        </div>
        <ul className="ty-rows" aria-label="Tyres found">
          {reply.shown.map((t) => <li key={t.code}><b>{t.name}</b><span>{t.size}</span><span>{t.vehicle}</span></li>)}
          {!found && <li>No tyre matches. Try 205/55 or Heron.</li>}
        </ul>
      </div>
      <div className="pc-read">
        <div role="status">
          <p className="sc-lead">{wait.toFixed(1)} seconds to wait</p>
          <p>{way === 'all'
            ? `${n.format(CATALOGUE.length)} tyres travelled so the page could show ${found}. That is ${size(reply.bytes)}.`
            : `${found === 1 ? 'One tyre' : `${found} tyres`} travelled, and the page shows ${found === 1 ? 'it' : 'them all'}. That is ${size(reply.bytes)}. The list above is the same as before.`}</p>
        </div>
        <button type="button" className="cbtn" onClick={() => setSpeed(speed === 'slow' ? 'fast' : 'slow')}>{speed === 'slow' ? 'Try a fast connection' : 'Try a slow connection'}</button>
      </div>
      <p className="ty-note">{speed === 'slow' ? 'Slow connection: 1 megabit a second.' : 'Fast connection: 50 megabits a second.'} Up to {SHOWN} tyres are shown.</p>
    </div>
  );
}
