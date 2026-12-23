import type { Metadata } from 'next';
import Link from 'next/link';
import { getWork, stateLabel, type CaseStudy } from '@/lib/content';
import { DocumentArt, RulesArt } from '@/components/StudyArt';
import { TrailArt } from '@/components/case/Art';
import '@/components/case/case.css';

export const metadata: Metadata = {
  title: 'Work: case studies in applied AI and design engineering',
  description: 'Case studies from Sai Prakash: AI review tools at JPMorgan Chase, checks for generated interfaces and design systems that coding agents can read.',
  alternates: { canonical: '/work' },
};

const art: Record<string, () => React.ReactNode> = { promptforge: DocumentArt, 'design-system-checks': RulesArt, 'liquidity-co-pilot': TrailArt };

function Lead({ c }: { c: CaseStudy }) {
  const Art = art[c.slug];
  return (
    <li className="work-lead">
      <Link href={`/work/${c.slug}`}>
        <span className="work-art"><Art /></span>
        <span className="work-copy">
          <span className="work-name">{c.title} · {stateLabel[c.state]}</span>
          <strong>{c.headline}</strong>
          <span>{c.description}</span>
          <em>Read and try it</em>
        </span>
      </Link>
    </li>
  );
}

export default function WorkPage() {
  const work = getWork();
  const lead = work.filter((c) => art[c.slug]);
  const rest = work.filter((c) => !art[c.slug]);
  return (
    <div className="wrap section">
      <h1 style={{ fontSize: 'var(--fs-hero)', letterSpacing: '-0.03em' }}>Work</h1>
      <p className="lede" style={{ marginTop: '1rem' }}>Three case studies, each with something to try. Product screens are recreated with sample data, because the real ones belong to the bank.</p>
      <h2 className="visually-hidden">Case studies</h2>
      <ol className="work-leads">{lead.map((c) => <Lead key={c.slug} c={c} />)}</ol>
      <h2 style={{ marginTop: 'clamp(3rem, 7vw, 5rem)' }}>Also</h2>
      <ul className="work-rest">
        {rest.map((c) => <li key={c.slug}><Link href={`/work/${c.slug}`}><strong>{c.headline}</strong></Link><span>{c.title} · {stateLabel[c.state]}</span><p>{c.description}</p></li>)}
      </ul>
    </div>
  );
}
