/* The tests behind each example. The same list runs in CI (tests/proofs.test.mjs) and in the page,
   when a visitor presses "Run the tests". */
import { applyFixes, lint, nearestSpace, nearestToken, SAMPLE } from './lint.ts';
import { START, VISITS, finish, setSignal, visitState, waiting } from './day.ts';
import { decide } from './clause.ts';
import { APPS, V1, V2, answer, check, migrate } from './badge-release.ts';

export type Proof = { name: string; run: () => boolean };
const times = <T,>(n: number, f: (x: T) => T, x: T): T => (n ? times(n - 1, f, f(x)) : x);

export const PROOFS: Record<string, Proof[]> = {
  'screen-check': [
    { name: 'Finds one problem of each kind in the sample', run: () => lint(SAMPLE).map((f) => f.rule).filter((r, i, a) => a.indexOf(r) === i).sort().join() === 'colour,component,label,spacing' },
    { name: 'Fixing everything leaves nothing to find', run: () => lint(applyFixes(SAMPLE, lint(SAMPLE))).length === 0 },
    { name: 'Picks the closest colour, not the first', run: () => nearestToken('#b52a22') === '--danger' && nearestToken('#fefefe') === '--surface' },
    { name: 'Picks the closest step in both directions', run: () => nearestSpace(13) === 12 && nearestSpace(22) === 24 },
    { name: 'Ignores pixels that aren’t in a style', run: () => lint('<Heading>Move 13px left</Heading>').length === 0 },
    { name: 'Stays silent when the Send button is deleted. This is what it can’t see.', run: () => lint('<Heading>Send money</Heading>').length === 0 },
  ],
  'rep-day': [
    { name: 'A visit finished with no signal waits on the phone', run: () => waiting(finish(START)) === 1 },
    { name: 'Getting a signal sends everything that was waiting', run: () => waiting(setSignal(times(2, finish, START), true)) === 0 },
    { name: 'Losing the signal doesn’t undo what was sent', run: () => setSignal(finish(setSignal(START, true)), false).sent === 1 },
    { name: 'The day can’t run past its last visit', run: () => times(9, finish, START).done === VISITS.length },
    { name: 'There is only ever one next visit', run: () => VISITS.filter((_, i) => visitState(finish(START), i) === 'next').length === 1 },
  ],
  'clause-trail': [
    { name: 'The later amendment wins', run: () => decide({ base: true, a1: true, a2: true }).answer?.value === '10 business days' },
    { name: 'Without it, the original answer comes back', run: () => decide({ base: true, a2: true }).answer?.value === '15 business days' },
    { name: 'An unrelated amendment changes nothing', run: () => decide({ base: true, a1: true }).answer?.value === decide({ base: true, a1: true, a2: true }).answer?.value },
    { name: 'No agreement means no answer, even with amendments', run: () => decide({ a1: true, a2: true }).answer === null },
  ],
  'badge-release': [
    { name: 'Nothing is broken before the release', run: () => check(APPS, V1).length === 0 },
    { name: 'The release breaks all six uses', run: () => check(APPS, V2).length === 6 },
    { name: 'The migration moves three and asks about three', run: () => { const m = migrate(APPS); return m.moved === 3 && m.questions.length === 3; } },
    { name: 'It never guesses what “danger” meant', run: () => migrate(APPS).questions.filter((q) => q.value === 'danger').length === 2 },
    { name: 'After the answers, everything fits', run: () => { const m = migrate(APPS); return check(m.questions.reduce((apps, q) => answer(apps, q, q.options[0].code), m.apps), V2).length === 0; } },
  ],
};
