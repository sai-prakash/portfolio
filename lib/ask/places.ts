// Where each passage on the site belongs in Sai's journey. The home page can arrange its sentences this way.
import type { Passage } from './find.ts';

export const PLACES = ['Chapra', 'Patna and Mesra', 'SAP, 2012 to 2023', 'JPMorgan Chase, 2023 to today', 'My own work', 'Writing', 'What’s next'] as const;

const SAP = /sap-field-sales|tyre-portal|theme-manager|story-library|fuel-delivery|price-dashboard/;
const FACTS: Record<string, number> = { 'Current role': 3, Experience: 2, 'Shipped AI products': 3, 'Mobile work at SAP': 2, 'Design systems and agents': 3, 'Roles I am open to': 6, Education: 1, Awards: 3, Contact: 6, 'This website': 4 };

export function placeOf(p: Passage): number {
  if (p.kind === 'journey') return p.title === 'Chapra' ? 0 : p.title === 'Bengaluru' ? 2 : 1;
  if (p.kind === 'cv') return p.title === 'SAP Labs India' ? 2 : 3;
  if (p.kind === 'article') return 5;
  if (p.kind === 'about') return FACTS[p.heading] ?? 6;
  if (SAP.test(p.url)) return 2;
  return /ds-bench|this-site/.test(p.url) ? 4 : 3;
}

/** The project or page a passage belongs to, in a few words. */
export const pageOf = (p: Passage) => p.kind === 'journey' ? 'My story' : p.kind === 'article' ? 'Writing' : p.kind === 'cv' ? 'CV' : p.kind === 'about' ? 'About me' : p.title;
