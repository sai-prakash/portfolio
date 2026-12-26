// The golden dataset pipeline, from a document coming in to a checked answer going out, and what happens when a part goes wrong.
export const STAGES = [
  { id: 'in', name: 'A document arrives', does: 'A PDF, often a scan', keeps: '' },
  { id: 'split', name: 'Split it into pages', does: 'One job for each page', keeps: 'Each page’s status, in PostgreSQL' },
  { id: 'read', name: 'Read the text', does: 'Text recognition for scans', keeps: 'Every paragraph’s ID, text and place' },
  { id: 'ask', name: 'Ask the model', does: 'The whole document and all the questions, in one request', keeps: 'An answer with a paragraph ID' },
  { id: 'doubt', name: 'Doubt the answer', does: 'Vector search finds similar paragraphs. A second model judges', keeps: 'The second opinion' },
  { id: 'person', name: 'A person decides', does: 'The viewer shows the paragraph on the page', keeps: 'Who decided what' },
  { id: 'out', name: 'A checked answer goes out', does: 'Added to the golden dataset that tests the next model', keeps: 'Both answers, wrong and right' },
] as const;
export type StageId = (typeof STAGES)[number]['id'];
export type Problem = { id: string; name: string; from: StageId; caught: StageId; what: string; then: string };
/** `from` is where it goes wrong. `caught` is where the system notices. */
export const PROBLEMS: Problem[] = [
  { id: 'page', name: 'Page 6 fails', from: 'split', caught: 'split', what: 'The page’s status says it failed.', then: 'Only page 6 runs again. Until it’s back, the screen says “page 6 is still waiting” and doesn’t claim that something is missing.' },
  { id: 'cite', name: 'The AI picks the wrong paragraph', from: 'ask', caught: 'person', what: 'The answer says 60 days. The paragraph on the page is about keeping records.', then: 'The reviewer selects the right paragraph, and the answer becomes 30 days. Both are kept.' },
  { id: 'disagree', name: 'The two models disagree', from: 'doubt', caught: 'person', what: 'The reviewer sees both answers, each with its evidence.', then: 'They pick one, or reject both.' },
  { id: 'silent', name: 'The contract doesn’t say', from: 'ask', caught: 'person', what: 'The contract says “reasonable notice”. That has no number in it.', then: 'The reviewer rejects the answer and marks it “not stated”. An empty field with a reason is better than a guess.' },
];
export type State = 'done' | 'wrong' | 'caught' | 'after' | 'idle';
export function stateOf(stage: StageId, problem: Problem | null): State {
  if (!problem) return 'idle';
  const at = (id: StageId) => STAGES.findIndex((s) => s.id === id), i = at(stage);
  if (i === at(problem.caught)) return 'caught';
  if (i === at(problem.from)) return 'wrong';
  return i < at(problem.from) ? 'done' : 'after';
}
