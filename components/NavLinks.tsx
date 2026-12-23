'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function NavLinks({ links }: { links: { href: string; label: string }[] }) {
  const path = usePathname();
  return <ul className="nav">{links.map((l) => <li key={l.href}><Link href={l.href} aria-current={path === l.href ? 'page' : path.startsWith(`${l.href}/`) ? 'true' : undefined}>{l.label}</Link></li>)}</ul>;
}
