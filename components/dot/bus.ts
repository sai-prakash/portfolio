// How a page talks to the yellow dot.
type Say = { visit?: Element | null; snap?: boolean; note?: 'tried' | 'opened' | 'asked'; who?: string };
const EVENT = 'dot:say';
export const tellDot = (say: Say) => { if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent(EVENT, { detail: say })); };
export const hearDot = (fn: (s: Say) => void) => { const on = (e: Event) => fn((e as CustomEvent).detail); window.addEventListener(EVENT, on); return () => window.removeEventListener(EVENT, on); };
export const WHO_EVENT = 'dot:who';
/** Sent while someone drags the dot, with where it is and whether they let go. */
export const DOT_HELD = 'dot:held';
