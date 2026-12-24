'use client';
import { useEffect, useId, useRef, useState, type CSSProperties } from 'react';
import { flushSync } from 'react-dom';
import { SAMPLE, TOKENS, applyFixes, lint, read, unread, type Element, type Finding } from '@/lib/lint';
import { useWork } from '../work/ShowWork';

/* The idea behind the linter, on an invented screen with invented rules. The screen is drawn from
   the code below it, and the check reads that same code, so a visitor can break it in their own way. */
const TITLE: Record<string, string> = { colour: 'Colour isn’t a system token', spacing: 'Spacing is off the scale', component: 'Not a library component', label: 'Field has no label' };

function look(el: Element): CSSProperties {
  const style = el.attrs.style ?? '';
  const token = style.match(/background:\s*var\((--[\w]+)\)/)?.[1] as keyof typeof TOKENS | undefined;
  const background = token ? TOKENS[token] : style.match(/background:\s*(#(?:[0-9a-f]{6}|[0-9a-f]{3}))\b/i)?.[1];
  const padding = style.match(/padding:\s*(\d{1,2}px(?: \d{1,2}px)?)(?![\w\s]*\d)/)?.[1];
  return { background, padding };
}

function Part({ el }: { el: Element }) {
  const label = el.attrs.label || el.text;
  if (/^(Heading|h\d)$/.test(el.tag)) return <p className="sc-title">{label}</p>;
  if (/^(TextField|input)$/.test(el.tag)) return <span className="sc-amount" style={look(el)}>{el.attrs.label && <small>{label}</small>}{label === 'Amount' ? '€1,250.00' : <em>{el.attrs.placeholder ?? ' '}</em>}</span>;
  if (/^button$/i.test(el.tag)) return <span className="sc-send" style={{ background: TOKENS['--action'], ...look(el) }}>{label}</span>;
  if (el.tag === 'Switch' || /toggle|switch/i.test(el.attrs.class ?? '')) return <span className="sc-toggle">{label} <i /></span>;
  return <span>{label || `<${el.tag}>`}</span>;
}

export default function ScreenCheck() {
  const [ran, setRan] = useState(false);
  const [code, setCode] = useState(SAMPLE);
  const [pick, setPick] = useState(0);
  const lead = useRef<HTMLParagraphElement>(null);
  const field = useId();
  const parts = read(code);
  const found = ran ? lint(code) : [];
  const at = Math.min(pick, found.length - 1);
  const x: Finding | undefined = found[at];
  const missed = unread(code);
  const canSend = parts.some((p) => /^button$/i.test(p.tag));
  const holds = (el: Element, f: Finding) => f.at >= el.at && f.at < el.end;

  useWork(
    !ran ? [] : x ? [`add('${x.rule}'`] : ['return found.sort'],
    !ran ? { findings: 'Run the check first' } : { read: parts.length, skipped: missed.length > 0, findings: found.length, ...(x && { chosen: { rule: x.rule, line: x.line, found: x.found, use: x.fix.put } }) },
  );

  // Pressing one of these removes the button that was pressed, so focus moves to the new result.
  const act = (f: () => void) => { flushSync(f); lead.current?.focus({ preventScroll: true }); };
  const fix = (list: Finding[]) => act(() => setCode(applyFixes(code, list)));
  const removeSend = () => act(() => setCode(code.split('\n').filter((l) => !/<button/i.test(l)).join('\n')));

  return (
    <div className="sc">
      <div className="sc-stage">
        <div className="sc-screen">
          {parts.map((el, i) => (
            <div key={i} className={x && holds(el, x) ? 'sc-el hit' : 'sc-el'}>
              <Part el={el} />
              <span className="sc-pins">{found.map((f, n) => holds(el, f) && <button type="button" key={n} className="sc-pin" aria-label={`Issue ${n + 1}: ${TITLE[f.rule]}`} aria-pressed={at === n} onClick={() => setPick(n)}>{n + 1}</button>)}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="sc-panel">
        {!ran ? <>
          <p className="sc-lead">Looks fine in a screenshot. Is it?</p>
          <p>The check reads the code behind this screen and asks four things:</p>
          <ul className="sc-asks"><li>Do the colours come from the system?</li><li>Is the spacing on the scale?</li><li>Are these library components?</li><li>Does every field have a label?</li></ul>
          <button type="button" className="cbtn solid" onClick={() => act(() => setRan(true))}>Run the check</button>
        </> : <>
          <p className="sc-lead" role="status" ref={lead} tabIndex={-1}>{x ? `${found.length} ${found.length === 1 ? 'issue' : 'issues'} found` : missed || !parts.length ? 'I couldn’t check this' : canSend ? 'Nothing left to find' : 'Still nothing to find'}</p>
          {x && <>
            <ol className="sc-list">
              {found.map((f, n) => <li key={n}><button type="button" aria-pressed={at === n} onClick={() => setPick(n)}><b>{n + 1}</b>{TITLE[f.rule]}</button></li>)}
            </ol>
            <div className="sc-detail">
              <p>{x.why}</p>
              <p className="sc-code"><span>Line {x.line}</span><code>{x.found}</code></p>
              <p className="sc-code ok"><span>Use instead</span><code>{x.fix.put}</code></p>
            </div>
            <div className="br-row">
              <button type="button" className="cbtn solid" onClick={() => fix(found)}>Fix {found.length === 1 ? 'it' : `all ${found.length}`}</button>
              {found.length > 1 && <button type="button" className="cbtn" onClick={() => fix([x])}>Fix only this one</button>}
            </div>
          </>}
          {(missed || !parts.length) && <>
            <p>{missed ? 'Some of the code isn’t a complete element, so the check skipped it. That isn’t the same as passing.' : 'There’s no code left to read.'}</p>
            {!x && <button type="button" className="cbtn" onClick={() => act(() => { setCode(SAMPLE); setPick(0); })}>Start again</button>}
          </>}
          {!x && !missed && canSend && <>
            <p>This screen now follows every rule. Try deleting its most important part.</p>
            <button type="button" className="cbtn solid" onClick={removeSend}>Delete the Send button</button>
          </>}
          {!x && !missed && parts.length > 0 && !canSend && <>
            <p>Nobody can send money from this screen, and the check didn’t notice. It asks whether each part is right. It never asks whether a part is missing.</p>
            <button type="button" className="cbtn" onClick={() => act(() => { setCode(SAMPLE); setPick(0); })}>Start again</button>
          </>}
        </>}
      </div>
      <div className="sc-edit">
        <label htmlFor={field}>The code behind this screen. Change anything.</label>
        <textarea id={field} value={code} onChange={(e) => setCode(e.target.value)} rows={7} maxLength={2000} spellCheck={false} autoCapitalize="off" autoCorrect="off" autoComplete="off" />
      </div>
    </div>
  );
}
