'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const links = [{ href: '/work', label: 'Work' }, { href: '/playground', label: 'Playground' }, { href: '/about', label: 'About' }, { href: '/cv', label: 'CV' }, { href: '/hire', label: 'Contact', main: true }];

export default function Header() {
  const path = usePathname();
  return (
    <header className="site-header">
      <div className="wrap">
        <Link className="brand" href="/">Sai Prakash</Link>
        <nav aria-label="Main"><ul>
          {links.map((l) => <li key={l.href}><Link href={l.href} className={l.main ? 'talk' : undefined} aria-current={path === l.href ? 'page' : path.startsWith(`${l.href}/`) ? 'true' : undefined}>{l.label}</Link></li>)}
        </ul></nav>
      </div>
    </header>
  );
}
