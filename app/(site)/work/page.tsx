import { pageMetadata } from '@/lib/page-metadata';
import Link from 'next/link';
import { getWork } from '@/lib/content';
import ProjectRows from '@/components/ProjectRows';
import Sketch from '@/components/sketch/Sketch';
import '@/components/case/case.css';

export const metadata = pageMetadata(
  '/work',
  'Work: case studies in applied AI and design engineering',
  'Case studies from Sai Prakash: AI review tools at JPMorgan Chase, a design system compliance check, and a mobile app for field sales at SAP.',
);

const plates: Record<string,string> = { 'golden-datasets': 'agreement', 'design-system-checks': 'button', 'liquidity-co-pilot': 'amendments' };
const art: Record<string, string> = {
  'golden-datasets': 'golden-datasets',
  'design-system-checks': 'linter',
  'liquidity-co-pilot': 'short',
  'tyre-portal': 'tyres',
};

/** What someone can do on the page, so they know before they open it. */
const inside: Record<string, string> = {
  'golden-datasets': 'Check the highlighted clause and correct the payment term.',
  'design-system-checks': 'See one screen in four places, then break it without the check noticing.',
  'liquidity-co-pilot': 'Turn an amendment on and watch the answer change.',
  'tyre-portal': 'Search the slow version, then the fast one.',
};

const studies = new Set(['design-systems-for-agents', 'price-dashboard']);
const notes = new Set(['this-site']);
// Kept off this list until it has results to show. The page is still linked from the study it belongs to.
const waiting = new Set(['ds-bench-de']);

export default function WorkPage() {
  const work = getWork().filter(c => !waiting.has(c.slug));
  const sections = [
    { id: 'technical', title: 'Engineering studies', items: work.filter(c => studies.has(c.slug)) },
    { id: 'sap', title: 'More work at SAP', items: work.filter(c => !art[c.slug] && !studies.has(c.slug) && !notes.has(c.slug)) },
    { id: 'methods', title: 'How this site is made', items: work.filter(c => notes.has(c.slug)) },
  ];

  return (
    <div className="wrap page-head page-end">
      <h1>Selected work</h1>
      <p>Short on time? Start with <Link href="/work/golden-datasets">golden datasets for AI</Link>. The examples use made-up data.</p>
      <ol className="work-leads">
        {work.filter(c => art[c.slug]).map(c => (
          <li key={c.slug}><Link href={`/work/${c.slug}`}>
            {plates[c.slug] ? <img className="etching" src={'/plates/'+plates[c.slug]+'.webp'} alt="" /> : <Sketch name={art[c.slug]} />}
            <div>
              <h2>{c.summary}</h2>
              <p className="is-result">{c.slug === 'golden-datasets' ? 'Used by 15+ GenAI projects. A 90-minute job now takes about 20.' : c.result}</p>
              <dl><div><dt>My part</dt><dd>{c.role}</dd></div><div><dt>Try it</dt><dd>{inside[c.slug]}</dd></div></dl>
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
