import type { Metadata } from 'next';
import Link from 'next/link';
import { site } from '@/lib/site';
import PrintButton from '@/components/PrintButton';

export const metadata: Metadata = {
  title: 'CV: Sai Prakash, Staff Design Engineer',
  description: 'One-page CV for Sai Prakash: shipped LLM products, agent-readable design systems, fourteen years across design and engineering at SAP and JPMorgan Chase.',
  alternates: { canonical: '/cv' },
};

const host = site.url.replace(/^https?:\/\//, '');

export default function CV() {
  return (
    <div className="wrap section cv">
      <div className="cv-actions no-print row">
        <PrintButton />
        <Link className="btn ghost" href="/hire">Back to the two-minute version</Link>
      </div>

      <header className="cv-head">
        <h1>Sai Prakash</h1>
        <p className="cv-role">Staff Design Engineer · Design systems and applied AI</p>
        <p className="cv-contact">
          {site.location} · <a href={`mailto:${site.email}`}>{site.email}</a> · <a href={site.linkedin}>linkedin.com/in/prakashsai</a> · <a href={site.github}>github.com/sai-prakash</a> · <a href={site.url}>{host}</a>
        </p>
      </header>

      <section aria-labelledby="cv-summary">
        <h2 id="cv-summary">Summary</h2>
        <p>I design and build AI review tools and the systems that help teams evaluate generated interfaces. Fourteen years across design and engineering at JPMorgan Chase and SAP.</p>
      </section>

      <section aria-labelledby="cv-exp">
        <h2 id="cv-exp">Experience</h2>

        <div className="cv-job">
          <h3>JPMorgan Chase, Bengaluru <span>Vice President · Design engineering, Manhattan Design System · 2026–present</span></h3>
          <ul>
            <li>Built tiered component specifications and an MCP server so coding agents can retrieve design guidance on demand.</li>
            <li>Built a hackathon-winning linter and adapted it to grade AI-generated UI. Web checks are ready, with mobile in development.</li>
            <li>Built an SDK, playground and API for designers. Retained plugin UX and research ownership after engineering took over the codebase.</li>
          </ul>
        </div>

        <div className="cv-job">
          <h3>JPMorgan Chase, Bengaluru <span>UX design and engineering · Corporate &amp; Investment Bank · Joined January 2023</span></h3>
          <ul>
            <li>Led interaction design for <a href="/work/liquidity-co-pilot">Liquidity Co-Pilot</a>. Reported task time fell from 218 to 37 minutes (83%).</li>
            <li>Built <a href="/work/promptforge">PromptForge</a> for document extraction and human review. Reported processing time fell from 90 to 20 minutes per document (78%).</li>
            <li>Built a Figma-to-SALT pipeline that turns design files into design-system code.</li>
          </ul>
        </div>

        <div className="cv-job">
          <h3>SAP, Bengaluru <span>UI development, product design and innovation · 2012–2023</span></h3>
          <ul>
            <li>Contributed to SAP&apos;s living style guide and prototyped Business Objects interfaces.</li>
            <li>Led the design of a mobile workflow that brought route planning, scheduling and reporting into one place for field sales representatives.</li>
          </ul>
        </div>
      </section>

      <section aria-labelledby="cv-skills">
        <h2 id="cv-skills">Skills</h2>
        <dl className="cv-skills">
          <dt>Applied AI</dt><dd>LLM product design and build, evaluation and grading, retrieval, MCP servers, agent tooling, in-browser models (WebLLM, WebGPU)</dd>
          <dt>Design engineering</dt><dd>Design systems, design tokens, React, TypeScript, Next.js, accessibility (WCAG 2.1 AA), Figma plugins and pipelines</dd>
          <dt>Ways of working</dt><dd>Taking prototypes to production in a regulated bank, teaching teams, writing decisions down</dd>
        </dl>
      </section>

      <section aria-labelledby="cv-edu">
        <h2 id="cv-edu">Education</h2>
        <p>M.Tech, Software Engineering, BITS Pilani, 2016 (work-integrated) · BCA, BIT Mesra, 2012</p>
      </section>

      <p className="cv-foot muted">Portfolio and interactive examples · {host}</p>
    </div>
  );
}
