'use client';
import { useState } from 'react';
import { FILES, NAMES, START, THEMES, copyNextFile, edit, filesLeft, isCurrent, isMixed, send, type System, type Theme } from '@/lib/theme';
import { useWork } from '../work/ShowWork';

export default function ThemeRelease() {
  const [systems, setSystems] = useState<System[]>(() => edit(START, 'Forest'));
  const [way, setWay] = useState<'hand' | 'package'>('hand');
  const [ran, setRan] = useState<string[]>(['i === 0 ? all(theme) : s']);
  const [steps, setSteps] = useState(0);
  const [source] = systems;
  const left = filesLeft(systems);
  const mixed = systems.findIndex(isMixed);
  const [tested, live] = [isCurrent(systems[1], source) && isCurrent(systems[2], source), isCurrent(systems[3], source)];

  useWork(ran, { development: source.header, filesLeftToCopy: left, clicks: steps, halfFinished: mixed < 0 ? null : NAMES[mixed] });

  function choose(theme: Theme) { setSystems(edit(systems, theme)); setSteps(0); setRan(['i === 0 ? all(theme) : s']); }
  function start(next: 'hand' | 'package') { setWay(next); setSystems(edit(START, source.header === 'Slate' ? 'Forest' : source.header)); setSteps(0); setRan(['i === 0 ? all(theme) : s']); }
  function move() {
    setSystems(way === 'hand' ? copyNextFile(systems) : send(systems, tested ? [3] : [1, 2]));
    setSteps(steps + 1);
    setRan(way === 'hand' ? ['i === system ?'] : ['to.includes(i) ?']);
  }

  const lead = !left ? `All four systems match after ${steps === 1 ? 'one click' : `${steps} clicks`}`
    : mixed >= 0 ? `${NAMES[mixed]} is half finished`
    : `Development is ahead of ${tested ? 'Production' : isCurrent(systems[1], source) ? 'Staging and Production' : 'the other three'}`;
  const detail = !left ? 'Pick another colour in Development to start again.'
    : mixed >= 0 ? `It has some files from the new theme and some from the old one. ${left} still to copy.`
    : way === 'hand' ? `${left} files to copy, one at a time.` : tested ? 'It has been checked in Test and Staging. Now it can go live.' : 'One package holds all four files.';

  return (
    <div className="pc th">
      <fieldset className="pc-keep">
        <legend>How do you move a theme?</legend>
        <label><input type="radio" name="move" checked={way === 'hand'} onChange={() => start('hand')} /> Copy files by hand</label>
        <label><input type="radio" name="move" checked={way === 'package'} onChange={() => start('package')} /> Send one package</label>
      </fieldset>
      <div className="pc-sheet th-sheet">
        <fieldset className="th-pick"><legend>Colour in Development</legend>
          {(Object.keys(THEMES) as Theme[]).map((t) => <label key={t}><input type="radio" name="theme" checked={source.header === t} onChange={() => choose(t)} /><i aria-hidden="true" style={{ background: THEMES[t] }} />{t}</label>)}
        </fieldset>
        <ol className="th-systems">
          {systems.map((s, i) => (
            <li key={NAMES[i]}>
              <div className="th-mini" aria-hidden="true">
                <div style={{ background: THEMES[s.header] }} />
                <b style={{ color: THEMES[s.colours] }}>Sales</b>
                <span>{[45, 80, 60, 95].map((h) => <i key={h} style={{ height: `${h}%`, background: THEMES[s.charts] }} />)}</span>
                <em style={{ background: THEMES[s.buttons] }}>Open</em>
              </div>
              <h3>{NAMES[i]}</h3>
              <p data-mixed={isMixed(s) || undefined}>{isMixed(s) ? `${FILES.filter((f) => s[f] === source[f]).length} of ${FILES.length} files` : s.header}</p>
            </li>
          ))}
        </ol>
      </div>
      <div className="pc-read">
        <div role="status"><p className="sc-lead">{lead}</p><p>{detail}</p></div>
        <button type="button" className="cbtn solid" disabled={!left} onClick={move}>{way === 'hand' ? 'Copy the next file' : tested && !live ? 'Send to Production' : 'Send to Test and Staging'}</button>
      </div>
    </div>
  );
}
