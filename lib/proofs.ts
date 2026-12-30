/* The tests behind each example. The same list runs in CI (tests/proofs.test.mjs) and in the page,
   when a visitor presses "Run the tests". */
import { applyFixes, asked, askedCompose, lint, lintCompose, nearestSpace, nearestToken, SAMPLE, toCompose, unread } from './lint.ts';
import { START as DAY, VISITS, finish, setSignal, visitState, waiting } from './day.ts';
import { decide } from './clause.ts';
import { CRASH_LENGTH, CRASH_PRICE, POINTS, everyNth, lowAndHigh, lowest, makeSeries } from './series.ts';
import { CATALOGUE, SHOWN, askForMatches, getEverything, seconds } from './tyres.ts';
import { START, THEMES, copyNextFile, edit, filesLeft, isMixed, send, type Theme } from './theme.ts';
import { CHECKED, compare, judge, onlyAnswered } from './golden.ts';
import { STAGES, play, type Event } from './dispute.ts';
import { decisionRecord, passages } from './review-example.ts';
import { APPS, V1, V2, answer, check, migrate } from './badge-release.ts';

export type Proof = { name: string; run: () => boolean };
const times = <T,>(n: number, f: (x: T) => T, x: T): T => (n ? times(n - 1, f, f(x)) : x);

const cited = (id: string) => passages.find((p) => p.id === id);
const spots = Array.from({ length: 200 }, (_, i) => 137 + i * 499);

const LONG: Event[] = [{ by: 'Customer', move: 'dispute' }, { by: 'Driver', move: 'answer' }, { by: 'Transporter', move: 'forward' }, { by: 'Terminal', move: 'test' }, { by: 'Lab', move: 'fail' }];

export const PROOFS: Record<string, Proof[]> = {
  review: [
    { name: 'The cited paragraph exists and really does say 60 days', run: () => { const p = decisionRecord('proposed').proposal; return cited(p.paragraphId)?.days === p.days; } },
    { name: 'It is still the wrong clause. Matching the number isn’t enough.', run: () => cited(decisionRecord('proposed').proposal.paragraphId)?.clause !== '4.2' },
    { name: 'Nothing counts as decided until a person decides', run: () => decisionRecord('proposed').decision === null && decisionRecord('checking').decision === null },
    { name: 'The correction points at the payment clause', run: () => cited(decisionRecord('corrected').decision?.paragraphId ?? '')?.clause === '4.2' },
    { name: 'The first suggestion is kept after it is corrected', run: () => decisionRecord('corrected').proposal.days === 60 },
  ],
  delivery: [
    { name: 'The truck waits at every step until it is settled', run: () => LONG.every((_, i) => play(LONG.slice(0, i)).held) && !play(LONG).held },
    { name: 'The wrong person can’t move it forward', run: () => play([{ by: 'Driver', move: 'accept' }]).stage === 'arrived' },
    { name: 'Sending the same answer twice counts once', run: () => { const p = play([LONG[0], LONG[1], LONG[1]]); return p.stage === 'answered' && p.ignored.length === 1; } },
    { name: 'The same events always give the same result', run: () => JSON.stringify(play(LONG)) === JSON.stringify(play([...LONG])) },
    { name: 'Nobody can get stuck: every open step has a person and a move', run: () => Object.values(STAGES).every((s) => (s.turn === null) === (Object.keys(s.moves).length === 0)) },
  ],
  'price-chart': [
    { name: 'Lowest and highest always shows the crash, in 200 different places', run: () => spots.every((s) => lowest(lowAndHigh(makeSeries(s).prices, 1000)) === CRASH_PRICE) },
    { name: 'Every 100th point misses it in most of them', run: () => spots.filter((s) => lowest(everyNth(makeSeries(s).prices, 1000)) === CRASH_PRICE).length < 10 },
    { name: 'It draws at most two points for each column', run: () => lowAndHigh(makeSeries().prices, 1000).length === 2000 },
    { name: 'The points stay in the order they happened', run: () => lowAndHigh(makeSeries().prices, 1000).every((d, i, all) => !i || d.at >= all[i - 1].at) },
    { name: 'The crash is three points in 100,000', run: () => makeSeries().prices.filter((p) => p === CRASH_PRICE).length === CRASH_LENGTH && makeSeries().prices.length === POINTS },
  ],
  'tyre-search': [
    { name: 'Both ways put the same tyres on the screen', run: () => ['205/55', 'Heron', 'truck', '', 'Tarn 185/60 R15'].every((s) => JSON.stringify(getEverything(s).shown) === JSON.stringify(askForMatches(s).shown)) },
    { name: 'Asking never sends a tyre the page doesn’t show', run: () => ['205/55', 'Heron', ''].every((s) => { const r = askForMatches(s); return r.rows === r.shown.length && r.rows <= SHOWN; }) },
    { name: 'Getting everything sends the whole catalogue, whatever you type', run: () => getEverything('Heron').rows === CATALOGUE.length && getEverything('nothing').rows === CATALOGUE.length },
    { name: 'A faster connection helps, but still carries it all', run: () => { const { bytes } = getEverything('Heron'); return seconds(bytes, 'fast') < seconds(bytes, 'slow') && seconds(bytes, 'fast') > seconds(askForMatches('Heron').bytes, 'fast'); } },
    { name: 'A search with no match shows nothing', run: () => askForMatches('zzz').shown.length === 0 },
  ],
  'theme-release': [
    { name: 'A change in Development doesn’t touch the others', run: () => edit(START, 'Plum').slice(1).every((s) => s.header === 'Slate') },
    { name: 'Copying one file leaves a system half finished', run: () => isMixed(copyNextFile(edit(START, 'Plum'))[1]) },
    { name: 'By hand it takes twelve copies', run: () => filesLeft(times(11, copyNextFile, edit(START, 'Plum'))) === 1 && filesLeft(times(12, copyNextFile, edit(START, 'Plum'))) === 0 },
    { name: 'A package never leaves a system half finished', run: () => (Object.keys(THEMES) as Theme[]).every((t) => [[1], [1, 2], [3], [1, 2, 3]].every((to) => !send(edit(START, t), to).some(isMixed))) },
    { name: 'Sending to Test and Staging leaves Production alone', run: () => send(edit(START, 'Plum'), [1, 2])[3].header === 'Slate' },
  ],
  'prompt-test': [
    { name: 'The higher score still hides two broken answers', run: () => { const r = compare(CHECKED); return r.v2 > r.v1 && r.broke.length === 2; } },
    { name: 'An answer to a question the agreement doesn’t cover counts as invented', run: () => judge(null, { value: '30 days', paragraph: '5.2' }) === 'Invented' && judge(null, null) === 'Right' },
    { name: 'The right value from the wrong paragraph doesn’t pass', run: () => judge({ value: '2 years', paragraph: '2.2' }, { value: '2 years', paragraph: '7.3' }) === 'Wrong place' },
    { name: 'Leaving out unanswered questions makes version 2 look better than it is', run: () => { const [all, some] = [compare(CHECKED), compare(onlyAnswered(CHECKED))]; return some.v2 / some.of > all.v2 / all.of && some.broke.length < all.broke.length; } },
    { name: 'The gap between the totals is what it fixed minus what it broke', run: () => { const r = compare(CHECKED); return r.v2 - r.v1 === r.fixed.length - r.broke.length; } },
  ],
  'screen-check': [
    { name: 'Finds one problem of each kind in the sample', run: () => lint(SAMPLE).map((f) => f.rule).filter((r, i, a) => a.indexOf(r) === i).sort().join() === 'colour,component,label,spacing' },
    { name: 'Fixing everything leaves nothing to find', run: () => lint(applyFixes(SAMPLE, lint(SAMPLE))).length === 0 },
    { name: 'Android code gets the same score and the same list', run: () => { const app = toCompose(SAMPLE); return lintCompose(app).map((f) => f.rule).join() === lint(SAMPLE).map((f) => f.rule).join() && askedCompose(app) === asked(SAMPLE); } },
    { name: 'Picks the closest colour, not the first', run: () => nearestToken('#b52a22') === '--danger' && nearestToken('#fefefe') === '--surface' },
    { name: 'Picks the closest step in both directions', run: () => nearestSpace(13) === 12 && nearestSpace(22) === 24 },
    { name: 'Ignores pixels that aren’t in a style', run: () => lint('<Heading>Move 13px left</Heading>').length === 0 },
    { name: 'A label made of spaces doesn’t count', run: () => lint('<TextField label="  " />')[0]?.rule === 'label' },
    { name: 'Says when it couldn’t read something', run: () => unread('<Button>Send') !== '' && unread(SAMPLE) === '' },
    { name: 'Stays silent when the Send button is deleted. This is what it can’t see.', run: () => lint('<Heading>Send money</Heading>').length === 0 },
  ],
  'rep-day': [
    { name: 'A visit finished with no signal waits on the phone', run: () => waiting(finish(DAY)) === 1 },
    { name: 'Getting a signal sends everything that was waiting', run: () => waiting(setSignal(times(2, finish, DAY), true)) === 0 },
    { name: 'Losing the signal doesn’t undo what was sent', run: () => setSignal(finish(setSignal(DAY, true)), false).sent === 1 },
    { name: 'The day can’t run past its last visit', run: () => times(9, finish, DAY).done === VISITS.length },
    { name: 'There is only ever one next visit', run: () => VISITS.filter((_, i) => visitState(finish(DAY), i) === 'next').length === 1 },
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
