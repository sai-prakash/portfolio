// Metadata only (no React imports) so Keystatic's config can list demos.
// To add a demo: build it in components/demos/, add it here, and map it in DemoRenderer.tsx.
// `show` lists the functions that “Show the work” opens. They are read from `source` when the site is built.
export const DEMOS = {
  'workbench': { label: 'Review a fictional agreement', source: 'components/case/Workbench.tsx' },
  'rep-day': { label: 'A sales rep’s day with no signal', source: 'lib/day.ts', show: ['finish', 'setSignal'] },
  'clause-trail': { label: 'Argue with a proposed answer', source: 'lib/clause.ts', show: ['decide'] },
  'badge-release': { label: 'Release a breaking change to a component', source: 'lib/badge-release.ts', show: ['check', 'migrate'] },
  'delivery': { label: 'Settle a disputed delivery from five phones', source: 'lib/dispute.ts', show: ['play'], also: ['STAGES'] },
  'price-chart': { label: 'Draw 100,000 prices without hiding a crash', source: 'lib/series.ts', show: ['everyNth', 'lowAndHigh'] },
  'tyre-search': { label: 'Find a tyre without fetching them all', source: 'lib/tyres.ts', show: ['getEverything', 'askForMatches'] },
  'theme-release': { label: 'Move a theme through four systems', source: 'lib/theme.ts', show: ['edit', 'copyNextFile', 'send'] },
  'prompt-test': { label: 'Score two prompts with reviewed answers', source: 'lib/golden.ts', show: ['judge', 'compare', 'onlyAnswered'] },
  'screen-check': { label: 'Check one screen from four places', source: 'lib/lint.ts', show: ['lint', 'lintCompose', 'applyFixes'] },
  'checks-compare': { label: 'Same prompt, two agents (checks)' },
  'payment-lab': { label: 'Compare system checks with task requirements' },
  'contrast-checker': { label: 'Token contrast checker' },
  'tiered-spec': { label: 'Tiered spec loader' },
  'webgpu-check': { label: 'Does your browser have WebGPU?' },
  'playground-teaser': { label: 'Playground teaser' },
} as const;

export type DemoName = keyof typeof DEMOS;
