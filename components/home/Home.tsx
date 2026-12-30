import Link from 'next/link';
import PickTime from '@/components/ask/PickTime';
import MoveNote from '@/components/MoveNote';
import Agreement from '@/components/document/Agreement';
import Plate from '@/components/Plate';
import { QUOTES } from '@/lib/quotes';
import { site } from '@/lib/site';
import '@/app/(site)/engineering.css';
import './catch.css';
import JobCheck from './JobCheck';
import Farewell from './Farewell';

const projects = [
  { slug: 'golden-datasets', task: 'Catch the wrong answer', name: 'Golden datasets for AI', where: 'JPMorgan Chase', result: 'From 90 minutes to 20 per document', say: 'People check the AI’s answer against the page before anyone relies on it. I designed the tool and wrote most of its code.' },
  { slug: 'design-system-checks', task: 'Catch what broke the design', name: 'Design system compliance', where: 'JPMorgan Chase', result: 'Over 1,000 designers have used the Figma plugin', say: 'Designers, developers and AI agents get the same score and the same list. I designed and built the tool.' },
  { slug: 'fuel-delivery', task: 'Catch who has to act next', name: 'Fuel delivery at SAP', where: 'SAP India', result: 'Five apps and 101 screens, prototyped and shown with the customer', say: 'A signed piece of paper was the proof. I designed one history that everyone shares, so a disputed delivery always shows whose turn it is.' },
];

/** Check an AI, then my work, then me. */
export default function Home() {
  return (
    <div className="wrap engineer">
      <section className="edition opening" aria-label="Who I am and what I build">
        <div className="identity">
          <p>Staff Design Engineer at JPMorgan Chase</p>
          <h1>I design and build<br />AI tools people<br />can check<i aria-hidden="true">.</i></h1>
          <p className="open-where">I’m Sai Prakash, in Bengaluru. I’m open to moving to the EU, UK or MENA.</p>
          <div className="open-do"><a className="btn" href="#work">See my work</a><Link href="/hire#time">Suggest a call</Link><Link href="/cv">Read my CV</Link></div>
        </div>
        <Agreement />
        <dl className="open-proof">
          <div><dt>15+</dt><dd>GenAI projects use the dataset tool I designed</dd></div>
          <div><dt>1,000+</dt><dd>designers have used the Figma plugin I built</dd></div>
          <div><dt>14 years</dt><dd>at SAP and JPMorgan Chase</dd></div>
        </dl>
      </section>
      <section className="covers" id="work" aria-labelledby="selected">
        <h2 id="selected">Three projects, three things to catch</h2>
        <ol>{projects.map((p) => (
          <li key={p.slug}><Link href={`/work/${p.slug}`}>
            <Plate slug={p.slug} sizes="(max-width: 820px) 120px, 30vw" lazy />
            <div>
              <p className="cover-where">{p.where}</p>
              <h3>{p.name}</h3>
              <p className="cover-result">{p.result}</p>
              <p>{p.say}</p>
              <p className="cover-task">{p.task}</p>
            </div>
          </Link></li>
        ))}</ol>
        <p className="covers-more">Also: <Link href="/work/liquidity-co-pilot">Liquidity Co-Pilot, from 218 minutes to 37 for one loan facility</Link> <Link href="/work/tyre-portal">SAP dealer portal, where the page needed less data</Link> <Link href="/check">Check your own code for free</Link> <Link href="/catch">Try to catch an AI’s mistake</Link> <Link href="/work">See all my work</Link></p>
      </section>
      <JobCheck />
      <figure className="quote home-quote"><blockquote>“{QUOTES[0].text}”</blockquote><figcaption>{QUOTES[0].who}. <Link href="/about#said">What others say</Link></figcaption></figure>
      <section className="home-end" aria-labelledby="talk">
        <h2 id="talk">Shall we talk?</h2>
        <p className="talk-facts"><MoveNote /></p>
        <PickTime />
        <div className="row"><a className="btn" href={`mailto:${site.email}`}>Email me</a><a className="btn ghost" href="/Sai-Prakash-CV.pdf" download>Download my CV</a><Link href="/ask">Ask my work a question</Link></div>
      </section>
      <Farewell />
    </div>
  );
}
