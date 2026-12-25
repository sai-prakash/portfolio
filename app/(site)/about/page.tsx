import { pageMetadata } from '@/lib/page-metadata';
import Link from 'next/link';
import Road, { type Stop } from '@/components/road/Road';
import journey from '@/content/journey.json';
import { QUOTES } from '@/lib/quotes';
import '@/components/case/case.css';

export const metadata = pageMetadata(
  '/about',
  'About Sai Prakash',
  'Sai Prakash is a Staff Design Engineer in Bengaluru. Fourteen years across design and engineering at SAP and JPMorgan Chase.',
);

const files = journey.stops.flatMap((s) => s.files);
const stop = (file: string, short: string, title: string): Stop => ({ file, short, title, text: files.find((f) => f.id === file)!.text });
const stops = [
  stop('school-road', 'School', 'The road to school'),
  stop('cards', 'Cards', 'First I drew'),
  stop('triangle', 'Triangle', 'Then a computer drew for me'),
  stop('marquee', 'Marquee', 'I got scolded for this one'),
  stop('invite', 'Invite', 'You had to be invited'),
  stop('themes', 'Themes', 'A whole page could look new'),
  stop('visual-basic', 'Patna', 'Stories or software?'),
  stop('design-team', 'Design', 'The odd one out'),
];

const path = [
  { when: '2026 to now', what: 'Staff Design Engineer (Vice President), JPMorgan Chase', note: 'The Manhattan Design System: a compliance check for designers, developers and AI agents, an evaluator for AI-written code, documentation AI tools can read, and ways for designers to test models.' },
  { when: 'Jan 2023 to 2026', what: 'Software Engineer III, Design & AI Engineering, JPMorgan Chase', note: 'Tools that help bank specialists check AI’s answers, including PromptForge and Liquidity Co-Pilot.' },
  { when: '2022 to Jan 2023', what: 'Senior UX Design Specialist, SAP Labs India', note: 'Led the design of a mobile app for field sales teams.' },
  { when: '2018 to 2022', what: 'Solution Advisor Specialist, SAP Labs India', note: 'Prototypes and workshops with customers across Asia Pacific and Japan.' },
  { when: '2014 to 2018', what: 'Developer, SAP Labs India', note: 'Interfaces for SAP’s analytics products.' },
  { when: 'Aug 2012 to 2014', what: 'Front-end Developer, Scholar @ SAP', note: 'Learned to build for the web while studying for a master’s degree at BITS Pilani.' },
];

export default function About() {
  return (
    <div className="wrap page-head page-end">
      <h1>From a triangle in Chapra to AI in a bank</h1>
      <p>I’m Sai. Walk the road with me. There is something to try at every stop.</p>
      <Road stops={stops} />

      <section className="block" aria-labelledby="now">
        <h2 id="now">I design it, build it, then find out if it works</h2>
      <div className="prose" style={{ marginTop: '1.6rem' }}>
        <p>Most of my work now is about AI. It is good at making something that looks finished. I care about what happens next: how a person checks it, what happens when it is wrong, and how a team knows it is getting better.</p>
        <p>I’ve been asking how people really use a screen for a long time. For my master’s in 2016 I tracked where people’s eyes went to find out what was hard to use.</p>
        <p>My favourite way to answer a question is to build something small and try to break it. One example is a <Link href="/playground">payment form that passes every check and can’t take a payment</Link>.</p>
      </div>
      </section>

      <section className="block" aria-labelledby="said">
        <h2 id="said">What it’s like to work with me</h2>
        <div className="quotes">{QUOTES.map((q) => <figure className="quote" key={q.who}><blockquote>“{q.text}”</blockquote><figcaption>{q.who}</figcaption></figure>)}</div>
      </section>

      <section className="block" aria-labelledby="story">
        <h2 id="story">The same story, in words</h2>
        <ol className="story">
          {journey.stops.map((s) => <li key={s.id}><h3>{s.place}</h3><div>{s.files.map((f) => <p key={f.id} id={f.id}>{f.text}</p>)}</div></li>)}
        </ol>
      </section>

      <section className="block" aria-labelledby="path">
        <h2 id="path">Where I’ve worked</h2>
        <ol className="pairs">
          {path.map((p) => <li key={p.when}><time>{p.when}</time><div><strong>{p.what}</strong><p>{p.note}</p></div></li>)}
        </ol>
      </section>

      <section className="block" aria-labelledby="awards">
        <h2 id="awards">Awards</h2>
        <ul className="pairs">
          <li><time>2026</time><div><strong>Winner, internal hackathon</strong><p>JPMorgan Chase, for <Link href="/work/design-system-checks">the design system compliance check</Link>.</p></div></li>
          <li><time>2024</time><div><strong>Finalist, Asia Pacific CEO Award</strong><p>JPMorgan Chase</p></div></li>
          <li><time>2016</time><div><strong>SAP VP Award</strong><p>SAP Labs India</p></div></li>
        </ul>
      </section>

      <section className="block" aria-labelledby="made">
        <h2 id="made">Things I made because I was curious</h2>
        <div className="prose" style={{ marginTop: '1.2rem' }}>
          <p>I was looking for a home and wanted to know how much sun each flat would get, so I built <a href="https://github.com/sai-prakash/sunlight-visualiser">a model of the sunlight on 13 towers</a>.</p>
          <p>South Indian floor drawings follow strict rules about dots and lines. <Link href="/playground#kolam">Try to draw a kolam</Link> in a single loop.</p>
          <p>I made a small game to teach my child about everyday life. A cute monster goes out for ice cream with his friends, and puts the wrapper in the bin. <Link href="/playground">Try a small version on Passion TV</Link>.</p>
          <p>I also read Sanskrit. Pāṇini described a whole language in about four thousand short rules. I still think it is the best design system ever made.</p>
        </div>
      </section>
    </div>
  );
}
