import { pageMetadata } from '@/lib/page-metadata';
import Link from 'next/link';
import { site } from '@/lib/site';
import TrackLink from '@/components/TrackLink';
import AskButton from '@/components/AskButton';
import TimeOverlap from '@/components/TimeOverlap';
import ProjectList from '@/components/WorkIndex';
import { getWork } from '@/lib/content';

export const metadata = pageMetadata(
  '/hire',
  'Hiring Sai Prakash: Staff Design Engineer',
  'Staff Design Engineer open to the UK and Germany. Review shipped AI tools, design system adoption and engineering work, or contact Sai.',
);

export default function Hire() {
  return (
    <div className="wrap section">
      <p className="eyeline">Sai Prakash · Bengaluru, India</p>
      <h1 className="h-big">Staff Design Engineer</h1>
      <p className="lede" style={{marginTop:'1rem'}}>I’m open to relocation to the UK or Germany for roles in design systems and applied AI. I work across user research, interaction design and production code.</p>
      <div className="row" style={{ marginTop: '1.2rem' }}>
        <TrackLink className="btn" href={`mailto:${site.email}`} event="cta_email" data={{ where: 'hire-top' }}>Email {site.email}</TrackLink>
        <TrackLink className="btn ghost" href="/cv" event="cta_cv" data={{ where: 'hire-top' }}>One-page CV</TrackLink>
      </div>

      <h2 style={{marginTop:'3rem'}}>Where I can help</h2>
      <dl className="facts" style={{ maxWidth: '48rem', marginTop: '1.2rem' }}>
        <dt>AI products</dt><dd>I built PromptForge, where people check an extracted value against its source. It cut processing from 90 minutes to 20 per document. I mentored two of its engineers. <Link href="/work/promptforge">Try the review flow</Link>.</dd>
        <dt>Design systems</dt><dd>I built a design linter that 1,000+ designers now use, and helped teams make it part of their final review. I also set the strategy for how coding agents read our design system. <Link href="/work/design-system-checks">See what the checks miss</Link>.</dd>
        <dt>Team ownership</dt><dd>I built the SDK, API and playground designers used to try internal models. When engineering took over the plugin code, I kept ownership of its research and interaction design. <Link href="/work/design-systems-for-agents#let-designers-try-the-model-themselves">Read about the handover</Link>.</dd>
      </dl>
      <h2 style={{marginTop:'3rem'}}>Selected work</h2>
      <ProjectList work={getWork().slice(0,4)}/>
      <h2 style={{ marginTop: '3rem' }}>Experience</h2>
      <p className="lede" style={{marginTop:'1rem'}}>I joined JPMorgan Chase in January 2023 as a Software Engineer III in Design &amp; AI Engineering. I now work on the Manhattan Design System as a Staff Design Engineer (Vice President). Before that I spent a decade at SAP Labs India, moving from front-end development into presales, prototyping and product design.</p>
      <div className="row"><a className="btn ghost" href="/Sai-Prakash-CV.pdf" download>Download CV (PDF)</a><Link href="/about">More about me</Link></div>
      <div className="card" style={{ marginTop: '1.2rem', maxWidth: '44rem' }}><TimeOverlap /></div>

      <section id="contact" style={{ marginTop: '3.5rem', scrollMarginTop: '90px' }} aria-labelledby="c-h">
        <h2 id="c-h">Get in touch</h2>
        <p className="lede" style={{ marginTop: '0.6rem' }}>Email is fastest. I reply within two working days.</p>
        <div className="row" style={{ marginTop: '1rem' }}>
          <TrackLink className="btn" href={`mailto:${site.email}?subject=${encodeURIComponent('Role at ')}`} event="cta_email" data={{ where: 'hire' }}>Email {site.email}</TrackLink>
          {site.calendar && <TrackLink className="btn ghost" href={site.calendar} event="cta_calendar" data={{ where: 'hire' }}>Book 30 minutes</TrackLink>}
          <TrackLink className="btn ghost" href={site.linkedin} event="cta_linkedin" data={{ where: 'hire' }}>LinkedIn</TrackLink>
          <AskButton className="btn ghost" label="Ask a question first" />
        </div>
      </section>
    </div>
  );
}
