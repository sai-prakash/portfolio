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

const art: Record<string, string> = {
  promptforge: 'promptforge',
  'design-system-checks': 'linter',
  'liquidity-co-pilot': 'short',
  'tyre-portal': 'tyres',
};

const studies = new Set(['design-systems-for-agents', 'price-dashboard']);
const notes = new Set(['ds-bench-de', 'this-site']);

export default function WorkPage() {
  const work = getWork();
  const sections = [
    { id: 'technical', title: 'Engineering studies', items: work.filter(c => studies.has(c.slug)) },
    { id: 'sap', title: 'More work at SAP', items: work.filter(c => !art[c.slug] && !studies.has(c.slug) && !notes.has(c.slug)) },
    { id: 'methods', title: 'Research and site notes', items: work.filter(c => notes.has(c.slug)) },
  ];

  return (
    <div className="wrap page-head page-end">
      <h1>Selected work</h1>
      <p>Short on time? Start with <Link href="/work/promptforge">PromptForge</Link>. The examples use made-up data.</p>
      <ol className="work-leads">
        {work.filter(c => art[c.slug]).map(c => (
          <li key={c.slug}><Link href={`/work/${c.slug}`}>
            <Sketch name={art[c.slug]} />
            <div>
              <h2>{c.slug === 'promptforge' ? 'PromptForge: AI answers from loan documents that people can check' : c.summary}</h2>
              {c.result && <p className="is-result">{c.slug === 'promptforge' ? 'Used by 15+ projects. Processing fell from about 90 to 20 minutes per document.' : c.result}</p>}
            </div>
          </Link></li>
        ))}
      </ol>
      {sections.map(({ id, title, items }) => items.length > 0 && (
        <section key={id} className="block" aria-labelledby={id}>
          <h2 id={id}>{title}</h2>
          <div style={{ marginTop: '1.4rem' }}><ProjectRows work={items} /></div>
        </section>
      ))}
    </div>
  );
}
