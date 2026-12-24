// Sai's journey as folders. Every passage on the site is one sheet in one folder.
import type { Passage } from './find.ts';

export const FOLDERS = [
  { name: 'Chapra', note: 'Where I grew up' },
  { name: 'Patna and Mesra', note: 'Where I studied' },
  { name: 'SAP', note: '2012 to 2023' },
  { name: 'JPMorgan Chase', note: '2023 to today' },
  { name: 'My own work', note: 'Open source and this site' },
  { name: 'Writing', note: 'What I have learned' },
  { name: 'Next', note: 'Where I could join you' },
] as const;

const SAP = /sap-field-sales|tyre-portal|theme-manager|story-library|fuel-delivery|price-dashboard/;
const FACTS: Record<string, number> = { 'Current role': 3, Experience: 2, 'Shipped AI products': 3, 'Mobile work at SAP': 2, 'Design systems and agents': 3, 'Roles he is open to': 6, Education: 1, Awards: 3, Contact: 6, 'This website': 4 };

export function folderOf(p: Passage): number {
  if (p.kind === 'journey') return p.title === 'Chapra' ? 0 : p.title === 'Bengaluru' ? 2 : 1;
  if (p.kind === 'cv') return p.title === 'SAP Labs India' ? 2 : 3;
  if (p.kind === 'article') return 5;
  if (p.kind === 'about') return FACTS[p.heading] ?? 6;
  if (SAP.test(p.url)) return 2;
  return /ds-bench|this-site/.test(p.url) ? 4 : 3;
}

const EXTRA: Record<number, { name: string; url: string }[]> = {
  4: [{ name: 'Playground', url: '/playground' }, { name: 'Design system of this site', url: '/system' }],
  6: [{ name: 'Contact', url: '/hire' }, { name: 'About me', url: '/about' }],
};

/** The pages inside a folder, each once, in the order they appear. */
export function filesIn(folder: number, passages: Passage[]) {
  const seen = new Map<string, { name: string; url: string }>();
  for (const p of passages) {
    if (folderOf(p) !== folder || p.kind === 'about') continue;
    const name = p.kind === 'journey' ? p.heading : p.kind === 'cv' ? 'CV' : p.title;
    if (!seen.has(name)) seen.set(name, { name, url: p.kind === 'journey' ? p.url : p.url.split('#')[0] });
  }
  return [...seen.values(), ...(EXTRA[folder] ?? [])];
}
