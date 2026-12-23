import { pageMetadata } from '@/lib/page-metadata';
import Link from 'next/link';
import { site } from '@/lib/site';
import TrackLink from '@/components/TrackLink';
import PrintButton from '@/components/PrintButton';

export const metadata = pageMetadata(
  '/cv',
  'CV · Staff Design Engineer',
  'Sai Prakash’s one-page CV. Design engineering, AI review tools and design systems at JPMorgan Chase and SAP Labs India.',
);

const host = site.url.replace(/^https?:\/\//, '');

export default function CV() {
  return (
    <div className="wrap page-head page-end cv">
      <div className="cv-actions no-print row">
        <TrackLink className="btn" href="/Sai-Prakash-CV.pdf" event="cv_download" download>Download PDF</TrackLink>
        <PrintButton />
        <Link href="/hire">Contact</Link>
      </div>
      <header className="cv-head">
        <h1>Sai Prakash</h1>
        <p className="cv-role">Staff Design Engineer · Design systems and applied AI</p>
        <p className="cv-contact">{site.location} · Open to relocation to the UK or Germany · <a href={`mailto:${site.email}`}>{site.email}</a></p>
        <p className="cv-contact"><a href={site.url}>{host}</a> · <a href={site.linkedin}>linkedin.com/in/prakashsai</a> · <a href={site.github}>github.com/sai-prakash</a></p>
        <p className="cv-profile">I design and build tools that help banking teams verify AI answers and designers check their work before publishing. My work spans production interfaces, design systems and AI evaluation.</p>
      </header>

      <section aria-labelledby="bank">
        <h2 id="bank">JPMorgan Chase</h2>
        <div className="cv-job">
          <h3>Staff Design Engineer (Vice President) <span>Manhattan Design System · 2026–present</span></h3>
          <ul>
            <li>Built <a href="/work/design-system-checks">a design linter</a> that won an internal hackathon, and helped teams adopt it in their reviews before publishing. Over 1,000 designers have used it since launch.</li>
            <li>Set <a href="/work/design-systems-for-agents">the strategy for giving coding agents access to component guidance</a>. Wrote the MCP specifications and built a prototype server.</li>
            <li>Built an SDK, API and playground so designers could test prompts without engineering tickets. Kept research and interaction design when engineering took over the plugin code.</li>
          </ul>
        </div>
        <div className="cv-job">
          <h3>Software Engineer III <span>Design &amp; AI Engineering · Jan 2023–2026</span></h3>
          <ul>
            <li>Designed and built <a href="/work/promptforge">PromptForge</a>, where reviewers check extracted values against the source passage. Processing fell from 90 minutes to 20 per document. Mentored two engineers on the five-person team. <span className="nowrap">Jul 2025–Jan 2026</span>.</li>
            <li>Led research and interaction design for <a href="/work/liquidity-co-pilot">Liquidity Co-Pilot</a> on an 11-person team. Analysts can trace an answer through an agreement and its amendments. A recurring task fell from 218 minutes to 37. <span className="nowrap">Jun 2023–Jul 2025</span>.</li>
            <li>Built a pipeline that converts Figma designs into code using Salt components.</li>
          </ul>
        </div>
      </section>
      <section aria-labelledby="sap">
        <h2 id="sap">SAP Labs India</h2>
        <div className="cv-job">
          <h3>Senior UX Design Specialist <span>Lead design engineer · 2022–Jan 2023</span></h3>
          <ul><li>Led design through beta for <a href="/work/sap-field-sales">a mobile app for field sales teams</a> that brought route planning, scheduling and visit reporting together. Reworked the daily schedule from a dashboard, then a map, into a single timeline.</li></ul>
          <h3>Solution Advisor Specialist <span>APJ Presales &amp; Innovation · 2018–2022</span></h3>
          <h3>Developer Associate <span>Software Engineering · 2014–2018</span></h3>
          <h3>Front-end Developer <span>Scholar @ SAP programme · Aug 2012–2014</span></h3>
          <p>Across these three roles I prototyped with customers in Asia Pacific and Japan, built BusinessObjects interfaces and contributed to SAP’s living style guide.</p>
        </div>
      </section>
      <section aria-labelledby="cv-skills">
        <h2 id="cv-skills">Selected engineering work</h2>
        <p><a href="/playground#method">Interface evaluation playground</a> · Built a test that removes required controls from sample interfaces. All 13 incomplete variants passed six design system rules. Task checks caught every omission in the prepared set.</p>
        <p><strong>Tools</strong> · React, TypeScript, Next.js, Python, FastAPI, Figma plugins, design tokens, accessibility testing, MCP and LLM evaluation.</p>
      </section>
      <section aria-labelledby="cv-edu">
        <h2 id="cv-edu">Education and awards</h2>
        <p>M.Tech, Software Engineering, BITS Pilani, 2016 (work-integrated) · BCA, BIT Mesra, 2012</p>
        <p>Asia Pacific CEO Award finalist, JPMorgan Chase, 2024 · SAP VP Award, 2016</p>
      </section>
    </div>
  );
}
