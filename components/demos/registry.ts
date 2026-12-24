// Metadata only (no React imports) so Keystatic's config can list demos.
// To add a demo: build it in components/demos/, add it here, and map it in DemoRenderer.tsx.
export const DEMOS = {
  'workbench': { label: 'Review a fictional agreement', source: 'components/case/Workbench.tsx' },
  'rep-day': { label: 'A sales rep’s day with no signal', source: 'components/case/RepDay.tsx' },
  'clause-trail': { label: 'Argue with a proposed answer', source: 'components/case/ClauseTrail.tsx' },
  'badge-release': { label: 'Release a breaking change to a component', source: 'lib/badge-release.ts' },
  'screen-check': { label: 'Check a sample screen', source: 'components/case/ScreenCheck.tsx' },
  'checks-compare': { label: 'Same prompt, two agents (checks)' },
  'payment-lab': { label: 'Compare system checks with task requirements' },
  'contrast-checker': { label: 'Token contrast checker' },
  'tiered-spec': { label: 'Tiered spec loader' },
  'webgpu-check': { label: 'Does your browser have WebGPU?' },
  'playground-teaser': { label: 'Playground teaser' },
} as const;

export type DemoName = keyof typeof DEMOS;
