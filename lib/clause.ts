/* Which document decides the answer? Read them oldest first, and let a later one replace an earlier
   one only when it says so. The agreement is made up. */
export const DOCS = [
  { id: 'base', name: 'Agreement', when: 2019, text: 'Section 5. Notice period: 15 business days.', job: 'Sets the period', sets: '15 business days' },
  { id: 'a1', name: 'Amendment 1', when: 2021, text: 'Section 5 is replaced. Notice period: 10 business days.', job: 'Replaces it', replaces: '10 business days' },
  { id: 'a2', name: 'Amendment 2', when: 2023, text: 'Notices may be delivered by email.', job: 'Changes delivery, not the period' },
] as const;

export type Answer = { value: string; from: string } | null;
export type Step = { doc: string; did: 'set' | 'replaced' | 'nothing to replace' | 'left alone' | 'not in force' };

export function decide(inForce: Record<string, boolean>): { answer: Answer; steps: Step[] } {
  let answer: Answer = null;
  const steps: Step[] = [];
  for (const doc of DOCS) {
    if (!inForce[doc.id]) { steps.push({ doc: doc.name, did: 'not in force' }); continue; }
    if ('sets' in doc) { answer = { value: doc.sets, from: doc.id }; steps.push({ doc: doc.name, did: 'set' }); continue; }
    if ('replaces' in doc) {
      // An amendment on its own has nothing to amend. No answer is better than a confident wrong one.
      if (!answer) { steps.push({ doc: doc.name, did: 'nothing to replace' }); continue; }
      answer = { value: doc.replaces, from: doc.id }; steps.push({ doc: doc.name, did: 'replaced' }); continue;
    }
    steps.push({ doc: doc.name, did: 'left alone' });
  }
  return { answer, steps };
}
