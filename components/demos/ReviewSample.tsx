'use client';
import { useState } from 'react';

export default function ReviewSample() {
  const [value, setValue] = useState('60');
  const [decision, setDecision] = useState('');
  const changed = value.trim() !== '60';
  return <div className="review-sample">
    <p className="eyeline">Fictional document · Page 4</p>
    <div className="excerpt">4.2 &nbsp; Payment falls due within <mark>30 days</mark> of receipt. The supplier must retain a delivery record for 60 days.</div>
    <p className="hint">The model picked the retention period. Compare the two numbers, then review the proposed term.</p>
    <label>Payment term in days
      <input type="text" inputMode="numeric" maxLength={4} value={value} onChange={e => {setValue(e.target.value);setDecision('');}} />
    </label>
    <div className="row">
      <button className="btn" type="button" onClick={() => setDecision(!/^\d+$/.test(value.trim()) ? 'Enter a number of days.' :
        Number(value) === 30 ? 'Corrected to 30 days. The source and the original suggestion stay together.' :
        'That value conflicts with clause 4.2. Check the payment term or reject the suggestion.')}>{changed ? 'Save correction' : 'Accept value'}</button>
      <button className="btn ghost" type="button" onClick={() => setDecision('Rejected. This field stays unresolved for review.')}>Reject</button>
      <button className="btn ghost" type="button" onClick={() => {setDecision('');setValue('60');}}>Reset</button>
    </div>
    <p role="status">{decision}</p>
    <p className="hint">This exercise checks against a known answer. A reviewer makes the real decision.</p>
  </div>;
}
