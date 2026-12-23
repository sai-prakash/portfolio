import { controlStudy } from '@/lib/playground';

export default function ControlStudy() {
  const groups = controlStudy();
  const incomplete = groups.flatMap(g => g.trials).filter(t => t.missing.length);
  const missed = incomplete.filter(t => t.systemPass);
  const stillMissed = missed.filter(t => t.taskPass);
  return <section className="stories study" id="method">
    <p className="eyeline">Playground / 02 · Reproducible test</p>
    <h2>What does a passing score miss?</h2>
    <p className="lede">I took three hand-built interfaces and removed every combination of required elements. The six system rules passed {missed.length} of {incomplete.length} incomplete examples. With the task checks added, {stillMissed.length} incomplete examples passed.</p>
    <table>
      <caption>Incomplete examples that passed each check set</caption>
      <thead><tr><th scope="col">Example</th><th scope="col">System only</th><th scope="col">System and task</th></tr></thead>
      <tbody>{groups.map(({name, trials}) => {
        const bad = trials.filter(t => t.missing.length);
        return <tr key={name}><th scope="row">{name}</th>
          <td>{bad.filter(t => t.systemPass).length} of {bad.length}</td>
          <td>{bad.filter(t => t.systemPass && t.taskPass).length} of {bad.length}</td>
        </tr>;
      })}</tbody>
    </table>
    <p>All three intact examples pass both sets. The task checks look for specific labels, elements and values. They can miss equivalent wording and cannot tell whether a button works. These examples test the grader. They say nothing about how often a model makes this mistake.</p>
    <details><summary>Inspect every test case</summary>
      {groups.map(({name, trials}) => <div key={name}><h3>{name}</h3><ul>{trials.map(({missing, systemPass, taskPass}) =>
        <li key={missing.join() || 'intact'}>{missing.length ? 'Removed ' + missing.join(', ') : 'Intact'} · System {systemPass ? 'passed' : 'failed'} · Task {taskPass ? 'passed' : 'failed'}</li>)}</ul></div>)}
      <p>Run <code>node --test tests/playground.test.mjs</code> with Node 24. <a href="https://github.com/sai-prakash/portfolio/blob/dd0936411f99512a25d4853a7ae6df226ebc88db/tests/playground.test.mjs">Read the assertions on GitHub</a>.</p>
    </details>
  </section>;
}
