import { pageMetadata } from '@/lib/page-metadata';
import Link from 'next/link';
import { site } from '@/lib/site';
import TrackLink from '@/components/TrackLink';
import AskButton from '@/components/AskButton';
import TimeOverlap from '@/components/TimeOverlap';
import '@/components/case/case.css';

export const metadata = pageMetadata(
  '/hire',
  'Contact Sai Prakash: Staff Design Engineer',
  'Staff Design Engineer in Bengaluru, ready to move to the UK or Germany. How to reach Sai, what he can help with and when he is online.',
);

export default function Hire() {
  return (
    <div className="wrap page-head page-end">
      <h1>Talk to me about a role</h1>
      <p>I want to work as a Staff Design Engineer on AI products or design systems. I live in Bengaluru and I’m ready to move to the UK or Germany.</p>
      <div className="row" id="contact" style={{ marginTop: '2rem' }}>
        <TrackLink className="btn" href={`mailto:${site.email}?subject=${encodeURIComponent('Role at ')}`} event="cta_email" data={{ where: 'hire-top' }}>Email {site.email}</TrackLink>
        <TrackLink className="btn ghost" href="/cv" event="cta_cv" data={{ where: 'hire-top' }}>Read my CV</TrackLink>
        {site.calendar && <TrackLink className="btn ghost" href={site.calendar} event="cta_calendar" data={{ where: 'hire' }}>Book 30 minutes</TrackLink>}
        <TrackLink className="btn ghost" href={site.linkedin} event="cta_linkedin" data={{ where: 'hire' }}>LinkedIn</TrackLink>
      </div>

      <section className="block" aria-labelledby="help">
        <h2 id="help">What I can do for you</h2>
        <dl className="pairs">
          <div><dt>AI products</dt><dd>I built the review workflow in <Link href="/work/promptforge">PromptForge</Link>. Teams can trace errors to the source and use corrected answers to test other systems. Processing fell from about 90 to 20 minutes per document.</dd></div>
          <div><dt>Design systems</dt><dd>Get a system used, by people and by AI tools. <Link href="/work/design-system-checks">My linter</Link> started at a hackathon, and more than 1,000 designers have used it.</dd></div>
          <div><dt>Teams</dt><dd>Start something, then hand it over well. I mentored two engineers on PromptForge, and I <Link href="/work/design-systems-for-agents#let-designers-try-the-model-themselves">passed our plugin’s code to engineering</Link> while keeping its research and design.</dd></div>
        </dl>
      </section>

      <section className="block" aria-labelledby="when">
        <h2 id="when">When we could talk</h2>
        <div style={{ marginTop: '1.4rem', maxWidth: '44rem' }}><TimeOverlap /></div>
        <p style={{ marginTop: '1.6rem' }}><AskButton className="btn ghost" label="Ask this site a question about me" /></p>
      </section>
    </div>
  );
}
