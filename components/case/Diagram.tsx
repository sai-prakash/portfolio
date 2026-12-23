/* Diagrams built from text, so they reflow on a phone and read in order to a screen reader. */
type Step = { t: string; d: string; who?: 'person' | 'model' };
const FLOWS: Record<string, { label: string; steps: Step[]; back?: string }> = {
  promptforge: {
    label: 'How a page becomes reference data',
    steps: [
      { t: 'Read', d: 'Text is recognised, and each passage keeps its place on the page.' },
      { t: 'Propose', d: 'The model suggests a value and names the passage it used.', who: 'model' },
      { t: 'Review', d: 'A person approves it, corrects it or rejects it.', who: 'person' },
      { t: 'Keep', d: 'Verified values become reference data. The suggestion stays beside the decision.' },
    ],
    back: 'Differences between suggestions and decisions show what to test next.',
  },
  liquidity: {
    label: 'Who does what',
    steps: [
      { t: 'Gather', d: 'The assistant collects the relevant material.', who: 'model' },
      { t: 'Propose', d: 'It drafts an answer and points to its source.', who: 'model' },
      { t: 'Challenge', d: 'The specialist opens the source and tests the answer.', who: 'person' },
      { t: 'Decide', d: 'The specialist accepts it or sends it back.', who: 'person' },
    ],
  },
  checks: {
    label: 'Two questions, two scores',
    steps: [
      { t: 'Generate', d: 'An agent builds a screen from a prompt.', who: 'model' },
      { t: 'Does it follow the system?', d: 'Components, tokens, labels, headings. The same rules for every screen.' },
      { t: 'Does it do the job?', d: 'The fields and actions this task needs. Written per task.' },
      { t: 'Look', d: 'A person uses the screen, because both scores can be right and the screen still wrong.', who: 'person' },
    ],
  },
};
const who = { person: 'Person', model: 'Model' };

export default function Diagram({ name }: { name: string }) {
  const f = FLOWS[name];
  if (!f) return null;
  return (
    <figure className="flow">
      <figcaption>{f.label}</figcaption>
      <ol>{f.steps.map((s) => <li key={s.t} data-who={s.who}><strong>{s.t}</strong>{s.who && <em>{who[s.who]}</em>}<span>{s.d}</span></li>)}</ol>
      {f.back && <p className="flow-back">{f.back}</p>}
    </figure>
  );
}
