'use client';

import Link from 'next/link';
import { useState } from 'react';
import StatusBadge from './ds/StatusBadge';
import { APPS, uses } from '@/lib/badge-release';

const ambiguous = APPS.flatMap(uses).filter(use => use.value === 'danger');

export default function BadgePreview() {
  const [split, setSplit] = useState(false);
  return <section className="probe" aria-labelledby="probe-title">
    <p className="eyeline">Design system lab · Sample data</p>
    <h2 id="probe-title">One badge, two meanings</h2>
    <div aria-live="polite" aria-atomic="true">
      <div className="badge-examples">
        {ambiguous.map(example => {
          const failed = example.file.startsWith('payments/');
          return <div key={example.file}>
            <div><span>{failed ? 'Payments' : 'Onboarding'}</span><strong>{example.text}</strong></div>
            {split ? <StatusBadge status={failed ? 'failed' : 'blocked'}>{failed ? 'Failed' : 'Blocked'}</StatusBadge>
              : <span className="legacy-badge">Danger</span>}
          </div>;
        })}
      </div>
      <p>{split ? 'The card needs another attempt. The account needs a reviewer. Each state now names a different next step.' : 'An automated update could mark both as failed. But one of these tasks is just waiting for someone.'}</p>
    </div>
    <div className="row">
      <button type="button" onClick={() => setSplit(!split)}>{split ? 'Show original' : 'Split the states'}</button>
      <Link href="/work/design-systems-for-agents#release">Try the migration</Link>
    </div>
  </section>;
}
