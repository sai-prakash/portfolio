import '@fontsource/eczar/latin-400.css';
import '@fontsource/eczar/latin-500.css';

/** A still of the review workbench on a made-up agreement. The fields are the ones in the case study. */
export default function BenchStill({ found }: { found: boolean }) {
  const fields = [['Supplier', 'Calder Retail Ltd', '1.1', 1], ['Payment due in', found ? '30 days' : '60 days', found ? '4.2' : '4.3', 4], ['Liability cap', '€2,000,000', '5.1', 5], ['Renewal notice', 'Not stated', '5.2', 5], ['Governing law', 'Waiting for page 6', '', 6]] as const;
  const clause = (n: string, id: string, words: React.ReactNode, on = false) => <p className="bench-p" data-on={on || undefined}><b>{n}</b><span>{words}</span><i>{id}</i></p>;
  return (
    <div className="bench" role="img" data-found={found || undefined} aria-label={found ? 'The answer is corrected to 30 days and linked to clause 4.2. The AI’s 60 days is kept.' : 'A document review tool. The AI answered 60 days for the payment term, from clause 4.3.'}>
      <div className="bench-app" aria-hidden="true">
        <div className="bench-bar"><strong>Supply agreement</strong><em>{found ? '3 of 5 checked' : '2 of 5 checked'}</em></div>
        <ol className="bench-pages">{[1, 4, 5, 6].map((n) => <li key={n} data-now={n === 4 || undefined} data-failed={n === 6 || undefined}><div>{Array.from({ length: 9 }, (_, i) => <u key={i} style={{ width: `${[62, 94, 88, 40, 92, 78, 96, 84, 52][(i + n * 2) % 9]}%` }} data-hot={(n === 4 && i === (found ? 3 : 6)) || undefined} />)}</div><span>{n === 6 ? 'Not read' : n}</span></li>)}</ol>
        <div className="bench-desk" />
        <div className="bench-side">
          <h3>Answers</h3>
          <ul>{fields.map(([name, value, c, page]) => {
            const now = name === 'Payment due in';
            return <li key={name} data-now={now || undefined} data-quiet={!c || value === 'Not stated' || undefined}><span>{name}</span><strong>{value}</strong><small>{c ? `Page ${page}, clause ${c}` : 'Page 6 failed'}</small></li>;
          })}</ul>
          <div className="bench-card">
            {found ? <><h3>What is kept</h3><dl><div><dt>AI answer</dt><dd><del>60 days</del><small>Clause 4.3</small></dd></div><div><dt>Second check</dt><dd>30 days<small>Clause 4.2</small></dd></div><div data-hot=""><dt>Reviewer</dt><dd>30 days<small>Clause 4.2</small></dd></div></dl><div className="bench-do"><span className="bench-btn solid">Next answer</span><span className="bench-btn">Undo</span></div></>
              : <><h3>Does the page say so?</h3><p>Select the words that answer the question, or decide here.</p><div className="bench-do"><span className="bench-btn solid">Approve 60 days</span><span className="bench-btn">Leave open</span></div></>}
          </div>
        </div>
      </div>
      <div className="bench-sheet" aria-hidden="true">
        <header><span>Supply agreement</span><span>Page 4</span></header>
        {clause('3.9', 'p4-01', 'Damaged goods are listed on the delivery note and returned at the supplier’s cost.')}
        <h4>4&ensp;Payment and records</h4>
        {clause('4.1', 'p4-03', 'The supplier sends one invoice for each delivery.')}
        {clause('4.2', 'p4-04', <>Payment falls due within <mark data-on={found || undefined}>30 days</mark> of receipt of a valid invoice.</>, found)}
        {clause('4.3', 'p4-05', <>The supplier keeps a delivery record for <mark data-on={!found || undefined}>60 days</mark>.</>, !found)}
        {clause('4.4', 'p4-06', 'The buyer may ask to see a delivery record at any time.')}
        {clause('4.5', 'p4-07', 'Either party may correct an invoice within the same calendar month.')}
        {clause('4.6', 'p4-08', 'Amounts are in euros and don’t include tax.')}
      </div>
      <svg className="bench-thread" aria-hidden="true"><path /></svg>
    </div>
  );
}
