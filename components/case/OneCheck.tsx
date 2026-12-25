'use client';
import { useId, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { SAMPLE, TOKENS, applyFixes, asked, askedCompose, instruction, lint, lintCompose, read, toCompose, unread, type Element, type Finding } from '@/lib/lint';
import { useWork } from '../work/ShowWork';
import CopyButton from '../CopyButton';

/* One screen, looked at from four places. The web code and the Android code are each checked on their own,
   and they still give the same score and the same list. The screen and its rules are made up. */
const PLACES = [['live', 'On the live site'], ['code', 'In the code'], ['app', 'Android app'], ['agent', 'AI agent']] as const;
type Place = (typeof PLACES)[number][0];
const TITLE: Record<string, string> = { colour: 'Colour isn’t from the system', spacing: 'Spacing is off the scale', component: 'Hand-made switch', label: 'Field has no label' };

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

/** Code with every problem marked, the way an editor shows it. */
function Marked({ code, found, at }: { code: string; found: Finding[]; at: number }) {
  const out: ReactNode[] = [];
  let from = 0;
  found.forEach((f, n) => {
    if (f.at < from) return;
    out.push(code.slice(from, f.at), <mark key={n} data-on={n === at || undefined}>{code.slice(f.at, f.end)}</mark>);
    from = f.end;
  });
  return <pre className="oc-code" tabIndex={0} aria-label="The code, with problems marked"><code>{out}{code.slice(from)}</code></pre>;
}

export default function OneCheck() {
  const [place, setPlace] = useState<Place>('live');
  const [code, setCode] = useState(SAMPLE);
  const [pick, setPick] = useState(0);
  const [editing, setEditing] = useState(false);
  const lead = useRef<HTMLParagraphElement>(null);
  const field = useId();
  const parts = read(code);
  const web = lint(code);
  const app = toCompose(code);
  const found = place === 'app' ? lintCompose(app) : web;
  const total = place === 'app' ? askedCompose(app) : asked(code);
  const at = Math.min(pick, found.length - 1);
  const x: Finding | undefined = found[at];
  const missed = unread(code);
  const stuck = missed || !parts.length;
  const canSend = parts.some((p) => /^button$/i.test(p.tag));
  const easy = web.filter((f) => f.rule !== 'component');
  const holds = (el: Element, f: Finding) => f.at >= el.at && f.at < el.end;

  useWork(x ? [`add('${x.rule}'`] : ['return found.sort'],
    { place, checks: total, pass: total - found.length, skipped: Boolean(missed), ...(x && { chosen: { rule: x.rule, line: x.line, found: x.found, use: x.fix.put } }) });

  // Pressing one of these can remove the button that was pressed, so focus moves to the new score.
  const act = (f: () => void) => { flushSync(f); lead.current?.focus({ preventScroll: true }); };
  const fix = (list: Finding[]) => act(() => { setCode(applyFixes(code, list)); setPick(0); });
  const again = () => act(() => { setCode(SAMPLE); setPick(0); setEditing(false); setPlace('live'); });
  const removeSend = () => act(() => { setCode(code.split('\n').filter((l) => !/<button/i.test(l)).join('\n')); setPlace('live'); });

  return (
    <div className="sc oc">
      <div className="oc-places" role="group" aria-label="Where you see the check">
        {PLACES.map(([id, name]) => <button key={id} type="button" aria-pressed={place === id} onClick={() => setPlace(id)}>{name}</button>)}
      </div>
      <div className="sc-stage oc-stage">
        {place === 'live' && <div className="sc-screen">
          {parts.map((el, i) => (
            <div key={i} className={x && holds(el, x) ? 'sc-el hit' : 'sc-el'}>
              <Part el={el} />
              <span className="sc-pins">{found.map((f, n) => holds(el, f) && <button type="button" key={n} className="sc-pin" aria-label={`Issue ${n + 1}: ${TITLE[f.rule]}`} aria-pressed={at === n} onClick={() => setPick(n)}>{n + 1}</button>)}</span>
            </div>
          ))}
          {!canSend && !stuck && <span className="oc-gone">No Send button</span>}
        </div>}
        {place === 'code' && <div className="oc-file">
          {editing
            ? <><label htmlFor={field}>Change anything</label><textarea id={field} value={code} onChange={(e) => setCode(e.target.value)} rows={8} maxLength={2000} spellCheck={false} autoCapitalize="off" autoCorrect="off" autoComplete="off" /></>
            : <Marked code={code} found={found} at={at} />}
          <button type="button" className="cbtn" onClick={() => setEditing(!editing)}>{editing ? 'Show the marks' : 'Edit this code'}</button>
        </div>}
        {place === 'app' && <div className="oc-file"><Marked code={app} found={found} at={at} /><p>The same screen in Android code, checked on its own.</p></div>}
        {place === 'agent' && <div className="oc-file">
          {x ? <><pre className="oc-code" tabIndex={0} aria-label="Instruction for an AI agent"><code>{instruction(x)}</code></pre><p>The check writes this for each problem. No AI runs on this page, so the change is prepared.</p></>
            : <p>{stuck ? 'There is nothing to hand over until the code can be read.' : 'Nothing to hand over. The next time an agent writes a screen, it runs the same check.'}</p>}
        </div>}
      </div>
      <div className="sc-panel">
        <p className="sc-lead oc-score" role="status" ref={lead} tabIndex={-1}>{stuck ? 'I couldn’t check this' : <><strong>{total - found.length} of {total}</strong> checks pass</>}</p>
        {!stuck && found.length > 0 && <p className="oc-same">The same score and the same list in all four places.</p>}
        {x && <>
          <ol className="sc-list">
            {found.map((f, n) => <li key={n}><button type="button" aria-pressed={at === n} onClick={() => setPick(n)}><b>{n + 1}</b>{f.rule === 'component' && !/toggle/i.test(f.found) ? 'Not a library component' : TITLE[f.rule]}</button></li>)}
          </ol>
          {place !== 'agent' && <div className="sc-detail">
            <p>{x.why}</p>
            <p className="sc-code ok"><span>Use instead</span><code>{x.fix.put}</code></p>
          </div>}
          <div className="br-row">
            {easy.length > 0
              ? <button type="button" className="cbtn solid" onClick={() => fix(easy)}>Fix {easy.length} by rule</button>
              : place === 'agent'
                ? <button type="button" className="cbtn solid" onClick={() => fix(web)}>Use the prepared change</button>
                : <button type="button" className="cbtn solid" onClick={() => act(() => setPlace('agent'))}>Hand {web.length === 1 ? 'the last one' : `the last ${web.length}`} to an agent</button>}
            <CopyButton label="Copy this issue" text={instruction(x)} />
          </div>
        </>}
        {stuck && <>
          <p>{missed ? 'Some of the code isn’t a complete element, so the check skipped it. That isn’t the same as passing.' : 'There’s no code left to read.'}</p>
          {!x && <button type="button" className="cbtn" onClick={again}>Start again</button>}
        </>}
        {!x && !stuck && (canSend ? <>
          <p>This screen follows every rule. Now take away its most important part.</p>
          <button type="button" className="cbtn solid" onClick={removeSend}>Delete the Send button</button>
        </> : <>
          <p>Nobody can send money now, and the score is still perfect. A check like this finds what’s wrong. It can’t see what’s missing, so I test the task separately.</p>
          <button type="button" className="cbtn" onClick={again}>Start again</button>
        </>)}
      </div>
    </div>
  );
}
