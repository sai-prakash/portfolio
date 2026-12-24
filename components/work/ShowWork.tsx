'use client';
import { createContext, useContext, useEffect, useId, useRef, useState, type ReactNode } from 'react';
import type { Proof } from '@/lib/proofs';
import type { Source } from './source';
import Lines from './Lines';
import './work.css';

/* Every example can open up and show what is behind it: the code with the lines that just ran,
   the data at that moment, and tests that run in the page. */
type Report = { ran: string[]; data: unknown };
const Work = createContext<(r: Report) => void>(() => {});

/** An example calls this with the lines that decided its answer and the data behind it. */
export function useWork(ran: string[], data: unknown) {
  const tell = useContext(Work);
  const now = JSON.stringify({ ran, data });
  useEffect(() => tell(JSON.parse(now)), [tell, now]);
}

export default function ShowWork({ name, source, children }: { name: string; source: Source; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [report, tell] = useState<Report>({ ran: [], data: null });
  const [proofs, setProofs] = useState<Proof[]>([]);
  const [results, setResults] = useState<boolean[]>([]);
  const pre = useRef<HTMLPreElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const id = useId();
  const passed = results.filter(Boolean).length;
  const finished = proofs.length > 0 && results.length === proofs.length;

  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => { if (open) import('@/lib/proofs').then((m) => setProofs(m.PROOFS[name] ?? [])); }, [open, name]);

  // Keep the line that ran in view, without moving the page.
  const ran = report.ran.join('\n');
  useEffect(() => {
    const box = pre.current;
    const line = box?.querySelector<HTMLElement>('[data-ran]');
    if (!open || !box || !line) return;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    box.scrollTo({ top: line.offsetTop - box.clientHeight / 3, behavior: calm ? 'auto' : 'smooth' });
  }, [open, ran]);

  function run() {
    clearTimeout(timer.current);
    const all = proofs.map((p) => { try { return p.run(); } catch { return false; } });
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return setResults(all);
    const step = (n: number) => { setResults(all.slice(0, n)); if (n < all.length) timer.current = setTimeout(() => step(n + 1), 110); };
    step(1);
  }

  return (
    <Work.Provider value={tell}>
      {children}
      <div className="work-bar">
        <button type="button" role="switch" aria-checked={open} aria-controls={id} onClick={() => setOpen(!open)}><i aria-hidden="true" />Show the work</button>
        <p>The code, data and tests behind this example</p>
      </div>
      <div className="work" id={id} hidden={!open}>
        <section aria-label="Code">
          <div className="work-head"><h3>The code</h3><a href={source.href}>{source.file}</a></div>
          <p>{report.ran.length ? 'The marked lines decided what you see above. Use the example and they move.' : 'Use the example above to see which lines run.'}</p>
          <pre ref={pre} tabIndex={0} aria-label={`Code from ${source.file}`}><Lines code={source.code} ran={report.ran} /></pre>
        </section>
        <div className="work-side">
          <section aria-label="Data">
            <h3>The data right now</h3>
            <pre tabIndex={0} aria-label="Data behind the example"><code>{JSON.stringify(report.data, null, 2)}</code></pre>
          </section>
          <section aria-label="Tests">
            <div className="work-head"><h3>The tests</h3><button type="button" onClick={run} disabled={!proofs.length}>{results.length ? 'Run again' : 'Run the tests'}</button></div>
            <ul>{proofs.map((p, i) => <li key={p.name} data-ok={results[i]}><b>{results[i] === undefined ? 'Not run' : results[i] ? 'Passed' : 'Failed'}</b>{p.name}</li>)}</ul>
            <p role="status">{finished ? `${passed} of ${proofs.length} passed, in your browser. The same tests run before each release.` : ''}</p>
          </section>
        </div>
      </div>
    </Work.Provider>
  );
}
