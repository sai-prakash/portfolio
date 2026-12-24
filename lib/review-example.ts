// Synthetic passages from the review demo. Location and meaning are separate checks.
export const passages = [
  { id: 'pay30', page: 4, clause: '4.2', days: 30, before: 'Payment falls due within ', after: ' of receipt of a valid invoice.' },
  { id: 'keep60', page: 4, clause: '4.3', days: 60, before: 'The supplier keeps a delivery record for ', after: '.' },
] as const;

export const proposal = { field: 'paymentTerm', days: 60, paragraphId: 'keep60' } as const;
export type ReviewStage = 'proposed' | 'checking' | 'corrected';

export function decisionRecord(stage: ReviewStage) {
  return {
    proposal,
    decision: stage === 'corrected'
      ? { action: 'correct', days: 30, paragraphId: 'pay30' }
      : null,
  };
}

export function advance(stage: ReviewStage): ReviewStage {
  if (stage === 'proposed') return 'checking';
  return stage === 'checking' ? 'corrected' : 'proposed';
}
