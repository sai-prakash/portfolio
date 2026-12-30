'use client';
import {useState} from 'react';
import {useWork} from './work/ShowWork';
import {advance,decisionRecord,passages,type ReviewStage} from '@/lib/review-example';
import Etched from './home/Etched';

const steps = {
  proposed: ['open','Check the source','AI suggestion'],
  checking: ['correct','Use clause 4.2','Clause 4.3 is about records.'],
  corrected: ['reset','Reset example','Corrected to 30 days.'],
};

export default function ReviewSample(){
  const [stage,setStage]=useState<ReviewStage>('proposed');
  const record=decisionRecord(stage);
  const value=record.decision??record.proposal;
  const [action,label,message]=steps[stage];
  const open=stage!=='proposed';
  useWork(stage==='corrected'?["action: 'correct'",'proposal,']:open?['proposal,',': null']:['proposal,'],record);
  return <section className="proof sample" data-step={stage} aria-label="Review a payment term in a fictional agreement" onClick={e=>{if(!open && !(e.target as Element).closest('button'))setStage('checking');}}>
    <div className="imprint"><span>Supply agreement</span><span>Sample · 04</span></div>
    <div className="proof-amount">
      <span>Payment due in</span>
      <strong key={value.days}>{value.days} <i>days</i></strong>
      {record.decision && <del>60 days</del>}
    </div>
    <div className="proof-stage">
      <div className="proof-clauses" aria-hidden={!open}>
        {passages.map(p=><div key={p.id} data-active={p.id===value.paragraphId}>
          <b>§ {p.clause}</b><span className="words">{p.before}<mark>{p.days} days</mark>{p.after}</span>
        </div>)}
      </div>
      <div className="proof-cover" aria-hidden="true"><Etched stage={stage} /></div>
    </div>
    <div className="proof-stub">
      <span role="status" aria-atomic="true">{record.decision ? <><span className="proof-said">{message} </span><a className="proof-pdf" href="/work/golden-datasets#reviewed">See it in the PDF</a></> : message}</span>
      <button type="button" className={'proof-'+action} onClick={()=>setStage(advance)}>{label}</button>
    </div>
    <noscript>Clause 4.2 sets payment at 30 days. Clause 4.3 sets record retention at 60 days.</noscript>
  </section>;
}
