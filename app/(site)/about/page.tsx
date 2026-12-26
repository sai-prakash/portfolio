import { pageMetadata } from '@/lib/page-metadata';
import Link from 'next/link';
import Story, { type Say } from '@/components/story/Story';
import { site } from '@/lib/site';
import { getWork } from '@/lib/content';
import journey from '@/content/journey.json';
import { QUOTES } from '@/lib/quotes';
import '@/components/case/case.css';

export const metadata = pageMetadata(
  '/about',
  'About Sai Prakash',
  'Sai Prakash is a Staff Design Engineer in Bengaluru. Fourteen years across design and engineering at SAP and JPMorgan Chase.',
);

// The first ten scenes come from content/journey.json, so search and the film use the same words.
const says: Say[] = [
  ...journey.stops.flatMap((s) => s.files).map((f) => ({ id: f.id, where: f.where, title: f.line, text: f.text })),
  { id: 'tangram', where: 'After work', title: 'Tangrams for my kid.' },
  { id: 'capybara', where: 'After work', title: 'A colouring book about a capybara called Mochi.' },
  { id: 'drink', where: 'After work', title: 'I tried to invent a drink with AI. Jamun and chilli.' },
  { id: 'german', where: 'After work', title: 'German. I’m a beginner.' },
  { id: 'biryani', where: 'After work', title: 'Masala biryani. Always.' },
  { id: 'off', where: 'Every engineer, every day', title: 'Have you tried turning it off and on?' },
  { id: 'train', where: 'A train crosses the fields', title: 'Aage kya hoga?', text: 'It’s Hindi for “What happens next?”' },
];

const path = [
  { when: '2026 to now', what: 'Staff Design Engineer (Vice President), JPMorgan Chase', note: 'The Manhattan Design System: a compliance check for designers, developers and AI agents, an evaluator for AI-written code, documentation AI tools can read, and ways for designers to test models.' },
  { when: 'Jan 2023 to 2026', what: 'Software Engineer III, Design & AI Engineering, JPMorgan Chase', note: 'Tools that help bank specialists check AI’s answers, including PromptForge and Liquidity Co-Pilot.' },
  { when: '2022 to Jan 2023', what: 'Senior UX Design Specialist, SAP Labs India', note: 'Led the design of a mobile app for field sales teams.' },
  { when: '2018 to 2022', what: 'Solution Advisor Specialist, SAP Labs India', note: 'Prototypes and workshops with customers across Asia Pacific and Japan.' },
  { when: '2014 to 2018', what: 'Developer, SAP Labs India', note: 'Interfaces for SAP’s analytics products.' },
  { when: 'Aug 2012 to 2014', what: 'Front-end Developer, Scholar @ SAP', note: 'Learned to build for the web while studying for a master’s degree at BITS Pilani.' },
];

// My face is drawn with these, in this order: the story first, then what I say about my work.
const stop = (t: string) => /[.?!]$/.test(t) ? t : `${t}.`;
const words = [...says.flatMap((s) => [s.title, s.text ?? '']), ...getWork().flatMap((w) => [w.headline ?? w.title, w.description]), ...path.map((p) => p.note)].filter(Boolean).map(stop).join(' ').replace(/\s+/g, ' ');

export default function About() {
  return (
    <div>
    <Story says={says} words={`${words} `} intro={<>
      <h1>I design it, build it, then find out if it works</h1>
      <p>I’m Sai. I’ve spent fourteen years between design and engineering, at SAP and JPMorgan Chase. I live in Bengaluru, and I’m open to moving to the UK or Germany.</p>
    </>} end={<>
      <p className="tale-where">What’s next</p>
      <h2>Maybe we meet here</h2>
      <p>I want to make things that a child and a grandparent can both use. I’m looking for a team that builds AI products or design systems.</p>
      <div className="row"><a className="btn" href={`mailto:${site.email}`}>Email me</a><Link className="btn ghost" href="/hire#time">Suggest a call</Link></div>
      <p className="tale-note">This isn’t a video. Your browser drew every frame.</p>
    </>} />
    <div className="wrap page-end tale-after">
      <section className="block" aria-labelledby="path">
        <h2 id="path">Where I’ve worked</h2>
        <ol className="pairs">
          {path.map((p) => <li key={p.when}><time>{p.when}</time><div><strong>{p.what}</strong><p>{p.note}</p></div></li>)}
        </ol>
      </section>

      <section className="block" aria-labelledby="said">
        <h2 id="said">What it’s like to work with me</h2>
        <div className="quotes">{QUOTES.map((q) => <figure className="quote" key={q.who}><blockquote>“{q.text}”</blockquote><figcaption>{q.who}</figcaption></figure>)}</div>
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
          <p>A model of <a href="https://github.com/sai-prakash/sunlight-visualiser">the sunlight on 13 towers</a>, from when I was looking for a home. A game about a cute monster, for my child. <Link href="/playground">Try them on Passion TV</Link>.</p>
          <p>I also read Sanskrit. Pāṇini described a whole language in about four thousand short rules. I still think it is the best design system ever made.</p>
        </div>
      </section>

    </div>
    </div>
  );
}
