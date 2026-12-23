// Metadata only (no React imports) so Keystatic's config can list demos.
// To add a demo: build it in components/demos/, add it here, and map it in DemoRenderer.tsx.
export const DEMOS = {
  'workbench': { label: 'Review a fictional agreement' },
  'clause-trail': { label: 'Argue with a proposed answer' },
  'badge-release': { label: 'Release a breaking change to a component' },
  'screen-check': { label: 'Check a sample screen' },
  'checks-compare': { label: 'Same prompt, two agents (checks)' },
  'evidence-choices': { label: 'Compare evidence layouts' },
  'payment-lab': { label: 'Compare system checks with task requirements' },
  'contrast-checker': { label: 'Token contrast checker' },
  'tiered-spec': { label: 'Tiered spec loader' },
  'webgpu-check': { label: 'Does your browser have WebGPU?' },
  'playground-teaser': { label: 'Playground teaser' },
} as const;

export type DemoName = keyof typeof DEMOS;
