'use client';

import Link from 'next/link';
import { useState } from 'react';
import { PRESETS, paymentExample, runChecks, taskChecks, type Check } from '@/lib/playground';

function Strip({ label, checks }: { label: string, checks: Check[] }) {
  return <div className="strip">
    <span>{label}</span>
    <div aria-hidden="true">{checks.map(rule =>
      <i key={rule.id} className={rule.ok ? 'met' : 'absent'} />)}</div>
    <b>{checks.filter(rule => rule.ok).length}/{checks.length}</b>
  </div>;
}

export default function ApprovalProbe() {
  const [present, setPresent] = useState(false);
  const form = paymentExample(true, present);
  return <section className="probe" aria-labelledby="probe-title">
    <p className="eyeline">Interactive test · Sample data</p>
    <h2 id="probe-title">Can you approve this payment?</h2>
    <div className="probe-ui" aria-label="Static preview of a payment form" role="group">
      <strong>€2,400.00</strong><span>Reference · INV-204</span>
      <div><span>Reject</span><span className={present ? 'restored' : 'missing'}>{present ? 'Approve payment' : 'Missing action'}</span></div>
    </div>
    <div aria-live="polite" aria-atomic="true">
      <Strip label="System rules" checks={runChecks(form)} />
      <Strip label="Task requirements" checks={taskChecks(form, PRESETS[0].prompt)} />
      <p>{present ? 'Both controls are present. Behaviour still needs testing.' : 'Every system rule passes, even without an Approve button.'}</p>
    </div>
    <div className="row">
      <button type="button" onClick={() => setPresent(v => !v)}>{present ? 'Remove' : 'Restore'} Approve</button>
      <Link href={present ? "/playground?payment=ready" : "/playground?payment=reference"}>Test the form</Link>
    </div>
  </section>;
}
