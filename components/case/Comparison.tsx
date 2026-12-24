import { paymentExample, PRESETS, runChecks, taskChecks } from '@/lib/playground';

function Retry({ single }: { single: boolean }) {
  return (
    <svg viewBox="0 0 274 145" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinejoin="round" strokeLinecap="round">
      <path stroke="#ffe588" strokeWidth="11" d={single ? 'M227 91h35' : 'M11 92L264 90'} />
      {Array.from({ length: 6 }, (_, i) => (
        <g key={i} transform={`translate(${12+i*43},26)`}>
          <path d="M0 0 L25 0 L35 10 L35 53 Q18 52 0 53 Z M25 1 V10 H34"/>
          <path opacity=".45" d="M6 16h22 M6 21h19 M6 26h22 M6 31h13"/>
          <path d={i === 5 ? 'M12 37l10 10m0-10L12 47' : 'M11 41l4 4 8-9'} strokeWidth="2"/>
        </g>
      ))}
      <path d={single ? 'M227 86v7h35v-7 M244 94v18c0 20-40 20-40 0v-8m-6 6 6-7 6 7' : 'M12 86v7h250v-7 M137 94v18c0 20 40 20 40 0v-8m-6 6 6-7 6 7'} />
    </svg>
  );
}

function Payment({ complete }: { complete: boolean }) {
  const sample = paymentExample(complete, complete);
  const system = runChecks(sample);
  const task = taskChecks(sample, PRESETS[0].prompt);
  return (
    <div>
      <strong>{complete ? 'Complete form' : 'Reference and approval removed'}</strong>
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 274 145" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinejoin="round" strokeLinecap="round">
        <path d="M25 6 Q134 4 249 7L248 139 Q130 137 24 139Z"/>
        <circle cx="37" cy="17" r="2"/>
        <circle cx="46" cy="17" r="2"/>
        <circle cx="55" cy="17" r="2"/>
        <path opacity=".55" d="M26 27H248"/>
        <g fill="currentColor" stroke="none" fontFamily="inherit">
        <text x="40" y="50" fontSize="17" fontWeight="600">Payment</text>
        <text x="231" y="50" textAnchor="end" fontSize="16">€2,400</text>
        </g>
        {complete ? <g><path d="M40 61H232V86H40Z"/>
          <path d="M117 97H232V121H117Z" fill="currentColor"/>
          <text x="49" y="79" fill="currentColor" stroke="none" fontSize="15">Reference</text>
          <text x="174" y="114" textAnchor="middle" fill="var(--paper)" stroke="none" fontSize="15">Approve</text></g> : <g><path stroke="#ffe588" strokeWidth="12" d="M40 75L229 73M119 111l110-3"/>
          <path strokeDasharray="5 5" d="M40 61H232V86H40ZM117 97H232V121H117Z"/></g>}
      </svg>
      <div>System checks passed: {system.filter(c => c.ok).length} of {system.length}</div>
      <div>Task requirements met: {task.filter(c => c.ok).length} of {task.length}</div>
    </div>
  );
}

export default function Comparison({ retry }: { retry: boolean }) {
  return (
    <figure className="case-comparison">
      {retry ? <>
        <div><strong>One job per document</strong><Retry single={false} />Retrying page six means running all six pages again.</div>
        <div><strong>One job per page</strong><Retry single />Only page six needs another attempt.</div>
      </> : <><Payment complete /><Payment complete={false} /></>}
      <figcaption>{retry
        ? 'Illustrative six-page scan. The team tracked each page separately so results could arrive out of order.'
        : 'Reconstructed payment form. The scores come from the same checks you can run in the playground.'}</figcaption>
    </figure>
  );
}
