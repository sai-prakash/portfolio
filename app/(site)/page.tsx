import Link from 'next/link';
import ReviewSample from '@/components/ReviewSample';
import Sketch from '@/components/sketch/Sketch';
import AskHome from '@/components/ask/AskHome';
import PickTime from '@/components/ask/PickTime';
import { sentences, type Passage } from '@/lib/ask/find';
import { STARTS } from '@/lib/ask/starts';
import { pageOf, placeOf } from '@/lib/ask/places';
import index from '@/public/search-index.json';
import { site } from '@/lib/site';
import './engineering.css';

const passages = index as Passage[];
/* Only the length of each sentence and where it belongs. The words load when someone starts to read. */
const blocks = passages.flatMap((p, n) => sentences(p.text).map((s) => [s.length, n] as [number, number]));
const said = passages.flatMap((p) => sentences(p.text));
const starts = STARTS.map((s) => said.indexOf(s));
const groups = passages.map((p) => ({ place: placeOf(p), page: pageOf(p) }));

const cases = [
  { slug: 'design-system-checks', art: 'linter', name: 'Design system compliance', title: 'Designers and developers had different lists. Now they share one.', result: 'Over 1,000 designers have used the Figma plugin.' },
  { slug: 'tyre-portal', art: 'tyres', name: 'SAP dealer portal', title: 'They asked for a new look. The page needed less data.', result: 'Phone orders went from almost all to 3–5%.' },
  { slug: 'liquidity-co-pilot', art: 'short', name: 'Liquidity Co-Pilot', title: 'Which amendment changes the answer?', result: 'One loan facility went from 218 minutes to 37.' },
];

export default function Home() {
  return (
    <div className="wrap engineer">
      <AskHome blocks={blocks} starts={starts} groups={groups} intro={<>
        <h1>I design AI tools, and I write the code that runs them<span data-dot-home="" /></h1>
        <p className="ask-role">I’m Sai Prakash, a Staff Design Engineer at JPMorgan Chase. One of my tools cut a <span style={{ whiteSpace: 'nowrap' }}>90-minute</span> job to 20. I’m open to moving to the UK or Germany.</p>
      </>} />
      <section className="eng-feature" aria-labelledby="feature-name">
        <div className="eng-feature-top">
          <div>
            <p className="kicker" id="feature-name">Golden datasets for AI, at JPMorgan Chase</p>
            <h2>Would you trust this answer?</h2>
            <p>The AI says 60 days. Check it against the page, the way a reviewer does. Checked answers become the golden dataset that other AI is tested on. I designed this tool and wrote most of its code.</p>
            <dl className="outcomes">
              <div><dt>for each document</dt><dd>90 to 20 min</dd></div>
              <div><dt>GenAI projects</dt><dd>15+</dd></div>
            </dl>
            <div className="actions"><Link href="/work/golden-datasets">See how I built it</Link></div>
          </div>
          <div className="sample-frame" id="review" tabIndex={-1}>
            <ReviewSample />
            <p className="small muted">A made-up agreement.</p>
          </div>
        </div>
      </section>
      <section className="more-builds" aria-labelledby="selected">
        <h2 id="selected">More of my work</h2>
        <ul>{cases.map((c) => (
          <li key={c.slug}><Link className="project" href={`/work/${c.slug}`}>
            <div className="project-art" aria-hidden="true"><Sketch name={c.art} /></div>
            <h3>{c.title}</h3>
            <p>{c.result}</p>
            <p className="kicker">{c.name}</p>
          </Link></li>
        ))}</ul>
        <p><Link href="/work">See all my work</Link></p>
      </section>
      <section className="home-end" aria-labelledby="talk">
        <h2 id="talk">Shall we talk?</h2>
        <PickTime />
        <div className="row"><a className="btn" href={`mailto:${site.email}`}>Email me</a><a className="btn ghost" href="/Sai-Prakash-CV.pdf" download>Download my CV</a></div>
      </section>
    </div>
  );
}
