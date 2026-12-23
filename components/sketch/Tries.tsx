import Sketch from './Sketch';

/** Two ideas that failed and the one that worked. Only for projects where that is what happened. */
const TRIES: Record<string, { art: string; name: string; why: string }[]> = {
  liquidity: [
    { art: 'fill', name: 'Fill in every answer', why: 'Fast, and nobody trusted it. With no reasoning to check, experienced analysts did the work again by hand.' },
    { art: 'all', name: 'Show all the evidence', why: 'Everything was there, so nothing stood out. Newer analysts found it harder than reading the original documents.' },
    { art: 'short', name: 'A short answer, with its proof', why: 'Quick for people in a hurry. One press opens the clause, the amendment and the reasoning for people who doubt it.' },
  ],
  sap: [
    { art: 'kpi', name: 'A dashboard', why: 'Reps found the numbers interesting. The numbers didn’t tell them what to do next.' },
    { art: 'map', name: 'A map and a list', why: 'Better, but the day was split in two, and reps kept switching between the halves.' },
    { art: 'timeline', name: 'One timeline', why: 'Every visit in order, with progress at a glance. The next thing to do is always obvious.' },
  ],
};

export const hasTries = (name: string) => name in TRIES;

export default function Tries({ name }: { name: string }) {
  const tries = TRIES[name];
  if (!tries) return null;
  return (
    <ol className="tries">
      {tries.map((t, i) => (
        <li key={t.name}>
          <Sketch name={t.art} />
          <h2 id={`try-${i + 1}`}>{i < tries.length - 1 ? <><span className="visually-hidden">Didn’t work: </span><del>{t.name}</del></> : <><span className="visually-hidden">Worked: </span><mark>{t.name}</mark></>}</h2>
          <p>{t.why}</p>
        </li>
      ))}
    </ol>
  );
}
