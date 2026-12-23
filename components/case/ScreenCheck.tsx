'use client';
import { useEffect, useRef, useState } from 'react';

/* The idea behind the linter, on an invented screen with invented rules. */
const ISSUES = [
  { at: 'send', title: 'Colour is not a system token', why: 'A hard-coded blue will not follow a theme change.', code: '<button style="background:#1f6feb">Send</button>', use: 'background: var(--action-primary)' },
  { at: 'amount', title: 'Spacing is off the scale', why: 'The system’s steps are 8, 12, 16 and 24.', code: '.amount { padding: 13px 18px; }', use: 'padding: var(--space-12) var(--space-16)' },
  { at: 'payee', title: 'Not a library component', why: 'This switch is a styled div. The Tab key skips it.', code: '<div class="my-toggle"></div>', use: '<Switch label="Save this payee" />' },
  { at: 'note', title: 'Field has no label', why: 'Placeholder text disappears as soon as someone types.', code: '<input placeholder="Note" />', use: '<TextField label="Note" />' },
];

export default function ScreenCheck() {
  const [ran, setRan] = useState(false);
  const [pick, setPick] = useState(0);
  const found = useRef<HTMLParagraphElement>(null);
  useEffect(() => { if (ran) found.current?.focus({ preventScroll: true }); }, [ran]);
  const pin = (at: string) => {
    const i = ISSUES.findIndex((x) => x.at === at);
    return ran ? <button type="button" className="sc-pin" aria-label={`Issue ${i + 1}: ${ISSUES[i].title}`} aria-pressed={pick === i} onClick={() => setPick(i)}>{i + 1}</button> : null;
  };
  const hit = (at: string) => (ran && ISSUES[pick].at === at ? 'sc-el hit' : 'sc-el');
  const x = ISSUES[pick];
  return (
    <div className="sc">
      <div className="sc-stage">
        <div className="sc-screen">
          <p className="sc-title">Send money</p>
          <div className={hit('amount')}><span className="sc-amount"><small>Amount</small>€1,250.00</span>{pin('amount')}</div>
          <div className={hit('note')}><span className="sc-note">Note</span>{pin('note')}</div>
          <div className={hit('payee')}><span className="sc-toggle">Save this payee <i /></span>{pin('payee')}</div>
          <div className={hit('send')}><span className="sc-send">Send</span>{pin('send')}</div>
        </div>
      </div>
      <div className="sc-panel">
        {!ran ? <>
          <p className="sc-lead">Looks fine in a screenshot. Is it?</p>
          <p>The check reads the code behind this screen and asks four things:</p>
          <ul className="sc-asks"><li>Do the colours come from the system?</li><li>Is the spacing on the scale?</li><li>Are these library components?</li><li>Does every field have a label?</li></ul>
          <button type="button" className="cbtn solid" onClick={() => setRan(true)}>Run the check</button>
        </> : <>
          <p className="sc-lead" role="status" ref={found} tabIndex={-1}>4 issues found</p>
          <ol className="sc-list">
            {ISSUES.map((s, i) => <li key={s.at}><button type="button" aria-pressed={pick === i} onClick={() => setPick(i)}><b>{i + 1}</b>{s.title}</button></li>)}
          </ol>
          <div className="sc-detail" aria-live="polite">
            <p>{x.why}</p>
            <p className="sc-code"><span>Found</span><code>{x.code}</code></p>
            <p className="sc-code ok"><span>The system offers</span><code>{x.use}</code></p>
          </div>
        </>}
      </div>
    </div>
  );
}
