'use client';

import { useState } from 'react';
import Grain from './Grain';
import TrackLink from './TrackLink';
import { site } from '@/lib/site';
import { correct } from '@/lib/corrected';
import { useWork } from './work/ShowWork';
import { advance, decisionRecord, passages, type ReviewStage } from '@/lib/review-example';

const steps = {
  proposed: ['Check the source', 'Does the cited clause actually say when payment is due?'],
  checking: ['Use clause 4.2', 'Clause 4.3 is about keeping records. Clause 4.2 sets the payment term.'],
  corrected: ['Reset example', 'Corrected to 30 days. The first answer stays on record, and your correction leaves a grain of gold.'],
};

export default function ReviewSample() {
  const [stage, setStage] = useState<ReviewStage>('proposed');
  const record = decisionRecord(stage);
  const value = record.decision ?? record.proposal;
  const citation = passages.find(p => p.id === value.paragraphId);
  const [action, message] = steps[stage];
  useWork(stage === 'corrected' ? ["action: 'correct'", 'proposal,'] : stage === 'checking' ? ['proposal,', ': null'] : ['proposal,'], record);
  return (
    <section className="sample" data-step={stage} aria-label="Review a payment term in a fictional agreement">
      <div className="sample-top">
        <span>Payment due</span><span>{record.decision ? 'Corrected' : 'AI suggestion'}</span>
      </div>
      <div className="sample-value">
        <strong key={stage}>{value.days} days</strong>
        {record.decision && <Grain />}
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
      <div className="actions">
        <button type="button" className={record.decision ? 'btn ghost' : 'btn'} onClick={() => { if (stage === 'checking') correct(); setStage(advance); }}>{action}</button>
        {record.decision && <a href="/work/golden-datasets#reviewed">Inspect your correction in the PDF</a>}
        {record.decision && (
          <TrackLink href={`mailto:${site.email}?subject=Talking%20about%20golden%20datasets`} event="cta_email" data={{ where: 'review-complete' }}>Email Sai about this work</TrackLink>
        )}
      </div>
      <noscript>Clause 4.2 sets payment at 30 days. The 60 days in clause 4.3 refer to record retention.</noscript>
    </section>
  );
}
