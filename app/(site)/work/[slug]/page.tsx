import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import '@/components/case/case.css';
import { getCase, getWork, stateLabel } from '@/lib/content';
import Mdx from '@/components/Mdx';
import Sketch from '@/components/sketch/Sketch';
import Tries, { hasTries } from '@/components/sketch/Tries';
import { DEMOS, type DemoName } from '@/components/demos/registry';
import DemoRenderer from '@/components/demos/DemoRenderer';
import { workFor } from '@/components/work/source';
import Fold from '@/components/Fold';
import Film from '@/components/film/Film';
import { FILMS } from '@/components/film/films';
import TrackLink from '@/components/TrackLink';
import JsonLd from '@/components/JsonLd';
import Plate from '@/components/Plate';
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


/** What the working example asks you to do. */
const TRY: Record<string, string> = {
  'golden-datasets': 'Check the payment term',
  'design-system-checks': 'One screen, seen from four places',
  'tyre-portal': 'Find a tyre, twice',
  'fuel-delivery': 'Settle one delivery from five phones',
  'price-dashboard': 'Find the missing drop',
};

/** Lead cases tell the problem and the result first. The engineering between these two headings opens on request. */
const FOLDS: Record<string, { id: string; film: string; title: string; note: string; from: string; to?: string }> = {
  'golden-datasets': { id: 'pf-build', film: 'pf-film', title: 'How I built the review system', note: 'Workflow, prompt tests, engineering decisions and page retries', from: '## The path of one document', to: '## What changed for the teams' },
  'fuel-delivery': { id: 'fuel-build', film: '', title: 'How I built the example', note: 'One list of events, the code, and what a real one would still need', from: '## How the example works', to: '## How far it got' },
  'design-system-checks': { id: 'check-build', film: 'check-film', title: 'How I built it', note: 'The fixer, what a score can’t see, three decisions and the tests', from: '## How a finding becomes a fix' },
};
function split(body: string, fold?: { from: string; to?: string }) {
  const start = fold ? body.indexOf(fold.from) : -1;
  if (!fold || start < 0) return { story: body, build: '' };
  const end = fold.to ? body.indexOf(fold.to) : body.length;
  return { story: body.slice(0, start) + body.slice(end), build: body.slice(start, end) };
}

export default async function CasePage({ params }: { params: Promise<{ slug: string }> }) {
  const c = getCase((await params).slug);
  if (!c) notFound();
  const all = getWork();
  const demo = DEMOS[c.hero as DemoName];
  const revision = process.env.VERCEL_GIT_COMMIT_SHA || 'main';
  const source = demo && 'source' in demo ? demo.source : '';
  const work = workFor(c.hero);
  // ds-bench has no results yet, so nobody is sent there as the next project.
  const onward = all.filter((w) => w.slug !== 'ds-bench-de' || w.slug === c.slug);
  const next = onward[(onward.findIndex((w) => w.slug === c.slug) + 1) % onward.length];
  const { story, build } = split(c.body, FOLDS[c.slug]);
  return (
    <article>
      <header className="wrap page-head case-head">
        <div>
          <h1>{c.headline || c.title}</h1>
          <p>{c.description}</p>
        </div>
        <Plate slug={c.slug} sizes="(max-width: 820px) 192px, 336px" />
        <dl className="case-facts">
          {c.result && <div className="is-result"><dt>Result</dt><dd>{c.result}</dd></div>}
          {c.role && <div><dt>My part</dt><dd>{c.role}</dd></div>}
          <div><dt>Where</dt><dd>{c.org}{c.team && `, team of ${parseInt(c.team, 10)}`}</dd></div>
          <div><dt>When</dt><dd>{c.period}. {stateLabel[c.state]}{c.status === 'draft' ? ' (draft page)' : ''}</dd></div>
        </dl>
        {c.slug in FILMS && !build && <Film name={c.slug} />}
        {hasTries(c.art) && <Tries name={c.art} />}
      </header>
      {c.hero && (
        <section id={c.hero === 'badge-release' ? 'release' : 'example'} className="wrap case-hero" aria-labelledby="try">
          <h2 id="try">{TRY[c.slug] ?? 'Try it'}</h2>
          <p>{c.heroCaption}</p>
          <DemoRenderer name={c.hero} work={work} />
          {source && !work && <p className="case-code"><a href={`${site.github}/portfolio/blob/${revision}/${source}`}>Read the code for this example</a></p>}
        </section>
      )}
      {c.art && !hasTries(c.art) && !c.hero && <div className="wrap"><div className="case-sketch"><Sketch name={c.art} /></div></div>}
      <div className="wrap case-body">
        <Mdx source={story} />
        {build && <Fold id={FOLDS[c.slug].id} title={FOLDS[c.slug].title} note={FOLDS[c.slug].note}><Mdx source={build} /></Fold>}
        {build && c.slug in FILMS && <Fold id={FOLDS[c.slug].film} title="Watch the walkthrough" note="30 seconds"><Film name={c.slug} /></Fold>}
      </div>
      <section className="wrap case-talk" aria-labelledby="talk">
        <h2 id="talk">Working on something similar?</h2>
        <div className="row" style={{ marginTop: '1.25rem' }}>
          <TrackLink className="btn" href={`mailto:${site.email}?subject=${encodeURIComponent('A conversation about ' + c.title)}`} event="cta_email" data={{ where: c.slug }}>Email Sai</TrackLink>
          <Link className="btn ghost" href="/hire#time">Suggest a call</Link>
          <Link href="/#job">Check me against your job</Link>
        </div>
      </section>
      <div className="wrap"><nav className="case-next" aria-label="Next project">
        <p>Next</p>
        <Link href={`/work/${next.slug}`}>{next.summary}</Link>
      </nav></div>
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'CreativeWork', name: c.title, headline: c.headline, description: c.description, author: { '@type': 'Person', name: site.name, url: site.url }, url: `${site.url}/work/${c.slug}` }} />
    </article>
  );
}
