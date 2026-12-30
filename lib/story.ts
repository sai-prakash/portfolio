import type { Say } from '@/components/story/Story';
import journey from '@/content/journey.json';
import { getWork } from '@/lib/content';

// Most scenes come from content/journey.json, so search and the film use the same words.
const told: Say[] = journey.stops.flatMap((s) => s.files).map((f) => ({ id: f.id, where: f.where, title: f.line, text: f.text }));
export const says: Say[] = [
  ...told.slice(0, -1),
  { id: 'capybara', where: 'After work', title: 'I made a colouring book about a capybara called Mochi.' },
  { id: 'biryani', where: 'After work', title: 'Some things need no redesign. Masala biryani.' },
  told[told.length - 1],
  { id: 'train', where: 'A train crosses the fields', title: 'Aage kya hoga?', text: 'It’s Hindi for “What happens next?”' },
];

// My face is drawn with these, in this order: the story first, then what I say about my work.
const stop = (t: string) => /[.?!]$/.test(t) ? t : `${t}.`;
export const spoken = () => `${[...says.flatMap((s) => [s.title, s.text ?? '']), ...getWork().flatMap((w) => [w.headline ?? w.title, w.description])].filter(Boolean).map(stop).join(' ').replace(/\s+/g, ' ')} `;
