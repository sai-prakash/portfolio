/* One delivery, five people, one list of events. Nobody stores "whose turn is it": it is worked out
   from what has happened so far, so screens with the same events always agree. The delivery is made up. */
export const PEOPLE = ['Customer', 'Driver', 'Transporter', 'Terminal', 'Lab'] as const;
export type Person = (typeof PEOPLE)[number];
export type Move = 'accept' | 'dispute' | 'answer' | 'forward' | 'release' | 'test' | 'pass' | 'fail';
export type Event = { by: Person; move: Move };

type Stage = { turn: Person | null; held: boolean; moves: Partial<Record<Move, StageName>> };
export type StageName = 'arrived' | 'disputed' | 'answered' | 'forwarded' | 'testing' | 'delivered' | 'returned';

/** Every stage says who acts next, what they may do, and whether the truck has to wait. */
export const STAGES: Record<StageName, Stage> = {
  arrived: { turn: 'Customer', held: true, moves: { accept: 'delivered', dispute: 'disputed' } },
  disputed: { turn: 'Driver', held: true, moves: { answer: 'answered' } },
  answered: { turn: 'Transporter', held: true, moves: { forward: 'forwarded' } },
  forwarded: { turn: 'Terminal', held: true, moves: { release: 'delivered', test: 'testing' } },
  testing: { turn: 'Lab', held: true, moves: { pass: 'delivered', fail: 'returned' } },
  delivered: { turn: null, held: false, moves: {} },
  returned: { turn: null, held: false, moves: {} },
};

/** Plays the events in order. One from the wrong person, or a second copy, changes nothing. */
export function play(events: Event[]) {
  let stage: StageName = 'arrived';
  const history: Event[] = [];
  const ignored: Event[] = [];
  for (const event of events) {
    const now: Stage = STAGES[stage];
    const next: StageName | undefined = event.by === now.turn ? now.moves[event.move] : undefined;
    if (!next) { ignored.push(event); continue; }
    stage = next;
    history.push(event);
  }
  return { stage, history, ignored, turn: STAGES[stage].turn, held: STAGES[stage].held };
}
