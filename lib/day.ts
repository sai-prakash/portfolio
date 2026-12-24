/* A sales rep's day, offline first. Finishing a visit always works. The report waits on the phone
   until there is a signal, then everything waiting is sent, in order. The shops are made up. */
export const VISITS = [
  { time: '09:00', shop: 'Harbour Grocers', task: 'Check the shelf display' },
  { time: '11:30', shop: 'Mill Lane Stores', task: 'Agree the spring order' },
  { time: '14:00', shop: 'Corner Market', task: 'Show the new range' },
] as const;

export type Day = { signal: boolean; done: number; sent: number };
export const START: Day = { signal: false, done: 0, sent: 0 };

export function finish(day: Day): Day {
  if (day.done === VISITS.length) return day;
  const done = day.done + 1;
  return { ...day, done, sent: day.signal ? done : day.sent };
}
export function setSignal(day: Day, signal: boolean): Day {
  return { ...day, signal, sent: signal ? day.done : day.sent };
}
export const waiting = (day: Day) => day.done - day.sent;

export type VisitState = 'sent' | 'waiting' | 'next' | 'later';
export function visitState(day: Day, i: number): VisitState {
  if (i < day.sent) return 'sent';
  if (i < day.done) return 'waiting';
  return i === day.done ? 'next' : 'later';
}
