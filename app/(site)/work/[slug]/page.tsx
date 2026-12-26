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
  const demo = DEMOS[c.hero as DemoName];
  const revision = process.env.VERCEL_GIT_COMMIT_SHA || 'main';
  const source = demo && 'source' in demo ? demo.source : '';
  const work = workFor(c.hero);
  // ds-bench has no results yet, so nobody is sent there as the next project.
  const onward = all.filter((w) => w.slug !== 'ds-bench-de' || w.slug === c.slug);
  const next = onward[(onward.findIndex((w) => w.slug === c.slug) + 1) % onward.length];
  const check = c.slug === 'design-system-checks';
  const earlyDemo = c.slug === 'golden-datasets' || c.slug === 'price-dashboard' || check;
  const cut = c.body.indexOf('## How a finding becomes a fix');
  const facts = (
        <dl className="case-facts">
          {c.role && <div><dt>My part</dt><dd>{c.role}</dd></div>}
          <div><dt>Where</dt><dd>{c.org}{c.team && `, team of ${parseInt(c.team, 10)}`}</dd></div>
          <div><dt>When</dt><dd>{c.period}. {stateLabel[c.state]}{c.status === 'draft' ? ' (draft page)' : ''}</dd></div>
          {c.result && <div className="is-result"><dt>Result</dt><dd>{c.result}</dd></div>}
        </dl>
  );
  return (
    <article className={earlyDemo ? 'early-demo' : undefined}>
      <header className="wrap page-head">
        <h1>{c.headline || c.title}</h1>
        <p>{c.description}</p>
        {earlyDemo ? <p className="case-byline">{c.org} · {c.period} · {c.slug === 'golden-datasets' ? '15+ GenAI projects · 90 to 20 min per document' : check ? '1,000+ designers have used the Figma plugin' : 'New experiment'}</p> : facts}
        {c.slug !== 'golden-datasets' && !check && c.slug in FILMS && <Film name={c.slug} />}
        {c.slug === 'golden-datasets' && (
          <nav aria-label="Inside this case study" className="pf-jumps">
            <a href="#example">Review the PDF</a>
            <a href="#three-engineering-decisions">Engineering decisions</a>
            <a href="#pf-film">Watch the film</a>
          </nav>
        )}
        {check && (
          <nav aria-label="Inside this case study" className="pf-jumps">
            <a href="#what-changed">What changed</a>
            <a href="#check-build">How I built it</a>
            <a href="#check-film">Watch the film</a>
          </nav>
        )}
        {hasTries(c.art) && <Tries name={c.art} />}
      </header>
      {c.hero && (
        <section id={c.hero === 'badge-release' ? 'release' : 'example'} className="wrap case-hero" aria-labelledby="try">
          <h2 id="try">{c.slug === 'golden-datasets' ? 'Check the payment term' : c.slug === 'price-dashboard' ? 'Find the missing drop' : check ? 'One screen, seen from four places' : 'Try it'}</h2>
          <p>{c.heroCaption}</p>
          <DemoRenderer name={c.hero} work={work} />
          {source && !work && <p className="case-code"><a href={`${site.github}/portfolio/blob/${revision}/${source}`}>Read the code for this example</a></p>}
        </section>
      )}
      {earlyDemo && <div className="wrap">{facts}</div>}
      {c.art && !hasTries(c.art) && !c.hero && <div className="wrap"><div className="case-sketch"><Sketch name={c.art} /></div></div>}
      <div className="wrap case-body">{c.slug === 'golden-datasets' && c.body.includes('## What changed for the teams') ? <>
        <Mdx source={c.body.slice(c.body.indexOf('## What changed for the teams'))} />
        <Fold id="pf-build" title="How I built the review system" note="Workflow, architecture, prompt tests and page retries">
          <Mdx source={c.body.slice(0, c.body.indexOf('## What changed for the teams'))} />
        </Fold>
        <Fold id="pf-film" title="Watch the walkthrough" note="30 seconds"><Film name="golden-datasets" /></Fold>
      </> : check && cut > 0 ? <>
        <Mdx source={c.body.slice(0, cut)} />
        <Fold id="check-build" title="How I built it" note="The fixer, what a score can’t see, three decisions and the tests">
          <Mdx source={c.body.slice(cut)} />
        </Fold>
        <Fold id="check-film" title="Watch the walkthrough" note="30 seconds"><Film name={c.slug} /></Fold>
      </> : <Mdx source={c.body} />}</div>
      <section className="wrap case-talk" aria-labelledby="talk">
        <h2 id="talk">Working on something similar?</h2>
        <div className="row" style={{ marginTop: '1.25rem' }}>
          <TrackLink className="btn" href={`mailto:${site.email}?subject=${encodeURIComponent('A conversation about ' + c.title)}`} event="cta_email" data={{ where: c.slug }}>Email Sai</TrackLink>
          <Link className="btn ghost" href="/hire#time">Suggest a call</Link>
          <Link href="/cv">Read my CV</Link>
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
