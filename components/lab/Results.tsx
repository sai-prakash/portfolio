'use client';
import { useEffect, useState } from 'react';
import { forget, notes, type Note } from './watch';

const NAMES: Record<string, string> = { document: 'A, the document', drawing: 'F, the drawing' }, secs = (n?: number) => (n === undefined ? 'No' : `${n.toFixed(1)} s`);

/** What happened on this device during the test */
export default function Results() {
  const [all, setAll] = useState<Note[]>([]);
  useEffect(() => { const read = () => setAll(notes()); read(); addEventListener('pageshow', read); return () => removeEventListener('pageshow', read); }, []);
  if (!all.length) return <p className="muted">No visits yet.</p>;
  return (
    <>
      <p>{Object.keys(NAMES).map((h) => { const of = all.filter((n) => n.hero === h); return of.length ? `${NAMES[h]}: ${of.filter((n) => Math.min(n.near ?? 99, n.press ?? 99) <= 10).length} of ${of.length} within ten seconds. ` : ''; })}</p>
      <table>
        <thead><tr><th scope="col">Opening</th><th scope="col">Moved over it</th><th scope="col">Pressed it</th><th scope="col">Reached the end</th></tr></thead>
        <tbody>{[...all].reverse().map((n) => <tr key={n.at}><th scope="row">{NAMES[n.hero] ?? n.hero}</th><td>{secs(n.near)}</td><td>{secs(n.press)}{n.how ? `, ${n.how}` : ''}</td><td>{secs(n.done)}</td></tr>)}</tbody>
      </table>
      <button type="button" className="btn ghost" onClick={() => { forget(); setAll([]); }}>Clear these results</button>
    </>
  );
}
