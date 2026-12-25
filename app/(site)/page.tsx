import TrackLink from '@/components/TrackLink';
import Link from 'next/link';
import ReviewSample from '@/components/ReviewSample';
import ShowWork from '@/components/work/ShowWork';
import { readSource } from '@/components/work/source';
import Sketch from '@/components/sketch/Sketch';
import AskHome from '@/components/ask/AskHome';
import Lesson from '@/components/ask/Lesson';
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
  { slug: 'design-system-checks', art: 'linter', name: 'Design system linter', role: 'Tooling and evaluation',
    title: 'How can a broken form pass every check?',
    detail: 'Over 1,000 designers have used my linter, and errors in the apps we checked fell from 137 to 39 on average. Then I removed the approval button from a form to see which rules noticed.' },
  { slug: 'tyre-portal', art: 'tyres', name: 'SAP dealer portal', role: 'Design and performance',
    title: 'They asked for a new look. The page needed less data.',
    detail: 'Dealers phoned in almost every tyre order. I traced the slow page to how it loaded its data, then redesigned ordering. Afterwards, dealers placed 3–5% of orders by phone.' },
  { slug: 'liquidity-co-pilot', art: 'short', name: 'Liquidity Co-Pilot', role: 'Research and interaction design',
    title: 'Which amendment changes the answer?',
    detail: 'I led research and interaction design for a banking assistant. See why our first two prototypes failed and how a specialist can challenge the answer.' },
  { slug: 'sap-field-sales', art: 'devices', name: 'SAP Field Sales', role: 'Mobile product design',
    title: 'A day that starts on a tablet and ends on a phone',
    detail: 'I led design through beta for a field sales app. A rep can finish a visit offline and see which reports are waiting to sync.' },
];

export default function Home() {
  return (
    <div className="wrap engineer">
      <AskHome blocks={blocks} starts={starts} groups={groups} intro={<>
        <h1>I design and build AI tools people can check<span data-dot-home="" /></h1>
        <p className="ask-role">I’m Sai Prakash, a Staff Design Engineer at JPMorgan Chase. My team cut document processing from 90 to 20 minutes. I’m open to UK and Germany roles.</p>
        <div className="actions proof-entry">
          <TrackLink className="btn" href="#review" event="try_review" data={{ where: 'intro' }}>Check an AI answer</TrackLink>
          <TrackLink href={`mailto:${site.email}`} event="cta_email" data={{ where: 'intro' }}>Email Sai</TrackLink>
        </div>
      </>} />
      <section className="eng-feature" aria-labelledby="feature-name">
        <ShowWork name="review" source={readSource('lib/review-example.ts', ['decisionRecord', 'advance'])}>
        <div className="eng-feature-top">
        <div>
          <p className="kicker" id="feature-name">Featured build · PromptForge</p>
          <h2>Would you trust this answer?</h2>
          <p>I designed PromptForge and wrote most of its code. Check the payment deadline against the agreement. Your correction becomes a test for the next model.</p>
          <dl className="outcomes">
            <div><dt>per document</dt><dd>90 to 20 minutes</dd></div>
            <div><dt>projects</dt><dd>15+</dd></div>
            <div><dt>estimated annual capacity value</dt><dd>$1.2M</dd></div>
          </dl>
          <div className="actions">
            <Link href="/work/promptforge#three-engineering-decisions">See the engineering decisions</Link>
          </div>
        </div>
        <div className="sample-frame" id="review" tabIndex={-1}>
          <p className="kicker">PromptForge · Fictional agreement</p>
          <ReviewSample />
        </div>
        </div>
        </ShowWork>
      </section>
      <section className="more-builds" aria-labelledby="selected">
        <h2 id="selected">Selected work</h2>
        <p>For a hands-on engineering example, <Link href="/work/price-dashboard#example">find a hidden drop in 100,000 prices</Link>.</p>
        {cases.map(c => (
          <Link className="project" key={c.slug} href={`/work/${c.slug}`}>
            <div className="project-art" aria-hidden="true"><Sketch name={c.art} /></div>
            <div>
              <p className="kicker">{c.name} · {c.role}</p>
              <h3>{c.title}</h3>
              <p>{c.detail}</p>
              <span>Read the case study</span>
            </div>
          </Link>
        ))}
      </section>
      <Lesson />
      <section className="home-end" aria-labelledby="talk">
        <h2 id="talk">Shall we talk?</h2>
        <p>Email <TrackLink href={`mailto:${site.email}`} event="cta_email" data={{ where: 'home-end' }}>{site.email}</TrackLink> or suggest a call.</p>
        <PickTime />
      </section>
    </div>
  );
}
