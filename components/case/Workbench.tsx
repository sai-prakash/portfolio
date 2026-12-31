'use client';
import EvidencePage from './EvidencePage';
import { send } from '@/lib/visits';
import { correct } from '@/lib/corrected';
import { useEffect, useRef, useState } from 'react';

/* A reviewer's workbench on a fictional agreement. One suggestion cites the wrong clause,
   one field has no answer in the text, and one page has not been read yet. */

type Passage = { id: string; text: string; value?: string };
type Page = { n: number; title: string; body: (string | Passage)[][] };

const PAGES: Page[] = [
  { n: 1, title: 'Parties', body: [['This supply agreement is made between ', { id: 'supplier', text: 'Calder Retail Ltd' }, ' (the supplier) and Northfold Foods (the buyer).'], ['It covers the goods listed in Schedule A and replaces all earlier terms.']] },
  { n: 4, title: 'Payment and records', body: [['4.1  The supplier sends one invoice per delivery.'], ['4.2  Payment falls due within ', { id: 'pay30', text: '30 days of receipt', value: '30 days' }, ' of a valid invoice.'], ['4.3  The supplier keeps a delivery record for ', { id: 'keep60', text: '60 days', value: '60 days' }, ' and shares it on request.']] },
  { n: 5, title: 'Liability and renewal', body: [['5.1  Neither party is liable for more than ', { id: 'cap', text: '€2,000,000' }, ' in any contract year.'], ['5.2  Either party may decline renewal by giving ', { id: 'notice', text: 'reasonable notice' }, ' before the term ends.']] },
  { n: 6, title: 'General', body: [['6.1  This agreement is governed by ', { id: 'law', text: 'the laws of England and Wales' }, '.'], ['6.2  Changes to this agreement must be made in writing.']] },
];

type Field = { id: string; name: string; page: number; clause?: string; cite?: string; value: string | null };
const FIELDS: Field[] = [
  { id: 'supplier', name: 'Supplier', page: 1, cite: 'supplier', value: 'Calder Retail Ltd' },
  { id: 'term', name: 'Payment term', page: 4, clause: '4.3', cite: 'keep60', value: '60 days' },
  { id: 'cap', name: 'Liability cap', page: 5, clause: '5.1', cite: 'cap', value: '€2,000,000' },
  { id: 'notice', name: 'Renewal notice', page: 5, clause: '5.2', cite: 'notice', value: null },
  { id: 'law', name: 'Governing law', page: 6, clause: '6.1', cite: 'law', value: 'England and Wales' },
];

type Decision = { kind: 'approved' | 'corrected' | 'unresolved'; value: string | null };

export default function Workbench() {
  const sourceRef = useRef<HTMLDivElement>(null);
  const [transcript, setTranscript] = useState(false);
  useEffect(() => {
    // The drawn page shrinks to about 10px text on a phone, so start with the same page as text.
    if (matchMedia('(max-width: 560px)').matches) setTranscript(true);
    if (location.hash === '#reviewed') {
      setDone({ term: { kind: 'corrected', value: '30 days' } });
      setSay('Your correction from Home. Payment is due in 30 days. The original 60 days referred to records.');
      document.getElementById('reviewed')?.scrollIntoView({ block: 'start' });
    }
  }, []);
  const [active, setActive] = useState('term');
  const [done, setDone] = useState<Record<string, Decision>>({});
  const [read6, setRead6] = useState(false);
  const [say, setSay] = useState('Is payment due in 60 days? Read the yellow passage. If it’s wrong, select the right number.');

  // The pressed button disappears after a decision, so move focus to the message that explains it.
  const sayRef = useRef<HTMLParagraphElement>(null);
  const land = () => sayRef.current?.focus();

  const field = FIELDS.find((f) => f.id === active)!;
  const waiting = field.id === 'law' && !read6;
  const decision = done[active];
  const page = PAGES.find((p) => p.n === field.page)!;
  const cite = decision?.kind === 'corrected' ? 'pay30' : field.cite;
  const count = Object.keys(done).length;
  const wrong = done.term?.kind === 'approved';
  const golden = FIELDS.filter((f) => done[f.id] && done[f.id].kind !== 'unresolved');
  const finished = count === FIELDS.length;

  function open(id: string, fromList = false) {
    if (fromList && matchMedia('(max-width: 800px)').matches) {
      sourceRef.current?.focus({ preventScroll: true });
      sourceRef.current?.scrollIntoView({ block: 'start' });
    }
    setActive(id);
    setSay(
      done[id] ? 'You’ve decided this one. Undo it to change your mind.'
        : id === 'law' && !read6 ? 'Page 6 has not been read yet. That is different from a clause that does not exist.'
        : id === 'notice' && !done.notice ? 'The AI found the clause but no number, because the text doesn’t give one.'
        : id === 'term' && !done.term ? 'Is payment due in 60 days? Read the yellow passage.' : 'Does the yellow passage support this answer?',
    );
  }
  function decide(d: Decision, message: string) {
    setDone({ ...done, [active]: d });
    send('viewer_decision', { field: active, decision: d.kind, right: !(active === 'term' && d.kind === 'approved') });
    setSay(message);
    land();
  }
  function undo() {
    const { [active]: _, ...rest } = done;
    setDone(rest);
    setSay('Decision undone.');
    land();
  }
  function reset() { setDone({}); setRead6(false); setActive('term'); setSay('Reset. Start with the payment term.'); land(); }

  const asText = <button type="button" className="pf-view" aria-pressed={transcript} onClick={() => setTranscript((t) => !t)}>As text</button>;

  return (
    <div className="wb" id="reviewed" style={{ scrollMarginTop: '6rem' }}>
      <div className="wb-doc" ref={sourceRef} tabIndex={-1} style={{ scrollMarginTop: '5rem' }}>
        <div className="wb-pages" role="group" aria-label="Pages of the agreement">
          {PAGES.map((p) => {
            const pending = p.n === 6 && !read6;
            return <button key={p.n} type="button" aria-pressed={page.n === p.n} className={pending ? 'pending' : ''}
              onClick={() => open(p.n === 5 ? 'cap' : FIELDS.find((f) => f.page === p.n)!.id)}>
              Page {p.n}{pending ? <small>not read</small> : null}</button>;
          })}
        </div>
        {!transcript && (page.n === 4 || page.n === 5) ?
          <EvidencePage key={active + (decision?.kind ?? 'open')} page={page.n} cite={cite} canCorrect={active === 'term' && !decision}
            correct={value => decide({kind: 'corrected', value}, 'Corrected to 30 days. Clause 4.2 sets payment. The AI’s 60 days is kept beside it.')}>{asText}</EvidencePage>
          : <>{(page.n === 4 || page.n === 5) && <div className="pf-tools"><div className="pf-views">{asText}</div></div>}<div className="wb-sheet">
          <p className="wb-sheet-title">{page.title}</p>
          {waiting ? (
            <div className="wb-unread">
              <p>Text recognition failed on this page.</p>
              <button type="button" className="cbtn" onClick={() => { setRead6(true); setSay('Page 6 is in. Only that page ran again, and your other decisions are untouched.'); land(); }}>Retry page 6</button>
            </div>
          ) : page.body.map((para, i) => (
            <p key={i}>{para.map((part, j) => typeof part === 'string' ? part : part.id === cite && !(part.id === 'keep60' && active !== 'term')
              ? <mark key={j}>{part.text}</mark>
              : part.value && active === 'term' && !decision
                ? <button key={j} type="button" className="wb-pick" onClick={() => { correct(); decide({ kind: 'corrected', value: part.value! }, 'Corrected to 30 days, now linked to clause 4.2. The model’s 60 days stays on record beside it.'); }}>{part.text}</button>
                : <span key={j}>{part.text}</span>)}</p>
          ))}
        </div></>}
      </div>

      <div className="wb-side">
        <ul className="wb-fields" aria-label="Extracted fields">
          {FIELDS.map((f) => {
            const d = done[f.id];
            const pending = f.id === 'law' && !read6;
            const bad = f.id === 'term' && wrong;
            const state = d ? (bad ? 'Approved, but wrong' : d.kind === 'approved' ? 'Approved' : d.kind === 'corrected' ? 'Corrected' : 'Left open') : pending ? 'Waiting for page 6' : 'To review';
            return <li key={f.id}><button type="button" aria-pressed={active === f.id} data-state={bad ? 'bad' : d?.kind ?? (pending ? 'pending' : 'open')} onClick={() => open(f.id, true)}>
              <span className="wb-name">{f.name}<small>Page {f.page}</small></span>
              <span className="wb-value">{pending ? '…' : d?.kind === 'corrected' ? <><s>{f.value}</s> {d.value}</> : f.value ?? 'No value found'}</span>
              <span className="wb-state">{state}</span>
            </button></li>;
          })}
        </ul>
        <div className="wb-act">
          {!waiting && !decision && <>
            {field.value && <button type="button" className="cbtn solid" onClick={() => decide({ kind: 'approved', value: field.value }, active === 'term'
              ? 'You approved 60 days. Read the passage again: it is about delivery records. A wrong answer is now in the golden dataset.' : `${field.name} approved.`)}>Approve</button>}
            {active === 'notice' && <button type="button" className="cbtn solid" onClick={() => decide({ kind: 'approved', value: 'Not stated' }, '“Not stated” is a right answer too. Without it, an AI that always guesses would look better.')}>Confirm “not stated”</button>}
            <button type="button" className="cbtn" onClick={() => decide({ kind: 'unresolved', value: null }, `${field.name} stays open. It stays out of the golden dataset instead of becoming a guess.`)}>Reject, leave open</button>
          </>}
          {decision && <button type="button" className="cbtn" onClick={undo}>Undo</button>}
          {count > 0 && <button type="button" className="cbtn quiet" onClick={reset}>Reset all</button>}
        </div>
        <p className="wb-say" role="status" ref={sayRef} tabIndex={-1}>{finished ? (wrong ? 'All five decided, and one is wrong. Can you find it?' : `All five decided. ${golden.length} of them ${golden.length === 1 ? 'is' : 'are'} safe to test an AI with.`) : say}</p>
      </div>

      <section className="wb-gold" aria-labelledby="wb-gold">
        <header><h3 id="wb-gold">Golden dataset</h3><span>{golden.length} of {FIELDS.length} answers</span></header>
        {golden.length ? <>
          <table>
            <thead><tr><th scope="col">Question</th><th scope="col">Right answer</th><th scope="col">Found in</th></tr></thead>
            <tbody>{golden.map((f) => {
              const d = done[f.id], bad = f.id === 'term' && wrong, clause = d.kind === 'corrected' ? '4.2' : f.clause;
              return <tr key={f.id} data-bad={bad || undefined}><th scope="row">{f.name}</th><td><strong>{d.value}</strong>{d.kind === 'corrected' && <small>AI said {f.value}</small>}{bad && <small>Wrong clause</small>}</td><td>Page {f.page}{clause && `, ${clause}`}</td></tr>;
            })}</tbody>
          </table>
          <a href="#what-a-correction-is-worth">See how these answers test a prompt</a>
        </> : <p>Empty until a person decides. Approve or correct an answer and it lands here.</p>}
      </section>
    </div>
  );
}
