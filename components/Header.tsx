'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { site } from '@/lib/site';
import { track } from '@/lib/visits';
import ThemeToggle from './ThemeToggle';
import { openSurface } from './ground/Ground';
import TrackLink from './TrackLink';
import { openPalette } from './CommandPalette';

const links = [{ href: '/work', label: 'Work' }, { href: '/about', label: 'About' }, { href: '/playground', label: 'Playground' }, { href: '/cv', label: 'CV' }, { href: '/hire', label: 'Contact' }];

/** My name, the light switch and one menu. Wide screens also show the pages people want most, because many arrive straight on a case study. */
export default function Header() {
  const path = usePathname(), menu = useRef<HTMLDialogElement>(null), list = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(false);
  const here = (href: string) => path === href ? 'page' : path.startsWith(`${href}/`) ? 'true' : undefined;
  const show = () => { menu.current?.showModal(); setOpen(true); point(list.current?.querySelector('[aria-current]') ?? null); track('menu_open'); };
  const close = () => menu.current?.close();
  useEffect(() => { menu.current?.close(); }, [path]);

  /* The yellow dot travels to the page you are about to open. */
  const point = (a: Element | null) => { const ul = list.current; if (!ul) return; if (!a) { ul.removeAttribute('data-at'); return; } ul.style.setProperty('--y', `${(a.closest('li') as HTMLElement).offsetTop + (a as HTMLElement).offsetHeight / 2}px`); ul.dataset.at = ''; };

  return (
    <header className="site-header">
      <div className="wrap">
        <Link className="brand" href="/">Sai Prakash</Link>
        <nav aria-label="Main" className="head-links">{[links[0], links[1], links[4]].map((l) => <Link key={l.href} href={l.href} aria-current={here(l.href)}>{l.label}</Link>)}</nav>
        <ThemeToggle />
        <button type="button" className="head-btn menu-btn" aria-label="Menu" aria-haspopup="dialog" aria-expanded={open} onClick={show}><i /><i /></button>
      </div>
      <noscript><style>{'.site-header .head-links{display:flex}.head-btn{display:none!important}'}</style></noscript>
      <dialog className="menu" ref={menu} aria-label="Menu" onClose={() => setOpen(false)} onClick={(e) => { if ((e.target as Element).closest('a')) close(); }}>
        <div className="wrap menu-top"><span className="brand">Sai Prakash</span><ThemeToggle /><button type="button" className="head-btn menu-btn" data-open="" aria-label="Close the menu" autoFocus onClick={close}><i /><i /></button></div>
        <nav aria-label="All pages" className="wrap">
          <ul ref={list} onPointerLeave={() => point(list.current?.querySelector('[aria-current]') ?? null)}>
            {links.map((l, i) => <li key={l.href} style={{ '--i': i } as React.CSSProperties}><Link href={l.href} aria-current={here(l.href)} onPointerEnter={(e) => point(e.currentTarget)} onPointerDown={(e) => point(e.currentTarget)} onFocus={(e) => point(e.currentTarget)}>{l.label}</Link></li>)}
          </ul>
          <p className="menu-more">
            <TrackLink href={`mailto:${site.email}`} event="cta_email" data={{ where: 'menu' }}>Email</TrackLink>
            <TrackLink href={site.linkedin} event="cta_linkedin" data={{ where: 'menu' }}>LinkedIn</TrackLink>
            <Link href="/writing">Writing</Link>
            <Link href="/eyes">Eye experiment</Link>
            <button type="button" onClick={() => { close(); openSurface(); }}>Change the surface</button>
            <button type="button" onClick={() => { close(); openPalette(); }}>Search</button>
          </p>
        </nav>
      </dialog>
    </header>
  );
}
