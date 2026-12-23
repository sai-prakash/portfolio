import type { Metadata } from 'next';
import Link from 'next/link';
import { site } from '@/lib/site';
import HireBox from '@/components/HireBox';
import '@/components/case/case.css';

export const metadata: Metadata = {
  title: 'About Sai Prakash',
  description: 'Sai Prakash is a Staff Design Engineer in Bengaluru. Fourteen years across design and engineering at SAP and JPMorgan Chase.',
  alternates: { canonical: '/about' },
};

const path = [
  { when: '2026 to now', what: 'Staff Design Engineer (Vice President), JPMorgan Chase', note: 'Design system tooling for people and coding agents: documentation, checks and access to models.' },
  { when: '2023 to 2026', what: 'Software Engineer III, Design & AI Engineering, JPMorgan Chase', note: 'AI review tools for banking teams, including PromptForge and Liquidity Co-Pilot.' },
  { when: '2022 to 2023', what: 'Lead Design Engineer, SAP Labs India', note: 'Mobile apps for field sales, designed once and built for iOS and Android. Official title: Senior UX Design Specialist.' },
  { when: '2018 to 2022', what: 'Solution Advisor Specialist, SAP Labs India', note: 'Prototypes and workshops with customers across Asia Pacific and Japan.' },
  { when: '2014 to 2018', what: 'Developer Associate, SAP Labs India', note: 'Interfaces for SAP’s analytics products.' },
  { when: '2012 to 2014', what: 'Front-end Developer, Scholar @ SAP', note: 'Learned to build for the web, alongside a master’s degree at BITS Pilani.' },
];

export default function About() {
  return (
    <div className="wrap section">
      <div className="about-grid">
        <div>
          <h1 style={{ fontSize: 'var(--fs-hero)', letterSpacing: '-0.03em', maxWidth: '12ch' }}>I like finding out whether it works</h1>
          <div className="prose" style={{ marginTop: '1.6rem' }}>
            <p>I’m Sai. I started as a front-end developer, moved towards design, and never quite left either. For fourteen years I have worked in the space between the two, first at SAP and now at JPMorgan Chase.</p>
            <p>Lately that space is full of AI. Models are good at producing something that looks finished. I’m interested in what comes next: how a person checks it, what happens when it is wrong, and how a team knows it is getting better.</p>
            <p>I usually answer those questions by building something small and trying to break it. A good example is the <Link href="/work/design-system-checks">payment form that scores six out of six and can’t take a payment</Link>.</p>
          </div>
        </div>
        <HireBox where="about" />
      </div>

      <h2 style={{ marginTop: 'clamp(3rem, 7vw, 5rem)' }}>The path here</h2>
      <ol className="about-path">
        {path.map((p) => <li key={p.when}><time>{p.when}</time><strong>{p.what}</strong><p>{p.note}</p></li>)}
      </ol>

      <h2 style={{ marginTop: 'clamp(3rem, 7vw, 5rem)' }}>Things I made because I was curious</h2>
      <ul className="about-made">
        <li><strong>A sunlight simulator</strong>I was looking for a home and wanted to know how much sun each flat would get, so I modelled 13 towers. <a href="https://github.com/sai-prakash/sunlight-visualiser">See the code</a>.</li>
        <li><strong>A playable kolam</strong>South Indian floor drawings follow strict rules about dots and lines. <Link href="/playground">Try to draw one</Link> in a single loop.</li>
        <li><strong>A bedtime story you can play</strong>A story from home became a small game about a monster and an ice cream.</li>
      </ul>

      <h2 style={{ marginTop: 'clamp(3rem, 7vw, 5rem)' }}>The rest of me</h2>
      <p className="lede" style={{ marginTop: '0.8rem' }}>I read Sanskrit and Vedic philosophy, and I like retelling old stories. Pāṇini wrote a grammar in about four thousand short rules, and I still think it is the best design system ever made.</p>
      <p style={{ marginTop: '1.4rem' }}><a href={`mailto:${site.email}`}>{site.email}</a> · <a href={site.linkedin}>LinkedIn</a> · <a href={site.github}>GitHub</a> · <Link href="/cv">CV</Link></p>
    </div>
  );
}
