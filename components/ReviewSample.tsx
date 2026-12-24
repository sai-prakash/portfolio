'use client';

import { useState } from 'react';
import { advance, decisionRecord, passages, type ReviewStage } from '@/lib/review-example';

const steps = {
  proposed: ['Check the source', 'Does the cited clause actually say when payment is due?'],
  checking: ['Use clause 4.2', 'Clause 4.3 is about keeping records. Clause 4.2 sets the payment term.'],
  corrected: ['Reset example', 'Corrected to 30 days. The original suggestion stays in the review record.'],
};

export default function ReviewSample({ source }: { source: string }) {
  const [stage, setStage] = useState<ReviewStage>('proposed');
  const record = decisionRecord(stage);
  const value = record.decision ?? record.proposal;
  const citation = passages.find(p => p.id === value.paragraphId);
  const [action, message] = steps[stage];
  return (
    <section className="sample" data-step={stage} aria-label="Review a payment term in a fictional agreement">
      <div className="sample-top">
        <span>Payment due</span><span>{record.decision ? 'Corrected' : 'AI suggestion'}</span>
      </div>
      <div className="sample-value">
        <strong key={stage}>{value.days} days</strong>
        {record.decision && <del>60 days</del>}
        <span>§ {citation?.clause}</span>
      </div>
      <div className="sample-page">
        <div>Supply agreement <span>Page 4</span></div>
        {passages.map(p => (
          <p key={p.id}><b>{p.clause}</b><span>{p.before}<mark>{p.days} days</mark>{p.after}</span></p>
        ))}
      </div>
      <p role="status" aria-atomic="true">{message}</p>
      <button type="button" className="btn" onClick={() => setStage(advance)}>{action}</button>
      <details>
        <summary>Show the work</summary>
        <p>The paragraph ID locates a passage. A person checks its meaning. Compare the original proposal with the decision in this sample record.</p>
        <pre><code>{JSON.stringify(record, null, 2)}</code></pre>
        <a href={source}>View the example logic on GitHub</a>
      </details>
      <noscript>Clause 4.2 sets payment at 30 days. The 60 days in clause 4.3 refer to record retention.</noscript>
    </section>
  );
}
