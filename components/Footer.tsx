import Link from 'next/link';
import { site } from '@/lib/site';
import TrackLink from './TrackLink';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-cta">
        <h2>Let’s talk about your team.</h2>
        <p style={{ marginTop: '1rem', maxWidth: '36rem' }}>
          I’m based in Bengaluru and open to relocation to the UK or Germany for design engineering roles.
        </p>
        <div className="row" style={{ marginTop: '1.5rem' }}>
          <TrackLink className="btn" href={`mailto:${site.email}`} event="cta_email" data={{ where: 'footer' }}>Email {site.email}</TrackLink>
          <TrackLink className="btn ghost" href={site.linkedin} event="cta_linkedin" data={{ where: 'footer' }}>LinkedIn</TrackLink>
          <TrackLink className="btn ghost" href={site.github} event="cta_github" data={{ where: 'footer' }}>GitHub</TrackLink>
        </div>
        </div>
        <ul className="footer-links">
          <li><Link href="/hire">Hiring summary</Link></li>
          <li><Link href="/cv">CV</Link></li>
          <li><Link href="/system">Design system</Link></li>
          <li><Link href="/accessibility">Accessibility</Link></li>
          <li><Link href="/work">Work</Link></li>
          <li><Link href="/playground">Playground</Link></li>
          <li><Link href="/feed.xml">RSS</Link></li>
          <li><Link href="/llms.txt">llms.txt for AI agents</Link></li>
          <li>Views here are my own, not my employer&apos;s.</li>
        </ul>
      </div>
    </footer>
  );
}
