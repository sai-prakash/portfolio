import { pageMetadata } from '@/lib/page-metadata';
import Link from 'next/link';
import MyStory from '@/components/story/MyStory';
import { QUOTES } from '@/lib/quotes';
import '@/components/case/case.css';

export const metadata = pageMetadata(
  '/about',
  'About Sai Prakash',
  'Sai Prakash is a Staff Design Engineer in Bengaluru. Fourteen years across design and engineering at SAP and JPMorgan Chase.',
);

const path = [
  { when: '2026 to now', what: 'Staff Design Engineer (Vice President), JPMorgan Chase', note: 'The Manhattan Design System: a compliance check for designers, developers and AI agents, an evaluator for AI-written code, documentation AI tools can read, and ways for designers to test models.' },
  { when: 'Jan 2023 to 2026', what: 'Software Engineer III, Design & AI Engineering, JPMorgan Chase', note: 'Tools that help bank specialists check AI’s answers, including golden datasets and Liquidity Co-Pilot.' },
  { when: '2022 to Jan 2023', what: 'Senior UX Design Specialist, SAP Labs India', note: 'Led the design of a mobile app for field sales teams.' },
  { when: '2018 to 2022', what: 'Solution Advisor Specialist, SAP Labs India', note: 'Prototypes and workshops with customers across Asia Pacific and Japan.' },
  { when: '2014 to 2018', what: 'Developer, SAP Labs India', note: 'Interfaces for SAP’s analytics products.' },
  { when: 'Aug 2012 to 2014', what: 'Front-end Developer, Scholar @ SAP', note: 'Learned to build for the web while studying for a master’s degree at BITS Pilani.' },
];

export default function About() {
  return (
    <div className="wrap page-head page-end">
      <div className="about-print"><div><h1>About me</h1>
      <p>I’m Sai. I’ve spent fourteen years between design and engineering, at SAP and JPMorgan Chase. I live in Bengaluru, and I’m open to moving to the EU, UK or MENA.</p>
      <MyStory /></div>
      <picture className="plate"><img className="etching" src="/plates/me-cut.webp" srcSet="/plates/me-cut-s.webp 800w, /plates/me-cut.webp 1280w" sizes="(max-width: 820px) 60vw, 333px" alt="An engraved portrait of Sai Prakash" width="1280" height="1600" /></picture></div>

      <section className="said" aria-labelledby="said">
        <h2 id="said">What it’s like to work with me</h2>
        <div className="quotes">{QUOTES.slice(1).map((q) => <figure className="quote" key={q.who}><blockquote>“{q.text}”</blockquote><figcaption>{q.who}</figcaption></figure>)}</div>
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
          <li><time>SAP</time><div><strong>Winner, two hackathons</strong><p>SAP Labs India</p></div></li>
          <li><time>2016</time><div><strong>SAP VP Award</strong><p>SAP Labs India</p></div></li>
        </ul>
      </section>

      <section className="block" aria-labelledby="made">
        <h2 id="made">Things I made because I was curious</h2>
        <div className="prose" style={{ marginTop: '1.2rem' }}>
          <p><a href="https://github.com/sai-prakash/sunlight-visualiser">A tool that shows how much sun a home gets</a>, from when I was looking for one. A game about a cute monster, for my child. <Link href="/playground">Try them on Passion TV</Link>.</p>
          <p>I also read Sanskrit. Pāṇini described a whole language in about four thousand short rules. I still think it is the best design system ever made.</p>
        </div>
      </section>
    </div>
  );
}
