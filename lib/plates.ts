/** Every lead project has one engraved cover. The same picture stands for it on Home, on Work and on its own page. */
export const PLATES: Record<string, string> = {
  'golden-datasets': 'agreement',
  'design-system-checks': 'button',
  'tyre-portal': 'tyre',
  'liquidity-co-pilot': 'amendments',
};
export const plateOf = (slug: string) => PLATES[slug] && `/plates/${PLATES[slug]}.webp`;
