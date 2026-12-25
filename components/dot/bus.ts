// How a page talks to the yellow dot.
type Say = { visit?: Element | null; note?: 'tried' | 'opened' | 'asked'; who?: string };
const EVENT = 'dot:say';
export const tellDot = (say: Say) => {
  if (typeof window === 'undefined') return;
  // A scene can show a yellow dot of its own. It stays inside that scene, so nothing flies across the page.
  if ('visit' in say) { document.querySelectorAll('[data-here]').forEach((e) => { if (e !== say.visit) e.removeAttribute('data-here'); }); say.visit?.setAttribute('data-here', ''); }
  if (say.note || say.who) window.dispatchEvent(new CustomEvent(EVENT, { detail: say }));
};
export const hearDot = (fn: (s: Say) => void) => { const on = (e: Event) => fn((e as CustomEvent).detail); window.addEventListener(EVENT, on); return () => window.removeEventListener(EVENT, on); };
export const WHO_EVENT = 'dot:who';
