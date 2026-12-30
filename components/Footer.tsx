import Link from 'next/link';
import { getPosts, getWork } from '@/lib/content';
import { site } from '@/lib/site';
import TrackLink from './TrackLink';
import { YourMarks } from './ground/Ground';
import CommandPalette from './CommandPalette';

/** Two levels: ways to reach me, then the small print. */
export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <YourMarks />
        <ul className="footer-links">
          <li><TrackLink href={`mailto:${site.email}`} event="cta_email" data={{ where: 'footer' }}>{site.email}</TrackLink></li>
          <li><TrackLink href={site.linkedin} event="cta_linkedin" data={{ where: 'footer' }}>LinkedIn</TrackLink></li>
          <li><TrackLink href={site.github} event="cta_github" data={{ where: 'footer' }}>GitHub</TrackLink></li>
        </ul>
        <ul className="footer-small">
          <li><Link href="/system">Design system</Link></li>
          <li><Link href="/accessibility">Accessibility</Link></li>
          <li><Link href="/privacy">Privacy</Link></li>
          <li>Views here are my own, not my employer’s.</li>
        </ul>
        <CommandPalette cases={getWork().map((c) => ({ slug: c.slug, title: [c.title, c.headline].filter(Boolean).join(' · ') }))} hasPosts={getPosts().length > 0} />
      </div>
    </footer>
  );
}
