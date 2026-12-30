import Link from 'next/link';
import type { ReactNode } from 'react';
import { HERO } from '@/lib/hero-lab';
import '@/app/(site)/engineering.css';
import './lab.css';

/** Everything around the object. Both openings use this same frame, so a comparison is only about the object. */
export default function HeroFrame({ children }: { children: ReactNode }) {
  return (
    <div className="wrap engineer">
      <section className="hero lab-hero" aria-label="Who I am and what I build">
        <div className="lab-words">
          <p className="lab-who"><span>{HERO.name}, </span>{HERO.role}</p>
          <h1>{HERO.title}</h1>
          <p>{HERO.lede}</p>
          <div className="actions"><Link className="btn" href="/#work">Explore my work</Link><Link href="/cv">CV</Link><Link href="/hire">Contact</Link></div>
        </div>
        {children}
        <dl className="lab-proof">{HERO.proof.map(([n, what]) => <div key={n}><dt>{what}</dt><dd>{n}</dd></div>)}</dl>
      </section>
    </div>
  );
}
