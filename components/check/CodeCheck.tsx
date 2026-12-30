'use client';
import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { EXAMPLE, LONGEST, RULES, check, fixAll, fromLink, toLink, written } from '@/lib/check';
import { track } from '@/lib/visits';
import CopyButton from '../CopyButton';
import './check.css';

const MOST = 40;
type Shared = NonNullable<ReturnType<typeof fromLink>>;

/** Paste code, see the score, fix what a rule can fix, and send the result to someone. */
export default function CodeCheck() {
  const [code, setCode] = useState(EXAMPLE), [pick, setPick] = useState(0), [say, setSay] = useState(''), [shared, setShared] = useState<Shared | null>(null);
  const box = useRef<HTMLTextAreaElement>(null), score = useRef<HTMLParagraphElement>(null), counted = useRef(false);
  const slow = useDeferredValue(code), report = useMemo(() => check(slow), [slow]);
  const { total, problems, byRule } = report, pass = total - problems.length;
  const list = problems.slice(0, MOST), at = Math.min(pick, list.length - 1), x = list[at], easy = problems.filter((p) => p.edits);
  const example = code === EXAMPLE, same = slow === code;

  useEffect(() => {
    const read = () => setShared(location.hash.startsWith('#r=') ? fromLink(location.hash.slice(3)) : null);
    read(); addEventListener('hashchange', read);
    return () => removeEventListener('hashchange', read);
  }, []);

  function change(next: string) {
    setCode(next); setPick(0); setSay('');
    if (!counted.current && next.trim() && next !== EXAMPLE) { counted.current = true; track('code_checked'); }
  }
  function clear() { flushSync(() => change('')); box.current?.focus(); }
  /** Selects the problem in the code. */
  function show() {
    const el = box.current, p = x;
    if (!el || !p || !same) return;
    el.focus({ preventScroll: true }); el.setSelectionRange(p.at, p.end);
    el.scrollTop = Math.max(0, (p.line - 3) * parseFloat(getComputedStyle(el).lineHeight));
    el.scrollIntoView({ block: 'nearest' });
  }
  function fix() {
    track('code_fixed', { fixes: easy.length });
    flushSync(() => { setCode(fixAll(slow, problems)); setPick(0); setSay(`Fixed ${easy.length}. The code above is updated. Read it before you use it.`); });
    score.current?.focus({ preventScroll: true });
  }
  async function share() {
    const url = `${location.origin}/check#r=${toLink(report)}`, text = `My code passed ${pass} of ${total} design checks. Check yours:`;
    track('code_shared', { pass, total });
    try {
      if (navigator.share && matchMedia('(pointer: coarse)').matches) { await navigator.share({ text, url }); return; }
      await navigator.clipboard.writeText(`${text} ${url}`); setSay('Link copied. It holds the score and the counts, not your code.');
    } catch (e) { if ((e as Error).name !== 'AbortError') setSay(`Copy this link: ${url}`); }
  }

  return (
    <>
      {shared && <aside className="ck-shared" aria-label="A result someone shared">
        <p className="ck-score"><strong>{shared.pass} of {shared.total}</strong> checks passed</p>
        <p>Someone shared this result with you. {shared.failed.length ? `Found: ${shared.failed.map((f) => `${RULES[f.rule].title.toLowerCase()} (${f.count})`).join(', ')}. ` : ''}Their code isn’t in the link.</p>
        <button type="button" className="cbtn solid" onClick={() => { history.replaceState(null, '', location.pathname); flushSync(() => setShared(null)); clear(); }}>Check mine</button>
      </aside>}
      <div className="ck">
        <div className="ck-code">
          <div className="ck-top"><label htmlFor="ck-box">{example ? 'Example code' : 'Your code'}</label>
            {code ? <button type="button" className="cbtn quiet" onClick={clear}>{example ? 'Paste my own' : 'Clear'}</button> : <button type="button" className="cbtn quiet" onClick={() => change(EXAMPLE)}>Use the example</button>}</div>
          <textarea id="ck-box" ref={box} className="ph-no-capture" value={code} onChange={(e) => change(e.target.value)} rows={16} wrap="off" placeholder="Paste HTML, React or CSS here" spellCheck={false} autoCapitalize="off" autoCorrect="off" autoComplete="off" />
          {code.length > LONGEST && <p className="ck-note">This is long. I read the first {LONGEST.toLocaleString('en-GB')} characters.</p>}
        </div>
        <div className="ck-result">
          <p className="ck-score" role="status" ref={score} tabIndex={-1}>{total ? <><strong>{pass} of {total}</strong> checks pass</> : code.trim() ? 'I found nothing to check' : 'Your score shows here'}</p>
          {!total && code.trim() && <p>That isn’t the same as passing. I read HTML, React and CSS, and I look at colours, spacing, fields, buttons, images and headings.</p>}
          {total > 0 && !problems.length && <p>No problems found in what I can read. Now try the screen with a keyboard, and ask someone to use it.</p>}
          {list.length > 0 && <ol className="ck-list">
            {list.map((p, n) => <li key={n}>
              <button type="button" aria-expanded={at === n} onClick={() => setPick(n)}><b>{RULES[p.rule].title}</b><span>Line {p.line}</span></button>
              {at === n && x && <div className="ck-why">
                <p>{x.why}</p>
                <code className="ck-found">{x.found.replace(/\s+/g, ' ').slice(0, 180)}</code>
                <p><span>{x.edits ? 'Use ' : 'Instead: '}</span>{x.edits || /[<="]/.test(x.use) ? <code>{x.use}</code> : `${x.use[0].toLowerCase()}${x.use.slice(1).replace(/\.$/, '')}.`}</p>
                <button type="button" className="ck-show" onClick={show}>Show it in the code</button>
              </div>}
            </li>)}
          </ol>}
          {problems.length > MOST && <p>These are the first {MOST} of {problems.length} problems. The report has all of them.</p>}
          {total > 0 && <div className="row ck-do">
            {easy.length > 0 && <button type="button" className="cbtn solid" onClick={fix} disabled={!same}>Fix {easy.length} for me</button>}
            <button type="button" className="cbtn" onClick={() => void share()}>Share the score</button>
            <CopyButton label="Copy the report" text={written(report)} />
          </div>}
          {say && <p className="ck-note" role="status">{say}</p>}
          {total > 0 && <details className="ck-count"><summary>How the score is counted</summary>
            <p>Every value, field, button, link, image and heading I looked at counts once for each rule that applies.</p>
            <ul>{byRule.map((r) => <li key={r.rule}><span>{RULES[r.rule].looks}</span><b>{r.asked - r.failed} of {r.asked}</b></li>)}</ul>
          </details>}
        </div>
      </div>
    </>
  );
}
