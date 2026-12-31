/* The test that decides between the two: does someone touch it within ten seconds, without being told to?
   Runs only on links that end in ?watch, and keeps its notes in this browser. Nothing is sent. */
/** The steps are kept apart: seeing the tool isn't the same as understanding the mistake. */
export const STEPS = ['shown', 'source', 'corrected', 'saved', 'workbench'] as const;
export type Step = (typeof STEPS)[number];
export type Note = { hero: string; at: number; near?: number; press?: number; how?: string } & Partial<Record<Step, number>>;
const KEY = 'lab-notes';
export const notes = (): Note[] => { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; } };
export const forget = () => { try { localStorage.removeItem(KEY); } catch { /* nothing was kept */ } };

export function watch(hero: string, stage: HTMLElement /* the object with its own buttons */) {
  if (!new URLSearchParams(location.search).has('watch')) return { mark: (_: Step) => {}, end: () => {} };
  const from = performance.now(), stop = new AbortController(), o = { signal: stop.signal, passive: true }, note: Note = { hero, at: Date.now() }, all = [...notes(), note].slice(-60);
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(all)); } catch { /* the test just isn't kept */ } }, since = () => Math.round(performance.now() - from) / 1000; keep();
  // A pointer that only crosses the stage on its way somewhere else doesn't count as interest
  let travelled = 0; stage.addEventListener('pointermove', (e) => { travelled += Math.hypot(e.movementX, e.movementY); if (!note.near && travelled > 160) { note.near = since(); keep(); } }, o);
  const press = (how: string) => { if (!note.press) { note.press = since(); note.how = how; keep(); } };
  stage.addEventListener('pointerdown', (e) => press((e.target as Element).closest('button, a') ? 'button' : 'object'), o); stage.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') press('keyboard'); }, o);
  return { mark: (s: Step) => { if (!note[s]) { note[s] = since(); keep(); } }, end: () => stop.abort() };
}
