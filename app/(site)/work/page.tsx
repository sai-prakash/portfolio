import type { Metadata } from 'next';
import { getWork } from '@/lib/content';
import ProjectList from '@/components/WorkIndex';
import { CaseCard } from '@/components/Cards';

export const metadata: Metadata = {
  title: 'Work: case studies in applied AI and design engineering',
  description: 'Case studies from Sai Prakash: LLM products in production at JPMorgan Chase, design systems that coding agents can read, and checks that grade AI-generated UI.',
  alternates: { canonical: '/work' },
};

export default function WorkIndex() {
  const work = getWork();
  return (
    <div className="wrap section">
      <h1 style={{ fontSize: 'var(--fs-hero)', letterSpacing: '-0.03em' }}>Work</h1>
      <p className="lede" style={{ marginTop: '1rem' }}>Four case studies about building and evaluating AI interfaces. The interactive examples use fictional data.</p>
      <h2 className="visually-hidden">Case studies</h2>
      <ProjectList work={work.slice(0,4)}/>
      <h2 style={{marginTop:'3rem'}}>Technical notes and experiments</h2>
      <div className="grid-2" style={{ marginTop: '1.4rem' }}>{work.slice(4).map((c) => <CaseCard key={c.slug} c={c} />)}</div>
    </div>
  );
}
