import Link from 'next/link';
import PickTime from '@/components/ask/PickTime';
import MyStory from '@/components/story/MyStory';
import { plateOf } from '@/lib/plates';
import { QUOTES } from '@/lib/quotes';
import { site } from '@/lib/site';
import '@/app/(site)/engineering.css';
import Break from './Break';
import JobCheck from './JobCheck';

const projects = [
  { slug: 'golden-datasets', name: 'Golden datasets for AI', where: 'JPMorgan Chase', result: 'From 90 minutes to 20 per document', say: 'People check the AI’s answer against the page before anyone relies on it. I designed the tool and wrote most of its code.' },
  { slug: 'design-system-checks', name: 'Design system compliance', where: 'JPMorgan Chase', result: 'Over 1,000 designers have used the Figma plugin', say: 'Designers, developers and AI agents get the same score and the same list. I designed and built the tool.' },
  { slug: 'tyre-portal', name: 'SAP dealer portal', where: 'SAP Labs India', result: 'Phone orders went from almost all to 3–5%', say: 'They asked for a new look. I found that the page needed less data, and redesigned how dealers order.' },
];

/** Who I am, what I did, then a way to check me. */
export default function Home() {
  return (
    <div className="wrap engineer">
      <Break story={<MyStory as="link" />}>
        <p>Staff Design Engineer at JPMorgan Chase</p>
        <h1>I design and build<br />AI tools people<br />can check<i aria-hidden="true">.</i></h1>
      </Break>
      <section className="covers" id="work" aria-labelledby="selected">
        <h2 id="selected">Three projects</h2>
        <ol>{projects.map((p) => (
          <li key={p.slug}><Link href={`/work/${p.slug}`}>
            <img className="etching" src={plateOf(p.slug)} alt="" width="1280" height="1600" loading="lazy" />
            <div>
              <p className="cover-where">{p.where}</p>
              <h3>{p.name}</h3>
              <p className="cover-result">{p.result}</p>
              <p>{p.say}</p>
            </div>
          </Link></li>
        ))}</ol>
        <p className="covers-more">Also: <Link href="/work/liquidity-co-pilot">Liquidity Co-Pilot, from 218 minutes to 37 for one loan facility</Link> <Link href="/work">See all my work</Link></p>
      </section>
      <JobCheck />
      <figure className="quote home-quote"><blockquote>“{QUOTES[0].text}”</blockquote><figcaption>{QUOTES[0].who}. <Link href="/about#said">What others say</Link></figcaption></figure>
      <section className="home-end" aria-labelledby="talk">
        <h2 id="talk">Shall we talk?</h2>
        <PickTime />
        <div className="row"><a className="btn" href={`mailto:${site.email}`}>Email me</a><a className="btn ghost" href="/Sai-Prakash-CV.pdf" download>Download my CV</a><Link href="/ask">Ask my work a question</Link></div>
      </section>
    </div>
  );
}
