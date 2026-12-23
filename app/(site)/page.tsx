import Link from 'next/link';
import { getWork } from '@/lib/content';
import { QUOTES } from '@/lib/quotes';
import Evidence from '@/components/sketch/Evidence';
import ProjectRows from '@/components/ProjectRows';

const others = ['promptforge', 'design-system-checks', 'sap-field-sales'];

export default function Home() {
  const work = getWork();
  return (
    <div className="wrap home">
      <h1>I make AI show its work.</h1>
      <p className="home-who">I’m Sai Prakash, a Staff Design Engineer at JPMorgan Chase in Bengaluru. I’m ready to move to the UK or Germany. <Link href="/cv">Read my CV</Link></p>

      <section className="home-lead" aria-labelledby="lead">
        <h2 id="lead">A review that took 218 minutes now takes 37.</h2>
        <p>Bank specialists check agreements that have been amended for years. I led research and interaction design, so every answer shows where it came from.</p>
        <Evidence />
        <p className="home-note">Rebuilt with a made-up agreement. <Link href="/work/liquidity-co-pilot">Read how it took three tries</Link></p>
      </section>

      <section className="home-more" aria-labelledby="more">
        <h2 id="more" className="visually-hidden">More work</h2>
        <ProjectRows work={others.flatMap((s) => work.find((c) => c.slug === s) ?? [])} />
      </section>

      <figure className="quote"><blockquote>“{QUOTES[0].text}”</blockquote><figcaption>{QUOTES[0].who}</figcaption></figure>
    </div>
  );
}
