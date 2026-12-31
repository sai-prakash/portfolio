'use client';
import '@fontsource/eczar/latin-400.css';
import '@fontsource/eczar/latin-500.css';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { CLAUSES, SAYS, type Say } from '@/lib/hero-lab';
import { HANDS } from '@/components/ground/lamp';
import type { Doc } from './document';
import { watch } from './watch';

const PULLED = 0.5, TAGS = ['The agreement', 'What the AI read', 'What a person checked'];

/** Opening A. The page is a plain sheet of HTML first. When the browser can, the same sheet becomes something you can pull apart. */
export default function DocumentHero() {
  const stage = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), tags = useRef<HTMLDivElement>(null), doc = useRef<Doc | null>(null), notes = useRef<ReturnType<typeof watch> | null>(null);
  const [say, setSay] = useState<Say>('rest'), [made, setMade] = useState(false);
  const checked = say === 'right' || say === 'done';

  useEffect(() => {
    const el = stage.current!, seen = notes.current = watch('document', el.parentElement!); let gone = false, off = () => {};
    Promise.all([import('./document'), import('./sheets').then((m) => m.ready())]).then(([{ layDocument }]) => {
      if (gone || !canvas.current) return;
      const d = layDocument(canvas.current, el, {
        say: setSay,
        tags: (all) => all.forEach((t, i) => { const e = tags.current?.children[i] as HTMLElement | undefined; if (!e) return; e.style.opacity = `${t.show}`; e.style.transform = `translate(${t.x}px, ${t.y}px)`; }),
        press: () => { try { navigator.vibrate?.(18); } catch { /* not every phone */ } }, lost: () => setMade(false),
      });
      if (!d) return; doc.current = d; setMade(true); if (process.env.NODE_ENV === 'development') Object.assign(window, { lab: d });
      const lamp = (x: number, y: number) => d.lamp(x, y); HANDS.add(lamp); off = () => { HANDS.delete(lamp); d.end(); doc.current = null; };
    }).catch((e) => console.warn('document', e)); // the plain sheet stays, and still works
    return () => { gone = true; off(); seen.end(); };
  }, []);

  /* A pull lifts the sheet. A long pull or a press checks the source. */
  useEffect(() => {
    const el = stage.current!, stop = new AbortController(), o = { signal: stop.signal }; let start: { x: number; y: number; id: number } | null = null, far = 0, went = false;
    const over = (e: PointerEvent) => !(e.target as Element).closest('button, a');
    el.addEventListener('pointerdown', (e) => { if (e.button || !e.isPrimary || !over(e)) return; start = { x: e.clientX, y: e.clientY, id: e.pointerId }; far = 0; went = false; }, o);
    addEventListener('pointermove', (e) => {
      if (start?.id === e.pointerId) { const dx = e.clientX - start.x, dy = e.clientY - start.y; if (!went && Math.hypot(dx, dy) < 6) return; if (!went) { went = true; el.setPointerCapture(e.pointerId); el.dataset.held = ''; } far = doc.current?.pull(dx, dy) ?? 0; }
      if (e.pointerType !== 'touch') { const b = el.getBoundingClientRect(); if (e.clientX > b.left - 60 && e.clientX < b.right + 60 && e.clientY > b.top - 60 && e.clientY < b.bottom + 60) doc.current?.hand(e.clientX, e.clientY); else doc.current?.leave(); }
    }, { ...o, passive: true });
    const up = (e: PointerEvent) => { if (start?.id !== e.pointerId) return; start = null; delete el.dataset.held; if (e.type === 'pointercancel') { doc.current?.drop(); return; } if (went && far < PULLED) doc.current?.drop(); else check(); };
    addEventListener('pointerup', up, o); addEventListener('pointercancel', up, o); return () => stop.abort();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  /** Without WebGL the words still change, one press at a time. */
  useEffect(() => { if (say === 'wrong') notes.current?.mark('source'); if (say === 'done') notes.current?.mark('shown'); }, [say]);
  const check = () => { if (doc.current) doc.current.play(); else setSay((s) => ({ rest: 'wrong', wrong: 'right', right: 'done', done: 'rest' } as const)[s]); };

  return (
    <div className="lab-object" data-made={made || undefined} data-say={say}>
      <div className="lab-stage" ref={stage}>
        <div className="doc-plain">
          <p className="doc-by">AI answer</p>
          <p className="doc-says">Payment is due in <strong>{checked ? <><del>60 days</del> <ins>30 days</ins></> : '60 days'}</strong></p>
          <ol aria-label="The agreement, page 4">{CLAUSES.map((c) => <li key={c.n} data-on={c.n === (checked ? '4.2' : say === 'wrong' ? '4.3' : '') || undefined}><b>{c.n}</b> <span>{c.before}{c.value && <mark>{c.value}</mark>}{c.after}</span></li>)}</ol>
        </div>
        <canvas ref={canvas} aria-hidden="true" />
        <div className="doc-corner" aria-hidden="true" />
        <div className="doc-tags" ref={tags} aria-hidden="true">{TAGS.map((t) => <span key={t}><i>{t}</i></span>)}</div>
      </div>
      <div className="lab-say">
        <p role="status">{SAYS[say]}</p>
        <div className="actions">
          {say === 'done' ? <><Link className="btn" href="/work/golden-datasets" onClick={() => notes.current?.mark('workbench')}>Explore the workbench</Link><button type="button" className="lab-again" onClick={check}>See it again</button></>
            : <button type="button" className="btn ghost" onClick={check}>{say === 'rest' ? 'Check the source' : 'Skip ahead'}</button>}
        </div>
      </div>
    </div>
  );
}
