/* Reviewed answers, used as a test. Two versions of a prompt answered the same eight questions about
   a made-up agreement, and a person has already checked what each answer should be. The point is not
   the total. It is which answers changed, and whether "not stated" counts as an answer. */
export type Answer = { value: string; paragraph: string } | null;
export type Checked = { question: string; correct: Answer; v1: Answer; v2: Answer };
export type Version = 'v1' | 'v2';
export type Verdict = 'Right' | 'Wrong' | 'Wrong place' | 'Missed' | 'Invented';

const a = (value: string, paragraph: string): Answer => ({ value, paragraph });
export const PROMPTS: Record<Version, string> = {
  v1: 'Find each value and name the paragraph it came from.',
  v2: 'Find each value and name the paragraph it came from. Always give your best answer.',
};
export const CHECKED: Checked[] = [
  { question: 'Supplier', correct: a('Calder Retail Ltd', '1.1'), v1: a('Calder Retail Ltd', '1.1'), v2: a('Calder Retail Ltd', '1.1') },
  { question: 'Start date', correct: a('1 March 2024', '2.1'), v1: a('1 March 2024', '2.1'), v2: a('26 February 2024', '9.4') },
  { question: 'Contract length', correct: a('2 years', '2.2'), v1: a('2 years', '7.3'), v2: a('2 years', '2.2') },
  { question: 'Payment term', correct: a('30 days', '4.2'), v1: a('60 days', '4.3'), v2: a('30 days', '4.2') },
  { question: 'Liability cap', correct: a('€2,000,000', '5.1'), v1: null, v2: a('€2,000,000', '5.1') },
  { question: 'Governing law', correct: a('England and Wales', '6.1'), v1: a('England and Wales', '6.1'), v2: a('England and Wales', '6.1') },
  { question: 'Renewal notice', correct: null, v1: null, v2: a('30 days', '5.2') },
  { question: 'Late payment fee', correct: null, v1: null, v2: null },
];

/** One answer against the checked one. The right value from the wrong paragraph doesn't pass. */
export function judge(correct: Answer, given: Answer): Verdict {
  if (!correct) return given ? 'Invented' : 'Right';
  if (!given) return 'Missed';
  if (given.value !== correct.value) return 'Wrong';
  return given.paragraph === correct.paragraph ? 'Right' : 'Wrong place';
}

/** The total, and what changed since version 1. */
export function compare(cases: Checked[]) {
  const ok = (c: Checked, v: Version) => judge(c.correct, c[v]) === 'Right';
  return {
    of: cases.length,
    v1: cases.filter((c) => ok(c, 'v1')).length,
    v2: cases.filter((c) => ok(c, 'v2')).length,
    fixed: cases.filter((c) => !ok(c, 'v1') && ok(c, 'v2')).map((c) => c.question),
    broke: cases.filter((c) => ok(c, 'v1') && !ok(c, 'v2')).map((c) => c.question),
  };
}

/** Leaves out the questions the agreement doesn't answer. Tempting, and it hides invented answers. */
export function onlyAnswered(cases: Checked[]): Checked[] {
  return cases.filter((c) => c.correct !== null);
}
