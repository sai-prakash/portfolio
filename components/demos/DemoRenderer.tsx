'use client';
import dynamic from 'next/dynamic';
import { DEMOS, type DemoName } from './registry';
import ShowWork from '../work/ShowWork';
import type { Source } from '../work/source';

const map = {
  'workbench': dynamic(() => import('../case/Workbench')),
  'rep-day': dynamic(() => import('../case/RepDay')),
  'clause-trail': dynamic(() => import('../case/ClauseTrail')),
  'badge-release': dynamic(() => import('../case/BadgeRelease')),
  'delivery': dynamic(() => import('../case/Delivery')),
  'price-chart': dynamic(() => import('../case/PriceChart')),
  'tyre-search': dynamic(() => import('../case/TyreSearch')),
  'theme-release': dynamic(() => import('../case/ThemeRelease')),
  'prompt-test': dynamic(() => import('../case/PromptTest')),
  'screen-check': dynamic(() => import('../case/ScreenCheck')),
  'payment-lab': dynamic(() => import('./PaymentLab')),
  'checks-compare': dynamic(() => import('./ChecksCompare')),
  'contrast-checker': dynamic(() => import('./ContrastChecker')),
  'tiered-spec': dynamic(() => import('./TieredSpec')),
  'webgpu-check': dynamic(() => import('./WebGPUCheck')),
  'playground-teaser': dynamic(() => import('./PlaygroundTeaser')),
} satisfies Record<DemoName, unknown>;

export default function DemoRenderer({ name, caption, work }: { name: string; caption?: string; work?: Source }) {
  const Comp = map[name as DemoName];
  const label = DEMOS[name as DemoName]?.label;
  if (!Comp) return <p className="callout warn">Unknown demo “{name}”. Add it to components/demos/registry.ts.</p>;
  return (
    <figure className="demo" aria-label={label}>
      {work ? <ShowWork name={name} source={work}><Comp /></ShowWork> : <Comp />}
      {caption ? <figcaption className="demo-caption">{caption}</figcaption> : null}
    </figure>
  );
}
