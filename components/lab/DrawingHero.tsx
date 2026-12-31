'use client';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { CLAUSES } from '@/lib/hero-lab';
import { decisionRecord } from '@/lib/review-example';
import { HANDS } from '@/components/ground/lamp';
import type { Drawing } from './drawing';
import { watch } from './watch';

/** What someone has decided about the AI's answer */
type Step = 'open' | 'doubt' | 'right' | 'saved';
const SAYS: Record<Step, string> = {
  open: 'Is that right? Pick the number that says when payment is due.',
  doubt: 'Clause 4.3 is about records. When is payment due?',
  right: 'Clause 4.2. The AI’s first answer stays on record.',
  saved: 'Now there is a right answer to test an AI against.',
};
const useLayout = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/** Opening F. The tool below is real from the first moment. A drawing cut into stone lies over it, made from the tool's own layout,
    and wherever a hand rubs the stone the drawing gives way to the software. */
export default function DrawingHero() {
  const stage = useRef<HTMLDivElement>(null), tool = useRef<HTMLElement>(null), canvas = useRef<HTMLCanvasElement>(null), stone = useRef<Drawing | null>(null), notes = useRef<ReturnType<typeof watch> | null>(null);
  const [made, setMade] = useState(false), [whole, setWhole] = useState(false), [step, setStep] = useState<Step>('open'), [thread, setThread] = useState('');
  const { proposal, decision } = decisionRecord(step === 'right' || step === 'saved' ? 'corrected' : 'proposed'), from = decision ? '4.2' : '4.3';

  /* The line from the answer to its clause is measured, so it always ends on the words it means */
  useLayout(() => {
    const el = tool.current!, draw = () => {
      const b = el.getBoundingClientRect(), a = el.querySelector('[data-answer]')!.getBoundingClientRect(), z = el.querySelector(`[data-clause="${from}"]`)!.getBoundingClientRect(), x0 = a.right - b.left + 10, y0 = a.top - b.top + a.height * 0.56, x1 = z.left - b.left + 5, y1 = z.bottom - b.top - 3, out = b.width - Math.max(9, b.width * 0.026), n = (v: number) => v.toFixed(1);
      // Out to the margin, down it, and back under the words, so it never crosses what it points at
      setThread(`M${n(x0)} ${n(y0)}L${n(out - 16)} ${n(y0)}Q${n(out)} ${n(y0)} ${n(out)} ${n(y0 + 16)}L${n(out)} ${n(y1 - 12)}Q${n(out)} ${n(y1)} ${n(out - 12)} ${n(y1)}L${n(x1)} ${n(y1)}`);
    };
    draw(); const o = new ResizeObserver(draw); o.observe(el); document.fonts?.ready.then(draw); return () => o.disconnect();
  }, [from]);
  useEffect(() => { stone.current?.redraw(); }, [thread, step]);

  useEffect(() => {
    const el = stage.current!, seen = notes.current = watch('drawing', el.parentElement!); let gone = false, off = () => {};
    Promise.all([import('./drawing'), document.fonts.ready]).then(([{ cutDrawing }]) => {
      if (gone || !canvas.current) return;
      const d = cutDrawing(canvas.current, tool.current!, { whole: () => { setWhole(true); seen.mark('shown'); }, lost: () => { setMade(false); setWhole(true); } });
      if (!d) { setWhole(true); return; } stone.current = d; setMade(true); if (process.env.NODE_ENV === 'development') Object.assign(window, { lab: d });
      const lamp = (x: number, y: number) => d.lamp(x, y); HANDS.add(lamp); off = () => { HANDS.delete(lamp); d.end(); stone.current = null; };
    }).catch((e) => { console.warn('drawing', e); setWhole(true); });
    return () => { gone = true; off(); seen.end(); };
  }, []);

  /* A hand, a tap and a keyboard all bring it to life. The tool underneath receives every press. */
  useEffect(() => {
    const el = stage.current!, stop = new AbortController(), o = { signal: stop.signal, passive: true };
    el.addEventListener('pointermove', (e) => { for (const p of e.getCoalescedEvents?.() ?? [e]) stone.current?.rub(p.clientX, p.clientY); }, o);
    el.addEventListener('pointerdown', (e) => stone.current?.press(e.clientX, e.clientY), o);
    el.addEventListener('pointerleave', () => stone.current?.lift(), o);
    el.addEventListener('focusin', (e) => { const t = e.target as Element; if (!t.matches(':focus-visible')) return; const b = t.getBoundingClientRect(); stone.current?.press(b.left + b.width / 2, b.top + b.height / 2); }, o);
    return () => stop.abort();
  }, []);

  const pick = (n: string) => { notes.current?.mark('source'); if (n === '4.2') notes.current?.mark('corrected'); setStep(n === '4.2' ? 'right' : 'doubt'); };
  const again = () => { setStep('open'); setWhole(false); stone.current?.again(); };
  return (
    <div className="lab-object" data-made={made || undefined} data-whole={whole || undefined}>
      <div className="lab-stage" ref={stage}>
        <section className="tool" ref={tool} data-step={step} aria-label="Check an AI’s answer against a made-up agreement">
          <header data-cut="bar"><span>Golden dataset review</span><span>Page 4</span></header>
          <div className="tool-field">
            <p className="tool-name">Payment is due in</p>
            <p className="tool-value"><strong data-answer>{decision ? '30' : '60'} days</strong></p>
            <p className="tool-from">{decision ? <><span>Checked by you.</span> <del>AI said {proposal.days} days</del></> : <span>AI answer, from clause 4.3</span>}</p>
          </div>
          <div className="tool-page" data-cut="page">
            <p className="tool-head">Payment and records</p>
            {CLAUSES.map((c) => <p key={c.n}><b>{c.n}</b><span>{c.before}{c.value && <button type="button" data-cut="pick" data-clause={c.n} aria-pressed={from === c.n} aria-label={`${c.value}, clause ${c.n}`} onClick={() => pick(c.n)}>{c.value}</button>}{c.after}</span></p>)}
          </div>
          <svg className="tool-thread" aria-hidden="true" data-cut="thread"><path d={thread} /></svg>
          <div className="tool-do">
            <button type="button" className="btn" data-cut="solid" aria-disabled={step === 'saved'} onClick={() => { if (step === 'saved') return; if (decision) notes.current?.mark('saved'); setStep(decision ? 'saved' : 'doubt'); }}>{step === 'saved' ? 'Saved' : decision ? 'Save 30 days' : 'Approve 60 days'}</button>
            <p role="status">{SAYS[step]}</p>
          </div>
        </section>
        <canvas ref={canvas} aria-hidden="true" />
      </div>
      <div className="lab-say">
        <p>{whole ? 'That was a drawing. Now it’s software, and it works. I do both halves of that job.' : 'A drawing of a tool that checks AI’s answers.'}</p>
        <div className="actions">
          {whole ? <>{/* The workbench says "your correction", so it is only told about one that was made */}<Link className="btn" href={decision ? '/work/golden-datasets#reviewed' : '/work/golden-datasets'} onClick={() => notes.current?.mark('workbench')}>Explore the workbench</Link>{made && <button type="button" className="lab-again" onClick={again}>Draw it again</button>}</>
            : <button type="button" className="btn ghost" onClick={() => stone.current?.all()}>Make it real</button>}
        </div>
      </div>
    </div>
  );
}
