'use client';
import { useEffect, useRef, useState } from 'react';
import { APPS, V1, V2, answer, check, migrate, registryLine, uses, type App, type Decision, type Status } from '@/lib/badge-release';
import { useWork } from '../work/ShowWork';
import StatusBadge from '../ds/StatusBadge';

type Stage = 'before' | 'released' | 'migrated';
const statusOf = (value: string | null) => ((V2.values as readonly string[]).includes(value ?? '') ? (value as Status) : null);

export default function BadgeRelease() {
  const [stage, setStage] = useState<Stage>('before');
  const [apps, setApps] = useState<App[]>(APPS);
  const [questions, setQuestions] = useState<Decision[]>([]);
  const [moved, setMoved] = useState(0);
  const lead = useRef<HTMLParagraphElement>(null);
  const acted = useRef(false);
  const spec = stage === 'before' ? V1 : V2;
  const broken = check(apps, spec);
  const q = questions[0];
  useWork(
    stage === 'before' ? [] : stage === 'released' ? ['if (u.prop !== spec.prop)'] : !q ? ['return u.dynamic ||'] : [q.dynamic ? 'else if (u.dynamic)' : 'What did it mean?'],
    { version: spec.version, breaks: broken.length, moved, ...(q && { asking: { file: q.file, line: q.line + 1, code: q.source } }) },
  );

  useEffect(() => { if (acted.current) lead.current?.focus({ preventScroll: true }); }, [stage, questions.length]);
  const act = (f: () => void) => { acted.current = true; f(); };
  const run = () => act(() => { const r = migrate(apps); setApps(r.apps); setMoved(r.moved); setQuestions(r.questions); setStage('migrated'); });
  const choose = (code: string) => act(() => { setApps(answer(apps, q, code)); setQuestions(questions.slice(1)); });
  const back = () => act(() => { setApps(APPS); setQuestions([]); setMoved(0); setStage('before'); });

  const message = stage === 'before' ? 'Two apps use Badge, and danger means two different things.'
    : stage === 'released' ? `Version 2 breaks ${broken.length} of 6 uses.`
    : q ? `${moved} moved. ${questions.length} ${questions.length === 1 ? 'needs' : 'need'} a person.`
    : 'All 6 uses fit version 2.';

  return (
    <div className="br">
      <div className="br-files">
        {apps.map((app) => (
          <div className="br-file" key={app.file}>
            <p><strong>{app.file}</strong> <span>{app.team}</span></p>
            <ol>
              {uses(app).map((u) => {
                const bad = broken.find((b) => b.file === u.file && b.line === u.line);
                const asked = q && q.file === u.file && q.line === u.line;
                const status = u.prop === 'status' ? statusOf(u.value) : null;
                return (
                  <li key={u.line} data-bad={!!bad} data-asked={!!asked}>
                    <code>{u.source}</code>
                    <span className="br-note">{bad ? <b>Breaks: {bad.why}</b> : status ? <StatusBadge status={status}>{u.text}</StatusBadge> : u.dynamic ? `Has the right prop. The app sets the value` : `Fits version ${spec.version}`}</span>
                  </li>
                );
              })}
            </ol>
          </div>
        ))}
      </div>
      <div className="br-panel">
        <p className="sc-lead" role="status" tabIndex={-1} ref={lead}>{message}</p>
        {stage === 'before' && <>
          <p>A declined card and a wait for legal both show as danger. Version 2 splits them, so every app has to change.</p>
          <button type="button" className="cbtn solid" onClick={() => act(() => setStage('released'))}>Release version 2</button>
        </>}
        {stage === 'released' && <>
          <p>The checker names each file and line. A migration can fix the ones with only one possible answer.</p>
          <button type="button" className="cbtn solid" onClick={run}>Run the migration</button>
        </>}
        {stage === 'migrated' && q && <>
          <p>{q.question}</p>
          <p className="br-asked"><span>{q.file}</span><code>{q.source}</code></p>
          <div className="br-row">{q.options.map((o) => <button type="button" key={o.label} className="cbtn" onClick={() => choose(o.code)}>{o.label}</button>)}</div>
        </>}
        {stage === 'migrated' && !q && <p>The migration made {moved} changes by itself. You made the other three, because the code couldn’t say what they meant.</p>}
        <div className="br-agent">
          <p>What an agent reads first</p>
          <code>{registryLine(spec)}</code>
        </div>
        {stage !== 'before' && <button type="button" className="cbtn" onClick={back}>Roll back to version 1</button>}
      </div>
    </div>
  );
}
