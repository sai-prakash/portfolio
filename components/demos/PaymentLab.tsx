'use client';
import { findEgg } from '@/lib/eggs';
import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { paymentExample, PRESETS, runChecks, taskChecks } from '@/lib/playground';

export function LinkedPaymentLab() {
  const state = useSearchParams().get('payment');
  const ready = state === 'ready';
  return <PaymentLab key={state} initialReference={ready || state === 'reference'} initialApprove={ready} />;
}

export default function PaymentLab({ initialReference = false, initialApprove = false }: { initialReference?: boolean; initialApprove?: boolean } = {}) {
  const [reference, setReference] = useState(initialReference);
  const [approve, setApprove] = useState(initialApprove);
  const [value, setValue] = useState('');
  const [result, setResult] = useState('');
  const [keyboard, setKeyboard] = useState(false);
  const approved = result.startsWith('Simulated approval');
  const example = paymentExample(reference, approve);
  const rules = runChecks(example);
  const tasks = taskChecks(example, PRESETS[0].prompt);
  const complete = tasks.every(t => t.ok);
  return <div className="trial">
    <fieldset>
      <legend>Build a payment form with a reference field</legend>
      <div className="toggles">
        <label><input type="checkbox" checked={reference} onChange={e => { setReference(e.target.checked); setValue(''); setResult(''); setKeyboard(false); }}/>Reference field</label>
        <label><input type="checkbox" checked={approve} onChange={e => { setApprove(e.target.checked); setResult(''); setKeyboard(false); }}/>Approve button</label>
      </div>
    </fieldset>
    <div className="findings" aria-live="polite" aria-atomic="true">
      <div><span>System checks</span><strong className="good">{rules.filter(c => c.ok).length} / {rules.length} passed</strong></div>
      <div><span>Task requirements</span><strong className={complete ? 'good' : 'bad'}>{tasks.filter(t => t.ok).length} / {tasks.length} met</strong></div>
      <div><span>Approval simulation</span><strong>{approved ? 'Completed' : result.startsWith('Blocked') || result.startsWith('Enter') ? 'Blocked' : 'Untested'}</strong></div>
      <div><span>Keyboard approval</span><strong>{approved && keyboard ? 'Observed' : 'Untested'}</strong></div>
    </div>
    <div className="task-box">
      <strong>Payment · €2,400.00</strong>
      <p className="hint">Simulation only. Use a fictional reference.</p>
      {reference && <label>Reference<input value={value} onChange={e => {setValue(e.target.value);setResult(''); setKeyboard(false);}} placeholder="INV-204" maxLength={40}/></label>}
      <div className="row">
        {approve && <button className="btn" type="button" onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') setKeyboard(true); }}
          onPointerDown={() => setKeyboard(false)}
          onClick={() => { if (keyboard && reference && value.trim()) findEgg('time'); setResult(!reference ? 'Blocked. Restore the reference field.' : !value.trim() ? 'Enter a reference to approve.' : 'Simulated approval for ' + value.trim() + '.'); }}>Approve payment</button>}
        <button className="btn ghost" type="button" onClick={() => { setApprove(false); setReference(false); setValue(''); setKeyboard(false); setResult('Form reset. Both controls removed.'); }}>Reset form</button>
        <button className="btn ghost" type="button" onClick={() => setResult('Simulated rejection. No payment sent.')}>Reject payment</button>
      </div>
      <p role="status">{result}</p>
    </div>
    <details><summary>Why the scores differ</summary>
      <p>The label rule checks fields that exist. The primary action rule permits zero buttons. The task requires both a reference field and an approval action.</p>
      <ul>{[...rules, ...tasks].map(c => <li key={c.id}>{c.ok ? 'Pass' : 'Fail'} · {c.name}</li>)}</ul>
      <p className="hint">Try Tab and Enter to test the interaction. Keyboard approval records activation by Enter or Space in this example. It covers one accessibility check.</p>
    </details>
  </div>;
}
