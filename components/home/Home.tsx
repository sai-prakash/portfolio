import Link from 'next/link';
import Sketch from '@/components/sketch/Sketch';
import PickTime from '@/components/ask/PickTime';
import MyStory from '@/components/story/MyStory';
import { QUOTES } from '@/lib/quotes';
import { site } from '@/lib/site';
import '@/app/(site)/engineering.css';
import Break from './Break';
import JobCheck from './JobCheck';

const projects = [
  ['Document review', '/work/golden-datasets', '90 minutes to 20 for each document'],
  ['Design system checks', '/work/design-system-checks', 'Figma plugin: 1,000+ designers'],
  ['Loan review', '/work/liquidity-co-pilot', '218 minutes to 37 for one loan facility'],
];

/** The page checks itself, then it checks me. */
export default function Home() {
  return (
    <div className="wrap engineer">
      <Break story={<MyStory as="link" />} rows={projects.map(([title, url, note], i) => (
        <Link key={title} href={url}><small>0{i + 1}</small><strong>{title}<span>{note}</span></strong><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 17 17 3M4 3H17V16" fill="none" stroke="currentColor" strokeWidth="1.7" /></svg></Link>
      ))}>
        <p>Staff Design Engineer at JPMorgan Chase</p>
        <h1>I design and build<br />AI tools people<br />can check<i aria-hidden="true">.</i></h1>
      </Break>
      <JobCheck />
      <figure className="quote home-quote"><blockquote>“{QUOTES[0].text}”</blockquote><figcaption>{QUOTES[0].who}. <Link href="/about#said">What others say</Link></figcaption></figure>
      <section className="more-builds" aria-labelledby="selected">
        <h2 id="selected">More of my work</h2>
        <ul><li><Link className="project" href="/work/tyre-portal">
          <div className="project-art" aria-hidden="true"><Sketch name="tyres" /></div>
          <h3>They asked for a new look. The page needed less data.</h3>
          <p>Phone orders went from almost all to 3–5%.</p>
          <p className="kicker">SAP dealer portal</p>
        </Link></li></ul>
        <p><Link href="/work">See all my work</Link></p>
      </section>
      <section className="home-end" aria-labelledby="talk">
        <h2 id="talk">Shall we talk?</h2>
        <PickTime />
        <div className="row"><a className="btn" href={`mailto:${site.email}`}>Email me</a><a className="btn ghost" href="/Sai-Prakash-CV.pdf" download>Download my CV</a><Link href="/ask">Ask my work a question</Link></div>
      </section>
    </div>
  );
}
