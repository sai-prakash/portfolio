// What the yellow dot notices. Plain counts from this tab, kept in this tab. No names, and nothing is sent.
export type Who = 'manager' | 'recruiter' | 'maker' | 'curious';
export type Notes = {
  active: number; pages: Record<string, number>; visits: { path: string; ms: number }[];
  tried: number; opened: number; asked: number; throws: number; turns: number; from: string; who: Who | ''; said: string[];
};
export const EMPTY: Notes = { active: 0, pages: {}, visits: [], tried: 0, opened: 0, asked: 0, throws: 0, turns: 0, from: '', who: '', said: [] };
export type Mood = 'new' | 'interested' | 'lost';

/** `turns` counts recent changes of scroll direction. The caller lowers it as time passes. */
export function mood(n: Notes): Mood {
  const last = n.visits.slice(-3);
  if (n.turns >= 6 || (last.length === 3 && last.every((v) => v.ms < 5000))) return 'lost';
  if (n.opened >= 2 || n.tried >= 3 || n.active >= 90000) return 'interested';
  return 'new';
}
export function why(n: Notes): string {
  const m = mood(n);
  if (m === 'lost') return n.turns >= 6 ? 'You scrolled up and down a few times, so I think you’re looking for something.' : 'You left three pages quickly, so I think you haven’t found it yet.';
  if (m === 'interested') return n.opened >= 2 ? 'You opened the evidence, so I think you’re interested.' : n.tried >= 3 ? `You tried ${n.tried} things, so I think you’re interested.` : 'You stayed to read, so I think you’re interested.';
  return 'I don’t know you yet. Click, scroll or ask something, and I’ll change.';
}
export const span = (ms: number) => { const s = Math.floor(ms / 1000), m = Math.floor(s / 60); return m ? `${m} min ${s % 60} s` : `${s} s`; };
/** Radius in pixels: 8 at the start, 17 after about six active minutes. */
export const radius = (ms: number) => 8 + 9 * (1 - Math.exp(-ms / 150000));
export const host = (referrer: string, own: string) => { try { const h = new URL(referrer).hostname.replace(/^www\./, ''); return h && h !== own.replace(/^www\./, '') ? h : ''; } catch { return ''; } };
export const guess = (from: string): Who | '' => /linkedin|xing|lever|greenhouse|ashby|workday|indeed/.test(from) ? 'recruiter' : /github|codepen|dribbble|figma|news\.ycombinator/.test(from) ? 'maker' : '';

export type Step = { label: string; href: string };
/** One next step. It depends on who they are and what they haven't seen. */
export function nextStep(n: Notes, path: string): Step {
  const seen = (p: string) => p === path || (n.pages[p] ?? 0) > 15000;
  const paths: Record<Who | '', Step[]> = {
    manager: [{ label: 'Watch PromptForge in 30 seconds', href: '/work/promptforge' }, { label: 'See what a perfect score missed', href: '/work/design-system-checks' }, { label: 'Pick a time to talk', href: '/hire#time' }],
    recruiter: [{ label: 'Read my CV', href: '/cv' }, { label: 'Pick a time to talk', href: '/hire#time' }],
    maker: [{ label: 'Break a screen on purpose', href: '/work/design-system-checks' }, { label: 'See how PromptForge is built', href: '/work/promptforge' }, { label: 'Open the playground', href: '/playground' }],
    curious: [{ label: 'Walk from Chapra to Bengaluru', href: '/about' }, { label: 'Open the playground', href: '/playground' }],
    '': [{ label: 'Watch PromptForge in 30 seconds', href: '/work/promptforge' }, { label: 'See all my work', href: '/work' }, { label: 'Walk from Chapra to Bengaluru', href: '/about' }],
  };
  return paths[n.who].find((s) => !seen(s.href.split('#')[0])) ?? { label: 'Pick a time to talk', href: '/hire#time' };
}
