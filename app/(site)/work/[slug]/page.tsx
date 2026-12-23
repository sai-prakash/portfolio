import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import GithubSlugger from 'github-slugger';
import { getCase, getWork, stateLabel } from '@/lib/content';
import Mdx from '@/components/Mdx';
import HireBox from '@/components/HireBox';
import DemoRenderer from '@/components/demos/DemoRenderer';
import JsonLd from '@/components/JsonLd';
import { site } from '@/lib/site';

export const dynamicParams = false;
export function generateStaticParams() {
  return getWork().map((w) => ({ slug: w.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const c = getCase((await params).slug);
  if (!c) return {};
  return {
    title: `${c.title}: ${c.headline}`,
    description: c.description,
    alternates: { canonical: `/work/${c.slug}` },
    openGraph: { type: 'article', title: c.headline || c.title, description: c.description, url: `/work/${c.slug}` },
    robots: c.status === 'draft' ? { index: false } : undefined,
  };
}


export default async function CasePage({ params }: { params: Promise<{ slug: string }> }) {
  const c = getCase((await params).slug);
  if (!c) notFound();
  const all = getWork();
  const next = all[(all.findIndex((w) => w.slug === c.slug) + 1) % all.length];
  const anchors = new GithubSlugger();
  const headings = [...c.body.matchAll(/^## (.+)$/gm)].map((m) => ({ title: m[1].trim(), id: anchors.slug(m[1].trim()) }));
  return (
    <article>
      <header className="wrap case-head">
        <p className="label"><Link href="/work">Work</Link> / {c.title}</p>
        <h1>{c.headline || c.title}</h1>
        <div className="case-intro">
          <p className="lede">{c.description}</p>
          <dl className="case-facts">
            {c.metric && (<><dt>Result</dt><dd>{c.metric} {c.metricLabel}</dd></>)}
            {c.role && (<><dt>My role</dt><dd>{c.role}</dd></>)}
            {c.team && (<><dt>Team</dt><dd>{c.team}</dd></>)}
            <dt>Where</dt><dd>{c.org}{c.period ? `, ${c.period}` : ''}</dd>
            <dt>State</dt><dd>{stateLabel[c.state]}{c.status === 'draft' ? ' (draft page)' : ''}</dd>
          </dl>
        </div>
      </header>
      {c.hero && <div id={c.hero === 'badge-release' ? 'release' : 'example'} className="wrap case-hero"><DemoRenderer name={c.hero} caption={c.heroCaption} /></div>}
      <div className="wrap case-body">
        <nav className="case-toc" aria-label="On this page">
          <p>On this page</p>
          <ol>{headings.map((h) => <li key={h.id}><a href={`#${h.id}`}>{h.title}</a></li>)}</ol>
        </nav>
        <Mdx source={c.body} />
      </div>
      <div className="wrap"><div className="case-next">
        <Link className="next-link" href={`/work/${next.slug}`}><span>Next: {next.title}</span><strong>{next.headline || next.title}</strong></Link>
        <aside aria-label="Contact"><HireBox where={`case:${c.slug}`} /></aside>
      </div></div>
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'CreativeWork', name: c.title, headline: c.headline, description: c.description, author: { '@type': 'Person', name: site.name, url: site.url }, url: `${site.url}/work/${c.slug}` }} />
    </article>
  );
}
