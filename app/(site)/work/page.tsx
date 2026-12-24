import { pageMetadata } from '@/lib/page-metadata';
import Link from 'next/link';
import { getWork } from '@/lib/content';
import ProjectRows from '@/components/ProjectRows';
import Sketch from '@/components/sketch/Sketch';
import '@/components/case/case.css';

export const metadata = pageMetadata(
  '/work',
  'Work: case studies in applied AI and design engineering',
  'Case studies from Sai Prakash: AI review tools at JPMorgan Chase, a design system linter, and a mobile app for field sales at SAP.',
);

/** The sketch that stands for each lead project: the version that worked. */
const art: Record<string, string> = { 'liquidity-co-pilot': 'short', promptforge: 'promptforge', 'design-system-checks': 'linter', 'sap-field-sales': 'devices', 'price-dashboard': 'prices', 'fuel-delivery': 'delivery', 'tyre-portal': 'tyres', 'theme-manager': 'themes', 'story-library': 'library' };

export default function WorkPage() {
  const work = getWork();
  return (
    <div className="wrap page-head page-end">
      <h1>Work</h1>
      <p>Explore the tools I built and the interactions I designed. The examples use fictional data and reconstructed screens.</p>
      <ol className="work-leads">
        {work.filter((c) => art[c.slug]).map((c) => (
          <li key={c.slug}><Link href={`/work/${c.slug}`}>
            <Sketch name={art[c.slug]} />
            <div><h2>{c.slug === 'promptforge' ? 'PromptForge' : c.summary}</h2><p>{c.description}</p>{c.result && <p className="is-result">{c.result}</p>}</div>
          </Link></li>
        ))}
      </ol>
      <section className="block" aria-labelledby="rest">
        <h2 id="rest">For the people who build design systems</h2>
        <div style={{ marginTop: '1.4rem' }}><ProjectRows work={work.filter((c) => !art[c.slug])} /></div>
      </section>
    </div>
  );
}
