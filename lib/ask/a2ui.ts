// The answer on the home page is data, not text. It follows the shape of A2UI v0.9.1 (github.com/google/A2UI):
// a message names the parts and what goes in them, and the page draws each part its own way.
// Only parts in this catalogue can be drawn, so an answer can never run code.
export const CATALOG = 'https://sai-prakash.vercel.app/ask/v1';
export type Part =
  | { id: string; component: 'Column'; children: string[] }
  | { id: string; component: 'Text'; text: string; variant?: 'title' | 'note' }
  | { id: string; component: 'Passage'; before: string; quote: string; source: string; url: string; block: number }
  | { id: string; component: 'Bars'; from: number; to: number; unit: string; label?: string }
  | { id: string; component: 'Need'; need: string; how: 'found' | 'near' | 'none' | 'ask'; note: string; quote?: string; url?: string; block?: number }
  | { id: string; component: 'Link'; text: string; url: string };
export type Message = { version: 'v0.9.1' } & ({ createSurface: { surfaceId: string; catalogId: string } } | { updateComponents: { surfaceId: string; components: Part[] } });

export const open = (surfaceId: string): Message => ({ version: 'v0.9.1', createSurface: { surfaceId, catalogId: CATALOG } });
export const update = (surfaceId: string, ...components: Part[]): Message => ({ version: 'v0.9.1', updateComponents: { surfaceId, components } });

const NAMES = new Set(['Column', 'Text', 'Passage', 'Bars', 'Need', 'Link']);
/** What is on the page after these messages. Later messages replace parts with the same id. Unknown parts are ignored. */
export function parts(messages: Message[]): Part[] {
  const byId = new Map<string, Part>();
  for (const m of messages) if ('updateComponents' in m) for (const c of m.updateComponents.components) if (NAMES.has(c.component)) byId.set(c.id, c);
  const walk = (id: string, depth = 0): Part[] => { const p = byId.get(id); return !p || depth > 4 ? [] : p.component === 'Column' ? p.children.flatMap((c) => walk(c, depth + 1)) : [p]; };
  return walk('root');
}
