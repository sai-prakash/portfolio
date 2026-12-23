'use client';
import { Fragment, useEffect, useState, type ReactNode } from 'react';
import { track } from '@vercel/analytics';
import { getEngine, hasWebGPU, MODELS } from '@/lib/ai/engine';
import { PRESETS, SYSTEM_PROMPT, parseUI, runChecks, taskChecks, type Check, type UINode } from '@/lib/playground';

const badgeTone: Record<string, [string, string]> = {
  info: ['var(--indigo-wash)', 'var(--indigo)'],
  success: ['var(--pass-wash)', 'var(--pass)'],
  warning: ['var(--haldi-wash)', 'var(--building)'],
  danger: ['var(--kumkum-wash)', 'var(--kumkum)'],
};

function Render({ node }: { node: UINode }): ReactNode {
  const p = (node.props ?? {}) as Record<string, any>;
  const kids = Array.isArray(node.children)
    ? node.children.map((c, i) => <Fragment key={i}>{typeof c === 'object' && c ? <Render node={c} /> : String(c ?? '')}</Fragment>)
    : node.children;
  switch (node.type) {
    case 'Stack': return <div className="ds-stack">{kids}</div>;
    case 'Row': return <div className="ds-row">{kids}</div>;
    case 'Card': return <div className="ds-card">{kids}</div>;
    case 'Heading': {
      const level = Math.min(3, Math.max(1, Number(p.level) || 1));
      const size = { 1: 'var(--fs-xl)', 2: 'var(--fs-h)', 3: 'var(--fs-l)' }[level];
      return <p className="ds-heading" style={{ fontSize: size }}>{kids}</p>;
    }
    case 'Text': return <p className="ds-text" style={{ color: p.tone === 'muted' ? 'var(--ink-2)' : undefined }}>{kids}</p>;
    case 'Button': return <button disabled type="button" className={`ds-button ${p.variant === 'secondary' ? 'secondary' : ''}`}>{kids}</button>;
    case 'TextField': return <label className="ds-field"><span>{p.label || <em style={{ color: 'var(--kumkum)' }}>(no label)</em>}</span><input type={['email', 'number'].includes(p.type) ? p.type : 'text'} placeholder={p.placeholder} /></label>;
    case 'Stat': return <div className="ds-stat"><span className="small muted">{p.label}</span><b>{p.value}</b></div>;
    case 'Badge': {
      const [bg, fg] = (Object.hasOwn(badgeTone, p.tone) ? badgeTone[p.tone] : undefined) ?? ['var(--card)', 'var(--kumkum)'];
      return <span className="ds-badge" style={{ background: bg, color: fg, border: badgeTone[p.tone] ? 0 : '2px dashed var(--kumkum)' }}>{kids}</span>;
    }
    default: return <div className="unknown">Not a system component: &lt;{node.type}&gt; {typeof node.children === 'string' ? node.children : ''}</div>;
  }
}

type Attempt = { ui: UINode | null; raw: string; checks: Check[] };

/** Prepared examples are graded as soon as they are picked, so there is never an empty preview. */
function prepared(prompt: string): Attempt {
  const ui = (PRESETS.find((p) => p.prompt === prompt) ?? PRESETS[0]).attempts[0];
  return { ui, raw: JSON.stringify(ui, null, 2), checks: runChecks(ui) };
}

export default function Playground() {
  const [gpu, setGpu] = useState<boolean | null>(null);
  const [mode, setMode] = useState<'live' | 'replay'>('replay');
  const [prompt, setPrompt] = useState(PRESETS[0].prompt);
  const [current, setCurrent] = useState<Attempt | null>(() => prepared(PRESETS[0].prompt));
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => { hasWebGPU().then((ok) => { setGpu(ok); }); }, []);

  async function generate() {
    try { track('playground_run', { mode }); } catch {}
    setBusy(true);
    setCurrent(null);
    try {
      const engine = await getEngine('playground', (p) => setStatus(`Loading ${MODELS.playground.label}: ${Math.round((p.progress ?? 0) * 100)}%`));
      const messages = [{ role: 'system' as const, content: SYSTEM_PROMPT }, { role: 'user' as const, content: prompt }];
      setStatus('Generating in your browser…');
      const res = await engine.chat.completions.create({ messages, temperature: 0.3, max_tokens: 900, response_format: { type: 'json_object' } });
      const raw = res.choices[0]?.message?.content ?? '';
      const ui = parseUI(raw);
      const checks = ui ? runChecks(ui) : [{ id: 'json', name: 'Valid UI JSON', ok: false, detail: 'The model did not return a usable tree.' }];
      setCurrent({ ui, raw, checks });
      setStatus(ui ? 'Generated interface graded.' : 'Could not grade the output.');
    } catch (e: any) {
      console.error(e);
      setStatus(`The model couldn’t run here (${e?.message ?? 'unknown error'}). Switch to prepared examples.`);
    }
    setBusy(false);
  }


  const passed = current?.checks.filter((c) => c.ok).length ?? 0;
  const requirements = current?.ui ? taskChecks(current.ui, prompt) : [];
  function clear() { setCurrent(null); setStatus(''); }
  function pick(next: string) { try { track('playground_run', { mode: 'replay' }); } catch {} setPrompt(next); setCurrent(prepared(next)); setStatus('Example graded.'); }

  return (
    <div className="pg" style={{ marginTop: '2rem' }}>
      <div>
        <fieldset disabled={busy} className="switch" style={{ marginBottom: '0.6rem' }}>
          <legend>How to run it</legend>
          <span><input type="radio" id="m-replay" name="mode" checked={mode === 'replay'} onChange={() => { setMode('replay'); pick(PRESETS[0].prompt); }} /><label htmlFor="m-replay">Prepared examples</label></span>
          <span><input type="radio" id="m-live" name="mode" checked={mode === 'live'} disabled={!gpu} onChange={() => { setMode('live'); clear(); }} /><label htmlFor="m-live">Live model in your browser</label></span>
        </fieldset>
        <p className="small muted" style={{ margin: 0 }}>
          {gpu === null ? 'Checking for WebGPU…' : gpu ? `Live mode downloads ${MODELS.playground.label} once and runs it on your device.` : 'Live mode needs a browser with WebGPU and 16-bit shaders (recent Chrome or Edge on desktop).'}
        </p>
        <div className="field" style={{ marginTop: '1rem' }}>
          <label htmlFor="pg-prompt">Prompt</label>
          {mode === 'replay' ? (
            <select id="pg-prompt" disabled={busy} value={prompt} onChange={(e) => pick(e.target.value)}>
              {PRESETS.map((p) => <option key={p.prompt}>{p.prompt}</option>)}
            </select>
          ) : (
            <textarea id="pg-prompt" disabled={busy} value={prompt} onChange={(e) => { setPrompt(e.target.value); clear(); }} />
          )}
          {mode === 'replay' && <span className="chosen">{prompt}</span>}
        </div>
        {mode === 'live' && <div className="row" style={{ marginTop: '1rem' }}>
          <button type="button" className="btn" onClick={() => generate()} disabled={busy || !prompt.trim()}>Generate</button>
        </div>}
        <p role="status" className="small muted" style={{ marginTop: '0.8rem', minHeight: '1.5em' }}>{status}</p>

        {current && (
          <div className="demo" style={{ marginTop: '0.5rem' }}>
            <div className="demo-head">
              <p>Design system checks</p>
            </div>
            <ul className="checks demo-body" style={{ paddingTop: 0, paddingBottom: 0 }}>
              {current.checks.map((c) => (
                <li key={c.id} className={c.ok ? 'ok' : 'fail'}>
                  <span className="mark" aria-hidden="true">{c.ok ? '✓' : '✕'}</span>
                  <span><span className="visually-hidden">{c.ok ? 'Pass: ' : 'Fail: '}</span>{c.name}<small>{c.detail}</small></span>
                </li>
              ))}
            </ul>
            <div className="tally"><span>{current.ui ? "System checks passed" : "Input checks passed"}</span><strong>{passed} of {current.checks.length}</strong></div>
            <div className="demo-body" aria-live="polite">
              <strong>Task requirements</strong>
              {requirements.length ? <ul className="checks task-checks">{requirements.map(c =>
                <li key={c.id} className={c.ok ? 'ok' : 'fail'}><span>{c.ok ? 'Pass' : 'Fail'}</span> <span>{c.name}</span></li>)}</ul>
                : <p className="small">Unscored. Task checks require a preset prompt and valid output.</p>}
              <p className="small muted">These checks match specific labels and components. Equivalent wording can fail. Test keyboard behaviour and task completion separately.</p>
            </div>
          </div>
        )}
      </div>

      <div>
        <p className="label">Static UI preview</p>
        <div className="canvas" aria-live="polite">
          {current?.ui ? <Render node={current.ui} /> : <p className="muted" style={{ margin: 0 }}>Choose a prompt and run the check to preview the interface here.</p>}
        </div>
        {current && (
          <details style={{ marginTop: '1rem' }}>
            <summary>Inspect the UI JSON</summary>
            <pre className="code" style={{ borderRadius: 'var(--r-inset)', border: '1px solid var(--line)', maxHeight: 360 }}>{current.raw}</pre>
          </details>
        )}
      </div>
    </div>
  );
}
