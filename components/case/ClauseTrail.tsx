'use client';
import { useState } from 'react';

/* An answer you can argue with. The reader decides which documents are in force and the
   answer, its source and its reasoning follow. Every document is fictional. */
const DOCS = [
  { id: 'base', name: 'Agreement', when: '2019', text: 'Section 5. Notice period: 15 business days.', job: 'Sets the period' },
  { id: 'a1', name: 'Amendment 1', when: '2021', text: 'Section 5 is replaced. Notice period: 10 business days.', job: 'Replaces it' },
  { id: 'a2', name: 'Amendment 2', when: '2023', text: 'Notices may be delivered by email.', job: 'Changes delivery, not the period' },
] as const;

export default function ClauseTrail() {
  const [on, setOn] = useState<Record<string, boolean>>({ base: true, a1: true, a2: true });
  const [why, setWhy] = useState(false);
  const [end, setEnd] = useState('');
  const answer = !on.base ? null : on.a1 ? '10 business days' : '15 business days';
  const source = !on.base ? '' : on.a1 ? 'Amendment 1, replacing section 5' : 'Agreement, section 5';
  const decides = !on.base ? '' : on.a1 ? 'a1' : 'base';
  function toggle(id: string) { setOn({ ...on, [id]: !on[id] }); setEnd(''); }

  return (
    <div className="ct">
      <fieldset className="ct-docs">
        <legend>Which documents are in force?</legend>
        {DOCS.map((d) => (
          <label key={d.id} data-on={on[d.id]} data-decides={decides === d.id}>
            <input type="checkbox" checked={on[d.id]} onChange={() => toggle(d.id)} />
            <span className="ct-head"><strong>{d.name}</strong> <span>{d.when}</span></span>
            <span className="ct-text">{d.text}</span>
            <span className="ct-job">{decides === d.id ? 'Decides the answer' : on[d.id] ? d.job : 'Not in force'}</span>
          </label>
        ))}
      </fieldset>
      <div className="ct-answer">
        <div aria-live="polite">
          <p className="ct-label">Proposed notice period</p>
          <p className="ct-value">{answer ?? 'No answer'}</p>
          <p className="ct-source">{answer ? <>From {source}</> : 'There is no agreement for the amendments to change, so nothing is proposed.'}</p>
        </div>
        <button type="button" className="cbtn" aria-expanded={why} onClick={() => setWhy(!why)}>{why ? 'Hide the reasoning' : 'Why this answer?'}</button>
        {why && <ol className="ct-why">
          {!on.base && <li>No base agreement is in force.</li>}
          {on.base && <li>The agreement sets 15 business days.</li>}
          {on.base && on.a1 && <li>Amendment 1 replaces that section, so 10 business days applies.</li>}
          {on.base && !on.a1 && <li>Amendment 1 is not in force, so nothing replaces it.</li>}
          {on.base && on.a2 && <li>Amendment 2 changes how notice is delivered. It leaves the period alone.</li>}
        </ol>}
        <div className="ct-row">
          <button type="button" className="cbtn solid" disabled={!answer} onClick={() => setEnd(`Accepted: ${answer}. The record keeps the source beside the decision.`)}>Accept</button>
          <button type="button" className="cbtn" onClick={() => setEnd('Sent back. The question stays open until someone settles it.')}>Send back</button>
        </div>
        <p role="status" className="ct-end">{end}</p>
      </div>
    </div>
  );
}
