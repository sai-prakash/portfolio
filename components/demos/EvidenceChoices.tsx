'use client';
import { useState } from 'react';

export default function EvidenceChoices() {
  const [view, setView] = useState(2);
  const [open, setOpen] = useState(false);
  return <div className="review-sample">
    <div className="seg" role="group" aria-label="Evidence layout" style={{flexWrap:'wrap'}}>
      {['Autofill','All evidence','On demand'].map((s,i) =>
        <button key={s} type="button" aria-pressed={view===i} onClick={() => {setView(i);setOpen(false);}}>{s}</button>)}
    </div>
    <div className="excerpt" aria-live="polite">
      <p className="eyeline">Proposed notice period</p>
      <strong>10 business days</strong>
    </div>
    {view===2 && <button type="button" className="btn ghost" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Hide source' : 'Inspect source'}</button>}
    {view===1 && <p className="hint">Agreement, section 2 · Payments settle on working days.</p>}
    {(view===1 || open) && <div>
      <p className="hint">Agreement, section 5 · The notice period is 15 business days.</p>
      <p className="hint">Amendment 1 · Section 5 now requires <mark>10 business days</mark> of notice.</p>
    </div>}
    {view===1 && <p className="hint">Amendment 2 · Notices may be delivered electronically.</p>}
    {view===0 && <p className="hint">The reviewer has to leave the form to establish which clause applies.</p>}
  </div>;
}
