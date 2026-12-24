import type { CSSProperties, ReactNode } from 'react';
import { paymentExample, PRESETS, runChecks, taskChecks } from '@/lib/playground';
import { passages, proposal } from '@/lib/review-example';
import './screens.css';

/* Screens redrawn from memory for this site. The layout and behaviour follow the real product as
   closely as I can share. Every name, shop, date and agreement is made up. */

function Liquidity() {
  return (
    <div className="scr scr-liq">
      <div className="scr-bar">
        <strong>Agreement review</strong>
        <ol className="scr-steps"><li data-s="done">Upload</li><li data-s="done">Read</li><li data-s="now">Review</li><li>Close</li></ol>
      </div>
      <div className="scr-cols">
        <div className="scr-docs">
          <p>Documents</p>
          <ul>
            <li data-on="true"><b>Agreement</b><span>4 of 6 checked</span></li>
            <li><b>Amendment 1</b><span>2 of 2 checked</span></li>
            <li><b>Amendment 2</b><span>1 of 1 checked</span></li>
            <li><b>Guarantee</b><span>0 of 3 checked</span></li>
          </ul>
        </div>
        <div className="scr-qs">
          <div className="scr-q"><p>Agreement date <em>Checked</em></p><b>4 March 2019</b></div>
          <div className="scr-q" data-open="true">
            <p>Notice period <em>To check</em></p><b>10 business days</b>
            <div className="scr-btns"><i data-main="true">Verify</i><i>Correct</i></div>
            <div className="scr-why">
              <p><strong>Why this answer?</strong> Amendment 1 replaced section 5. Nothing later changes it.</p>
              <ol>
                <li><span>2023</span>Amendment 2: no change</li>
                <li data-key="true"><span>2021</span>Amendment 1: 10 days</li>
                <li><span>2019</span>Agreement: <s>15 days</s></li>
              </ol>
            </div>
          </div>
          <div className="scr-q"><p>Governing law <em>To check</em></p><b>England and Wales</b></div>
        </div>
        <div className="scr-page">
          <p className="scr-title">Amendment 1</p>
          <span className="ln" /><span className="ln" style={{ width: '82%' }} />
          <p>5. The notice period in section 5 is replaced with <mark>10 business days</mark>.</p>
          <span className="ln" /><span className="ln" style={{ width: '91%' }} /><span className="ln" style={{ width: '64%' }} />
          <span className="ln gap" /><span className="ln" style={{ width: '88%' }} /><span className="ln" style={{ width: '45%' }} />
        </div>
      </div>
    </div>
  );
}

type Block = { day: number; from: number; len: number; t: string; s?: 'done' | 'next' | 'travel' };
// Half-hour rows from 09:00.
const WEEK: Block[] = [
  { day: 0, from: 0, len: 2, t: 'Harbour Grocers', s: 'done' }, { day: 0, from: 2, len: 1, t: 'Travel', s: 'travel' }, { day: 0, from: 3, len: 2, t: 'Quay Street Market', s: 'done' }, { day: 0, from: 6, len: 2, t: 'Fenwick Foods', s: 'done' },
  { day: 1, from: 0, len: 2, t: 'Corner Market', s: 'done' }, { day: 1, from: 2, len: 1, t: 'Travel', s: 'travel' }, { day: 1, from: 3, len: 2, t: 'Mill Lane Stores', s: 'next' }, { day: 1, from: 6, len: 2, t: 'Station Deli' },
  { day: 2, from: 1, len: 2, t: 'Abbey Wholesale' }, { day: 2, from: 3, len: 1, t: 'Travel', s: 'travel' }, { day: 2, from: 4, len: 2, t: 'Harbour Grocers' },
];
const DAYS = ['Mon', 'Tue', 'Wed'];

function Week() {
  return (
    <div className="scr-devices">
      <div className="scr scr-tablet">
        <div className="scr-bar"><strong>Schedule</strong><span>This week</span></div>
        <div className="scr-week">
          <div className="scr-side">
            <p>Visits</p><b>4 of 9</b><span className="meter"><i style={{ width: '44%' }} /></span>
            <p>Tasks</p><b>11 of 24</b><span className="meter"><i style={{ width: '46%' }} /></span>
          </div>
          <div className="scr-cal">
            {DAYS.map((d, i) => <p key={d} style={{ gridColumn: i + 2, gridRow: 1 }} data-today={i === 1}>{d}</p>)}
            {['09:00', '10:00', '11:00', '12:00'].map((h, i) => <span className="hr" key={h} style={{ gridRow: i * 2 + 2 }}>{h}</span>)}
            {WEEK.map((b) => (
              <div key={`${b.day}-${b.from}`} className="visit" data-s={b.s ?? 'later'} style={{ gridColumn: b.day + 2, gridRow: `${b.from + 2} / span ${b.len}` } as CSSProperties}>{b.t}{b.s === 'done' && <span>Done</span>}{b.s === 'next' && <span>Next</span>}</div>
            ))}
          </div>
        </div>
      </div>
      <div className="scr scr-phone">
        <div className="scr-bar"><strong>Mill Lane Stores</strong></div>
        <div className="scr-visit">
          <p>10:30 to 11:30</p>
          <ul><li data-s="done">Check the price label</li><li data-s="done">Count the shelf facings</li><li>Take a photo of the display</li><li>Agree the spring order</li></ul>
          <div className="scr-btns"><i data-main="true">Finish visit</i></div>
          <p className="scr-note">Saved on this phone</p>
        </div>
      </div>
    </div>
  );
}

function Pitch() {
  const items = [['Spring offer', 'Two for one until 30 April', true], ['What sold last month', 'Three products', true], ['Stock last night', 'Loaded at 02:00', true], ['Shelf plan', 'Window display', false]] as const;
  return (
    <div className="scr scr-pitch">
      <div className="scr-bar"><strong>Pitch for Mill Lane Stores</strong><span>3 slides</span></div>
      <ul>{items.map(([t, d, on]) => <li key={t}><div><b>{t}</b><span>{d}</span></div><i className="tog" data-on={on} /></li>)}</ul>
    </div>
  );
}

/* One job per document against one job per page. */
const pages = (bad: number, from: number) => Array.from({ length: 8 }, (_, i) => <i key={i} data-s={i === bad ? 'bad' : i < from ? 'done' : 'stuck'} />);
function Jobs() {
  return (
    <div className="jobs">
      <div>
        <p className="jobs-t">Before: one job for each document</p>
        {[0, 1, 2].map((d) => <div className="jobs-doc" data-one="true" key={d}>{pages(3, 3)}</div>)}
        <p>When one page gets stuck, the whole document stops. Starting again means reading every page again.</p>
      </div>
      <div>
        <p className="jobs-t">After: one job for each page</p>
        {[3, 6, -1].map((bad, d) => <div className="jobs-doc" key={d}>{pages(bad, 8)}</div>)}
        <p>When one page gets stuck, the others are still finished and saved. Only that page is tried again.</p>
      </div>
      <ul className="jobs-key"><li><i data-s="done" /> Read and saved</li><li><i data-s="bad" /> Stuck</li><li><i data-s="stuck" /> Not read</li></ul>
    </div>
  );
}

// Scored by the playground's own checks, so the picture can't drift from the code.
const FORMS = [true, false].map((complete) => {
  const sample = paymentExample(complete, complete);
  const system = runChecks(sample), task = taskChecks(sample, PRESETS[0].prompt);
  const count = (list: { ok: boolean }[]) => `${list.filter((c) => c.ok).length} of ${list.length}`;
  return { complete, system: count(system), task: count(task) };
});

function Scores() {
  return (
    <div className="scores">
      {FORMS.map((f) => (
        <div key={String(f.complete)}>
          <div className="scr scores-form">
            <b>Approve payment</b>
            <p>Amount</p><span>€2,400</span>
            {f.complete ? <div className="scores-field">Reference</div> : <div className="scores-gap">No reference field</div>}
            {f.complete ? <div className="scr-btns"><i data-main="true">Approve</i></div> : <div className="scores-gap">No approve button</div>}
          </div>
          <dl>
            <div><dt>Follows the design system</dt><dd>{f.system}</dd></div>
            <div data-key={!f.complete}><dt>Lets someone approve</dt><dd>{f.task}</dd></div>
          </dl>
        </div>
      ))}
    </div>
  );
}

function Row() {
  return (
    <div className="rows2">
      <div><p>What the kit had</p><div className="scr rows2-row"><span>09:00</span><div><b>Harbour Grocers</b><span>Check the shelf display</span></div></div></div>
      <div><p>What we asked for</p><div className="scr rows2-row"><span>09:00<mark>45 min</mark></span><div><b>Harbour Grocers</b><span>Check the shelf display</span></div><mark>›</mark></div></div>
    </div>
  );
}

const cited = passages.find((p) => p.id === proposal.paragraphId)!;
function Trace() {
  return (
    <ol className="trace">
      <li><p>1. The model answers</p><div className="scr"><span>Payment due</span><b>{proposal.days} days</b><span>Paragraph <mark>{proposal.paragraphId}</mark></span></div></li>
      <li><p>2. We look up that paragraph</p><div className="scr"><span>Saved when the file was read</span><b><mark>{cited.id}</mark></b><span>Page {cited.page}, clause {cited.clause}, and where it sits on the page</span></div></li>
      <li><p>3. The page shows it</p><div className="scr"><span>Clause {cited.clause}</span><b className="trace-text">{cited.before}<mark>{cited.days} days</mark>{cited.after}</b><span>A real quote, but not about payment</span></div></li>
    </ol>
  );
}

function Sheet() {
  const rows = [
    ['Suppliers', 'Calder Retail Ltd|Calder Group Ltd', 'p. 1, para 1', 'Both sign as supplier'],
    ['Liability cap', '{"amount": 2000000, "currency": "EUR"}', 'p. 5, para 1', 'Per contract year'],
    ['Payment term', '30 days', 'p. 4, para 2', 'From receipt of invoice'],
  ];
  return (
    <div className="scr sheet-x">
      <div><b>Field</b><b>Value</b><b>Where</b><b>Why</b></div>
      {rows.map((r) => <div key={r[0]}>{r.map((c, i) => <span key={c} data-code={i === 1 || undefined}>{c}</span>)}</div>)}
    </div>
  );
}

const PATH = [
  ['Read every page', 'The text, and where each paragraph sits'],
  ['Name the document', 'From its first three pages'],
  ['Ask every question', 'The whole document, in one request'],
  ['Check the answers', 'A second model looks for a reason to doubt them'],
  ['A person decides', 'Accept, correct or reject, beside the page'],
  ['Keep both answers', 'The checked one becomes test data'],
];
function Path() {
  return <ol className="path">{PATH.map(([t,d],i) => (
    <li key={t} data-key={i === 4 || undefined}>
      <div className="pf-mini">
        {i === 0 && <div className="pf-page"><span>§ 4.2　<mark>30 days</mark></span><span>§ 4.3　60 days</span></div>}
        {i === 1 && <div className="pf-tab">Agreement.pdf</div>}
        {i === 2 && <div>Payment due<br/><b>60 days</b>　§ 4.3</div>}
        {i === 3 && <div>§ 4.3　Records<br/>§ 4.2　<mark>Payment</mark></div>}
        {i === 4 && <div><s>60 days</s>　<mark>30 days</mark><br/>Reviewed · § 4.2</div>}
        {i === 5 && <div>Proposed　60 days<br/>Checked　<b>30 days</b></div>}
      </div>
      <b>{t}</b><span>{d}</span>
    </li>
  ))}</ol>;
}

const SCREENS: Record<string, { alt: string; draw: ReactNode }> = {
  liquidity: { alt: 'A review screen in three parts. On the left, a list of documents with how many answers are checked in each. In the middle, questions with proposed answers. The notice period is open and shows its history: 15 days in 2019, replaced by 10 days in 2021. On the right, the amendment with the 10 days highlighted.', draw: <Liquidity /> },
  week: { alt: 'On a tablet, a three-day schedule of shop visits with travel time between them and a count of finished visits and tasks. On a phone, the next visit with its four tasks, two of them done.', draw: <Week /> },
  pitch: { alt: 'A list of things a rep can include in a short pitch, each with a switch. The spring offer, last month’s sales and last night’s stock are on. The shelf plan is off.', draw: <Pitch /> },
  jobs: { alt: 'Two ways to split the work. With one job for each document, one stuck page stops the rest of that document. With one job for each page, every other page is finished and only the stuck page is tried again.', draw: <Jobs /> },
  row: { alt: 'Two versions of one row on a timeline. The first shows a start time, a shop and a task. The second adds how long the visit lasts and an arrow that shows the row can be opened.', draw: <Row /> },
  trace: { alt: `Three steps. The model answers ${proposal.days} days and names paragraph ${proposal.paragraphId}. That paragraph is looked up and found on page ${cited.page}, clause ${cited.clause}. The page then highlights ${cited.days} days in a clause about delivery records, so the quote is real but it isn’t about payment.`, draw: <Trace /> },
  sheet: { alt: 'A spreadsheet with three rows typed by hand. The suppliers are two names joined by a vertical bar. The liability cap is written as code with an amount and a currency. Each row also has a page and paragraph number and a reason.', draw: <Sheet /> },
  path: { alt: `The model confuses 60 days for records with 30 days for payment. A reviewer corrects it and both values are retained. Six steps in order. ${PATH.map(([t, d]) => `${t}: ${d}.`).join(' ')}`, draw: <Path /> },
  scores: { alt: `Two payment forms. The complete one passes ${FORMS[0].system} design system checks and ${FORMS[0].task} task checks. The other has no reference field and no approve button. It passes ${FORMS[1].system} design system checks and ${FORMS[1].task} task checks.`, draw: <Scores /> },
};
export const SCREEN_NAMES = Object.keys(SCREENS);

export default function Screen({ name, caption }: { name: string; caption?: string }) {
  const s = SCREENS[name];
  if (!s) return null;
  return (
    <figure className="screen" data-name={name}>
      <div role="img" aria-label={s.alt}><div aria-hidden="true">{s.draw}</div></div>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}
