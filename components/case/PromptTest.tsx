'use client';
import { useState } from 'react';
import { CHECKED, PROMPTS, compare, judge, onlyAnswered, type Version } from '@/lib/golden';
import { useWork } from '../work/ShowWork';

const list = (names: string[]) => names.join(' and ').toLowerCase();

export default function PromptTest() {
  const [version, setVersion] = useState<Version>('v1');
  const [all, setAll] = useState(true);
  const cases = all ? CHECKED : onlyAnswered(CHECKED);
  const result = compare(cases);
  const right = result[version];
  const verdicts = cases.map((c) => judge(c.correct, c[version]));

  useWork(
    version === 'v1' ? ["given ? 'Invented' : 'Right'"] : ["ok(c, 'v1') && !ok(c, 'v2')", ...(all ? [] : ['c.correct !== null'])],
    { version, right, of: result.of, fixed: version === 'v2' ? result.fixed : [], broke: version === 'v2' ? result.broke : [], verdicts },
  );

  return (
    <div className="pc gt">
      <fieldset className="pc-keep">
        <legend>Which prompt answered?</legend>
        <label><input type="radio" name="prompt" checked={version === 'v1'} onChange={() => setVersion('v1')} /> Version 1</label>
        <label><input type="radio" name="prompt" checked={version === 'v2'} onChange={() => setVersion('v2')} /> Version 2</label>
        <p>“{PROMPTS[version]}”</p>
      </fieldset>
      <div className="pc-sheet gt-sheet">
        <table>
          <thead><tr><th scope="col">Question</th><th scope="col">Checked by a person</th><th scope="col">This version</th><th scope="col">Result</th></tr></thead>
          <tbody>
            {cases.map((c, i) => {
              const given = c[version];
              return (
                <tr key={c.question} data-bad={verdicts[i] !== 'Right' || undefined}>
                  <th scope="row">{c.question}</th>
                  <td data-label="Checked">{c.correct ? <>{c.correct.value} <span>{c.correct.paragraph}</span></> : 'Not stated'}</td>
                  <td data-label="Answer">{given ? <>{given.value} <span>{given.paragraph}</span></> : 'Not stated'}</td>
                  <td><b>{verdicts[i]}</b></td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <label className="gt-all"><input type="checkbox" checked={all} onChange={() => setAll(!all)} /> Include questions the agreement doesn’t answer</label>
      </div>
      <div className="pc-read">
        <div role="status">
          <p className="sc-lead">{right} of {result.of} right{version === 'v2' && `, up from ${result.v1}`}</p>
          <p>{version === 'v1' ? 'Now try version 2. It has one extra instruction.' : `It fixed ${list(result.fixed.slice(0, -1)).replace(' and ', ', ')} and ${list(result.fixed.slice(-1))}. It broke ${list(result.broke)}.`} {version === 'v2' && (all ? 'The total alone would hide that.' : 'The renewal notice it invented is no longer in the test.')}</p>
        </div>
      </div>
    </div>
  );
}
