'use client';
import { useState } from 'react';
import { PROBLEMS, STAGES, stateOf } from '@/lib/pipeline';
import { tellDot } from '@/components/dot/bus';
import './pipeline.css';

const TWO = [{ id: 'a', value: '60 days', where: '4.3', text: 'The supplier keeps a delivery record for 60 days.', who: 'First model' }, { id: 'b', value: '30 days', where: '4.2', text: 'Payment falls due within 30 days of receipt of a valid invoice.', who: 'Second model' }];
const SAID: Record<string, string> = { a: 'You picked the paragraph about delivery records. Payment has its own clause, so this one would come back as a mistake.', b: 'Right. Clause 4.2 is about payment. The first answer is kept beside it, as a test for the next model.', none: 'You rejected both. The field stays empty with your reason, and someone follows it up.' };

/** The path of a document, with four ways to break it. */
export default function Pipeline() {
  const [id, setId] = useState('');
  const [pick, setPick] = useState('');
  const problem = PROBLEMS.find((p) => p.id === id) ?? null;
  return (
    <figure className="pipe">
      <div className="pipe-ask" role="group" aria-labelledby="pipe-ask"><p id="pipe-ask">Break something and see who notices:</p>
        {PROBLEMS.map((p) => <button key={p.id} type="button" aria-pressed={id === p.id} onClick={() => { setId(id === p.id ? '' : p.id); setPick(''); tellDot({ note: 'tried' }); }}>{p.name}</button>)}
      </div>
      <ol className="pipe-line">
        {STAGES.map((s) => { const state = stateOf(s.id, problem); return (
          <li key={s.id} data-state={state}>
            <b>{s.name}</b><span>{s.does}</span>{s.keeps && <small>Keeps: {s.keeps}</small>}
            {state === 'wrong' && <em>Goes wrong here</em>}{state === 'caught' && <em data-ok="">{problem!.from === s.id ? 'Goes wrong and is noticed here' : 'Noticed here'}</em>}
          </li>); })}
      </ol>
      <div className="pipe-said" role="status">
        {!problem ? <p>Only the sixth step needs a person. Nothing counts as checked without it.</p> : <><p><b>{problem.what}</b> {problem.then}</p></>}
      </div>
      {id === 'disagree' && <div className="pipe-two" role="group" aria-label="When is payment due?">
        <p>When is payment due? You’re the reviewer.</p>
        {TWO.map((t) => <button key={t.id} type="button" aria-pressed={pick === t.id} onClick={() => setPick(t.id)}><small>{t.who}</small><strong>{t.value}</strong><span><i>{t.where}</i> {t.text}</span></button>)}
        <button type="button" className="pipe-none" aria-pressed={pick === 'none'} onClick={() => setPick('none')}>Reject both</button>
        <p role="status">{pick ? SAID[pick] : ''}</p>
      </div>}
      <figcaption>The pipeline, simplified. The agreement and the failures are made up.</figcaption>
    </figure>
  );
}
