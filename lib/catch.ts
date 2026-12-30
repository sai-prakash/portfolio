/* The opening challenge. Three answers an AI could give about a made-up agreement. One quotes a real number
   from the wrong clause, which is the mistake the golden dataset tool was built to catch. */
export const CLAUSES = [
  { id: '4.1', before: 'The supplier sends ', mark: 'one invoice', after: ' for each delivery.' },
  { id: '4.2', before: 'Payment falls due within ', mark: '30 days', after: ' of receipt of a valid invoice.' },
  { id: '4.3', before: 'The supplier keeps a delivery record for ', mark: '60 days', after: '.' },
] as const;

/** `cites` is the clause the AI points to. `settles` is the clause that decides whether it's right. */
export const ANSWERS = [
  { id: 'invoice', question: 'Invoices', value: 'One for each delivery', cites: '4.1', settles: '4.1' },
  { id: 'payment', question: 'Payment due in', value: '60 days', cites: '4.3', settles: '4.2' },
  { id: 'records', question: 'Delivery records kept for', value: '60 days', cites: '4.3', settles: '4.3' },
] as const;
export type AnswerId = (typeof ANSWERS)[number]['id'];

export const isWrong = (id: AnswerId) => { const a = ANSWERS.find((x) => x.id === id)!; return a.cites !== a.settles; };

/** What someone can say about their result. A long time means the page was left open, so it isn't mentioned. */
export function boast(seconds: number, tries: number) {
  const time = seconds >= 1 && seconds <= 90 ? ` in ${seconds} ${seconds === 1 ? 'second' : 'seconds'}` : '';
  return tries > 1 ? `caught it on try ${tries}` : `caught it${time}`;
}
