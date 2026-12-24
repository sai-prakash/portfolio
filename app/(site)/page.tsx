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
      <p className="home-who">I’m Sai Prakash, a Staff Design Engineer at JPMorgan Chase in Bengaluru. I build tools for people who verify AI answers. Open to moving to the UK or Germany. <Link href="/cv">Read my CV</Link></p>

      <section className="home-lead" aria-labelledby="lead">
        <h2 id="lead">A recurring review took 218 minutes. Now it takes 37.</h2>
        <p>I led research and interaction design for a banking assistant. When an agreement changes, specialists can trace the answer to the clause that applies.</p>
        <Evidence />
        <noscript><p>The 2021 amendment replaces the original notice period of 15 business days with 10 business days.</p></noscript>
        <p className="home-note">Illustrated with a fictional agreement. <Link href="/work/liquidity-co-pilot">Read how it took three tries</Link></p>
      </section>

      <section className="home-more" aria-labelledby="more">
        <h2 id="more" className="visually-hidden">More work</h2>
        <ProjectRows work={others.flatMap((s) => work.find((c) => c.slug === s) ?? [])} />
      </section>

      <figure className="quote"><blockquote>“{QUOTES[0].text}”</blockquote><figcaption>{QUOTES[0].who}</figcaption></figure>
    </div>
  );
}
