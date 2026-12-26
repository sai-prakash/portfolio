import Link from 'next/link';
import ReviewSample from '@/components/ReviewSample';
import Sketch from '@/components/sketch/Sketch';
import AskHome from '@/components/ask/AskHome';
import PickTime from '@/components/ask/PickTime';
import { sentences, type Passage } from '@/lib/ask/find';
import { STARTS } from '@/lib/ask/starts';
import { pageOf, placeOf } from '@/lib/ask/places';
import index from '@/public/search-index.json';
import MyStory from '@/components/story/MyStory';
import { QUOTES } from '@/lib/quotes';
import { site } from '@/lib/site';
import '@/app/(site)/engineering.css';
import OpenMe from '@/components/open/OpenMe';
import XRay from '@/components/open/XRay';
import { spoken } from '@/lib/story';
import { source } from '@/lib/source';
import Paper, { type Row } from '@/components/paper/Paper';
import Kinetic from '@/components/kinetic/Kinetic';
import Slats, { type Side } from '@/components/slats/Slats';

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

const Says = () => <>
  <h1>I design AI tools, and I write the code that runs them</h1>
  <p>I’m Sai Prakash, a Staff Design Engineer at JPMorgan Chase. I’m open to moving to the EU, UK or Dubai.</p>
</>;

/* What the slats can turn to. The pictures are redrawn with made-up data. */
const sides: Side[] = [
  { id: 'me', name: 'Me', alt: 'An engraved portrait of Sai Prakash, printed on the slats of a paper blind', plate: '/plates/me.webp',
    body: <><p>I’m Sai Prakash, a Staff Design Engineer at JPMorgan Chase. I’m open to moving to the EU, UK or Dubai.</p><div className="actions"><a className="btn" href="#work">See my work</a><MyStory as="link" /></div></> },
  { id: 'ai-data', name: 'Check AI', alt: 'An engraving of a page from a made-up agreement. A marker pen has marked the words 30 days in yellow.', plate: '/plates/agreement.webp',
    body: <><p>The AI said 60 days. The page says 30. My tool took this job from 90 minutes to 20 for each document.</p><div className="actions"><a className="btn" href="#review">Check it yourself</a><Link href="/work/golden-datasets">How I built it</Link></div></> },
  { id: 'design-checks', name: 'Check design', alt: 'An engraving of a phone with a made-up payment screen. A yellow note says the button is 38 pixels tall and the rule says 44.', plate: '/plates/button.webp',
    body: <><p>One button breaks the rules. My check finds it and helps fix it. Over 1,000 designers have used the Figma plugin.</p><div className="actions"><Link className="btn" href="/work/design-system-checks">See the check</Link></div></> },
  { id: 'loans', name: 'Check loans', alt: 'An engraving of a made-up agreement and two amendments. The first amendment has a yellow line that says 10 business days.', plate: '/plates/amendments.webp',
    body: <><p>One loan, two amendments. I led the design of an assistant that shows which one counts. 218 minutes became 37.</p><div className="actions"><Link className="btn" href="/work/liquidity-co-pilot">See how it answers</Link></div></> },
];

const rows: Row[] = [
  { href: '/work/golden-datasets', name: 'Document review', result: '90 minutes to 20 for each document', art: '/paper/agreement', alt: 'A page from a made-up agreement. A marker pen has marked the words 30 days in yellow.' },
  { href: '/work/design-system-checks', name: 'Design system checks', result: 'Figma plugin: 1,000+ designers', art: '/paper/button', alt: 'A phone with a made-up payment screen. A yellow note says the button is 38 pixels tall and the rule says 44.' },
  { href: '/work/liquidity-co-pilot', name: 'Loan review', result: '218 minutes to 37 for one loan facility', art: '/paper/amendments', alt: 'A made-up agreement and two amendments. The first amendment has a yellow line that says 10 business days.' },
];

export type Look = 'calm' | 'open' | 'xray' | 'slats' | 'paper' | 'kinetic';
export default function Home({ look = 'calm' }: { look?: Look }) {
  return (
    <div className="wrap engineer">
      {look === 'kinetic' ? <Kinetic rows={rows} foot={<><p>Bengaluru. Open to moving to the EU, UK or Dubai.</p><MyStory as="link" /></>}><p className="paper-role">Staff Design Engineer at JPMorgan Chase</p><h1>I design and<br />build AI tools<br />people can check<i aria-hidden="true" /></h1></Kinetic> : look === 'paper' ? <Paper rows={rows} foot={<><p>Bengaluru. Open to moving to the EU, UK or Dubai.</p><MyStory as="link" /></>}><p className="paper-role">Staff Design Engineer at JPMorgan Chase</p><h1>I design and<br />build AI tools<br />people can check<i aria-hidden="true" /></h1></Paper> : look === 'slats' ? <Slats title={<h1>I design AI tools, and I write the code that runs them</h1>} sides={sides} /> : look === 'xray' ? <XRay words={spoken()} code={source()} says={<Says />}><MyStory as="link" /></XRay> : (
        <section className="hero" aria-label="Who I am">
          <div>
            <Says />
            <div className="actions"><a className="btn" href="#work">See my work</a>{look === 'calm' ? <Link href="/hire#time">Suggest a call</Link> : <MyStory as="link" />}</div>
          </div>
          {look === 'calm' ? <MyStory as="portrait" /> : <OpenMe words={spoken()} code={source()} />}
        </section>
      )}
      <section className="eng-feature" id="work" aria-labelledby="feature-name">
        <div className="eng-feature-top">
          <div>
            <p className="kicker" id="feature-name">Golden datasets for AI, at JPMorgan Chase</p>
            <h2>Would you trust this answer?</h2>
            <p>The AI says 60 days. Check it against the page before it joins a golden dataset. I designed this tool and wrote most of its code.</p>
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
      <figure className="quote home-quote"><blockquote>“{QUOTES[0].text}”</blockquote><figcaption>{QUOTES[0].who}. <Link href="/about#said">What others say</Link></figcaption></figure>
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
      <AskHome blocks={blocks} starts={starts} groups={groups} intro={<>
        <h2 className="ask-title" id="ask">Ask my work anything</h2>
        <p className="ask-role">It answers with my own sentences, or says it doesn’t know.</p>
      </>} />
      <section className="home-end" aria-labelledby="talk">
        <h2 id="talk">Shall we talk?</h2>
        <PickTime />
        <div className="row"><a className="btn" href={`mailto:${site.email}`}>Email me</a><a className="btn ghost" href="/Sai-Prakash-CV.pdf" download>Download my CV</a></div>
      </section>
    </div>
  );
}
