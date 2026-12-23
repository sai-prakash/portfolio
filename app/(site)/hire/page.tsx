import type { Metadata } from 'next';
import Link from 'next/link';
import { site } from '@/lib/site';
import TrackLink from '@/components/TrackLink';
import AskButton from '@/components/AskButton';
import TimeOverlap from '@/components/TimeOverlap';
import ProjectList from '@/components/WorkIndex';
import { getWork } from '@/lib/content';

export const metadata: Metadata = {
  title: 'Hiring Sai Prakash: Staff Design Engineer',
  description: 'The two-minute summary for recruiters and hiring managers: roles Sai Prakash fits, what he has shipped, how he works, and how to reach him.',
  alternates: { canonical: '/hire' },
};

export default function Hire() {
  return (
    <div className="wrap section">
      <h1 style={{ fontSize: 'var(--fs-hero)', letterSpacing: '-0.03em', maxWidth: '14ch' }}>Staff Design Engineer</h1>
      <p className="lede" style={{ marginTop: '1rem' }}>I work on two sides of AI products. I design how specialists check model output, and I build tools that help teams check the interfaces their agents generate.</p>
      <div className="row" style={{ marginTop: '1.2rem' }}>
        <TrackLink className="btn" href={`mailto:${site.email}`} event="cta_email" data={{ where: 'hire-top' }}>Email {site.email}</TrackLink>
        <TrackLink className="btn ghost" href="/cv" event="cta_cv" data={{ where: 'hire-top' }}>One-page CV</TrackLink>
      </div>

      <h2 style={{marginTop:'3rem'}}>Selected work</h2>
      <ProjectList work={getWork().slice(0,4)}/>
      <h2 style={{marginTop:'3rem'}}>How I work across teams</h2>
      <p className="lede" style={{marginTop:'1rem'}}>I built the tools designers use to try internal models. Engineering took over the plugin codebase while I kept responsibility for how designers interpret its findings. <Link href="/work/designer-model-access">Read about the handover</Link>.</p>

      <h2 style={{ marginTop: '3.5rem' }}>Path</h2>
      <ol className="post-list" style={{ marginTop: '1.2rem' }} aria-label="Career, oldest first">
        <li><span className="small muted">11 years</span><div><h3>SAP</h3><p>UI Developer, then Lead Product Designer, then Innovation Architect. Worked on SAP&apos;s living style guide; led design for mobile experience and Business Objects prototyping.</p></div></li>
        <li><span className="small muted">Corporate &amp; Investment Bank</span><div><h3>JPMorgan Chase, UX design and engineering</h3><p>Built a Figma-to-SALT pipeline that turns design files into design-system code.</p></div></li>
        <li><span className="small muted">Consumer &amp; Community Banking, 2026</span><div><h3>JPMorgan Chase, VP, design engineering</h3><p>Building documentation, tools and evaluations for coding agents using the Manhattan Design System.</p></div></li>
      </ol>

      <h2 style={{ marginTop: '3.5rem' }}>Facts</h2>
      <dl className="facts" style={{ maxWidth: '44rem', marginTop: '1.2rem' }}>
        <dt>Now</dt><dd>Vice President · Manhattan Design System, JPMorgan Chase, Bengaluru</dd>
        <dt>Education</dt><dd>M.Tech Software Engineering, BITS Pilani (2016); BCA, BIT Mesra (2012)</dd>
        <dt>Stack</dt><dd>TypeScript, React, Next.js, design tokens, MCP, LLM evaluation, WebGPU, accessibility (WCAG)</dd>
        <dt>Open to</dt><dd>Staff Design Engineer roles focused on AI products and design systems, in Europe and beyond</dd>
        {site.showRelocation && (<><dt>Can start</dt><dd>3 months after an offer</dd><dt>Work permit</dt><dd>Germany: qualifies for the EU Blue Card</dd></>)}
      </dl>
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
