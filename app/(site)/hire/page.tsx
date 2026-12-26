import { pageMetadata } from '@/lib/page-metadata';
import Link from 'next/link';
import { site } from '@/lib/site';
import TrackLink from '@/components/TrackLink';
import PickTime from '@/components/ask/PickTime';
import '@/components/case/case.css';

export const metadata = pageMetadata(
  '/hire',
  'Contact Sai Prakash: Staff Design Engineer',
  'Email Sai or suggest a call about a design engineering role in applied AI or design systems in the EU, UK or Dubai.',
);

export default function Hire() {
  return (
    <div className="wrap page-head page-end">
      <h1>Talk to me about a role</h1>
      <p>I’m looking for Staff Design Engineer roles in AI products or design systems. I’m based in Bengaluru and open to relocating to the EU, UK or Dubai. I could start about three months after an offer.</p>
      <div className="row" id="contact" style={{ marginTop: '1.5rem' }}>
        <TrackLink className="btn" href={`mailto:${site.email}?subject=Design%20engineering%20role`} event="cta_email" data={{ where: 'hire-top' }}>Email {site.email}</TrackLink>
        <TrackLink className="btn ghost" download href="/Sai-Prakash-CV.pdf" event="cta_cv" data={{ where: 'hire-top' }}>Download CV (PDF)</TrackLink>
      </div>
      <section id="time" aria-labelledby="when" style={{ marginTop: '2.25rem', maxWidth: '40rem', scrollMarginTop: '6rem' }}>
        <h2 id="when">Suggest a call</h2>
        <PickTime />
      </section>
      <div className="row" style={{ marginTop: '2rem' }}>
        <Link href="/work">Selected work</Link>
        <Link href="/cv">Read my CV</Link>
        <TrackLink href={site.linkedin} event="cta_linkedin" data={{ where: 'hire' }}>LinkedIn</TrackLink>
      </div>
    </div>
  );
}
