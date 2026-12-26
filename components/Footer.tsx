import Link from 'next/link';
import { getPosts, getWork } from '@/lib/content';
import { site } from '@/lib/site';
import TrackLink from './TrackLink';
import ThemeToggle from './ThemeToggle';
import CommandPalette from './CommandPalette';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <p className="footer-mail"><TrackLink href={`mailto:${site.email}`} event="cta_email" data={{ where: 'footer' }}>{site.email}</TrackLink></p>
        <ul className="footer-links">
          <li><Link href="/hire#time">Suggest a call</Link></li>
          <li><TrackLink download href="/Sai-Prakash-CV.pdf" event="cta_cv" data={{ where: 'footer' }}>Download my CV</TrackLink></li>
          <li><TrackLink href={site.linkedin} event="cta_linkedin" data={{ where: 'footer' }}>LinkedIn</TrackLink></li>
          <li><TrackLink href={site.github} event="cta_github" data={{ where: 'footer' }}>GitHub</TrackLink></li>
          <li><Link href="/writing">Writing</Link></li>
          <li><Link href="/system">Design system</Link></li>
          <li><Link href="/accessibility">Accessibility</Link></li>
          <li><Link href="/privacy">Privacy</Link></li>
        </ul>
        <div className="footer-tools">
          <CommandPalette cases={getWork().map((c) => ({ slug: c.slug, title: [c.title, c.headline].filter(Boolean).join(' · ') }))} hasPosts={getPosts().length > 0} />
          <ThemeToggle />
          <span>Views here are my own, not my employer’s.</span>
        </div>
      </div>
    </footer>
  );
}
