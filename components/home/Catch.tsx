'use client';
import { useRef, useState } from 'react';
import Link from 'next/link';
import { ANSWERS, CLAUSES, isWrong, type AnswerId } from '@/lib/catch';
import { track } from '@/lib/visits';
import './catch.css';

/** Three answers, one mistake. The visitor does the job the real tool was built for, then sees the tool. */
export default function Catch({ as: Title = 'h2' }: { as?: 'h1' | 'h2' }) {
  const missed = useRef(new Set<AnswerId>()), said = useRef<HTMLParagraphElement>(null);
  const [pick, setPick] = useState<AnswerId | null>(null), [solved, setSolved] = useState(false), [sent, setSent] = useState('');
  const answer = ANSWERS.find((a) => a.id === pick);

  function choose(id: AnswerId) {
    if (solved) return;
    setPick(id);
    if (!isWrong(id)) { missed.current.add(id); track('catch_missed', { answer: id }); return; }
    setSolved(true);
    track('catch_solved');
    said.current?.focus({ preventScroll: true });
  }
  async function share() {
    const url = `${location.origin}/catch`, text = `One of these three AI answers is wrong. Can you tell which?`;
    track('catch_shared');
    try {
      if (navigator.share && matchMedia('(pointer: coarse)').matches) { await navigator.share({ text, url }); return; }
      await navigator.clipboard.writeText(`${text} ${url}`); setSent('Copied. Paste it to a colleague.');
    } catch (e) { if ((e as Error).name !== 'AbortError') setSent(`Copy this link: ${url}`); }
  }

  return (
    <div className="proof catch" data-solved={solved || undefined}>
      <div className="imprint"><span>Supply agreement, page 4</span><span>Made up</span></div>
      <Title className="catch-title">{solved ? 'You caught it.' : 'One of these AI answers is wrong.'}</Title>
      <ol className="catch-page">{CLAUSES.map((c) => (
        <li key={c.id} data-on={answer?.settles === c.id || undefined}><b>{c.id}</b><span>{c.before}<mark>{c.mark}</mark>{c.after}</span></li>
      ))}</ol>
      <p className="catch-ask" id="catch-ask">{solved ? 'The answers, checked' : 'Which one would you stop?'}</p>
      <ul className="catch-answers" aria-labelledby="catch-ask">{ANSWERS.map((a) => {
        const wrong = isWrong(a.id), state = solved ? (wrong ? 'fixed' : 'right') : missed.current.has(a.id) && pick ? 'right' : undefined;
        return <li key={a.id}><button type="button" data-state={state} aria-disabled={solved || undefined} onClick={() => choose(a.id)}>
          <span>{a.question}</span>
          <strong>{solved && wrong ? <><del>{a.value}</del> 30 days</> : a.value}</strong>
          <small>{state === 'right' ? 'Correct' : state === 'fixed' ? 'Clause 4.2' : `Clause ${a.cites}`}</small>
        </button></li>;
      })}</ul>
      <div className="catch-end">
        <p role="status" ref={said} tabIndex={-1}>{solved ? 'The 60 days is real, but clause 4.3 is about records. I built a tool that helps people at JPMorgan Chase catch mistakes like this.'
          : answer ? `Clause ${answer.settles} says the same, so that one is right.` : 'Read the page, then press the answer you don’t trust.'}</p>
        {solved && <div className="row"><Link className="btn" href="/work/golden-datasets#reviewed">See the tool</Link><button type="button" className="btn ghost" onClick={() => void share()}>Send it to a colleague</button></div>}
        {sent && <p className="catch-sent" role="status">{sent}</p>}
      </div>
    </div>
  );
}
