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
    <div className="wrap section cv">
      <div className="cv-actions no-print row">
        <TrackLink className="btn" href="/Sai-Prakash-CV.pdf" event="cv_download" download>Download PDF</TrackLink>
        <PrintButton />
        <Link href="/hire">Hiring summary</Link>
      </div>
      <header className="cv-head">
        <h1>Sai Prakash</h1>
        <p className="cv-role">Staff Design Engineer · Design systems and applied AI</p>
        <p className="cv-contact">{site.location} · Open to relocation to the UK or Germany · <a href={`mailto:${site.email}`}>{site.email}</a></p>
        <p className="cv-contact"><a href={site.url}>{host}</a> · <a href={site.linkedin}>linkedin.com/in/prakashsai</a> · <a href={site.github}>github.com/sai-prakash</a></p>
        <p className="cv-profile">I build tools that help people check AI’s work. My work spans the review interface a banking specialist uses to challenge an answer and the component rules a coding agent uses to build an interface.</p>
      </header>

      <section aria-labelledby="bank">
        <h2 id="bank">JPMorgan Chase</h2>
        <div className="cv-job">
          <h3>Staff Design Engineer (Vice President) <span>Manhattan Design System · 2026–present</span></h3>
          <ul>
            <li>Built a design linter that won an internal hackathon. More than 1,000 designers now use it, and I helped teams make it part of their review before publishing.</li>
            <li>Set the strategy for serving the design system to coding agents. Analysed existing MCP servers and design systems, wrote the specifications and built a prototype server.</li>
            <li>Extended the linter into checks that grade AI-generated interfaces against design system rules.</li>
            <li>Built an SDK, API and playground for designers to try internal models. Kept responsibility for plugin research and interaction design when engineering took over the codebase.</li>
          </ul>
        </div>
        <div className="cv-job">
          <h3>Software Engineer III <span>Design &amp; AI Engineering · Jan 2023–2026</span></h3>
          <ul>
            <li>Designed and built <a href="/work/promptforge">PromptForge</a>. Reviewers check each extracted value against its source. Processing fell from 90 minutes to 20 per document. Team of 5, where I mentored two engineers. Jul 2025–Jan 2026.</li>
            <li>Led interaction design for <a href="/work/liquidity-co-pilot">Liquidity Co-Pilot</a>, where specialists check the evidence before deciding. A recurring task fell from 218 minutes to 37. Team of 11. Jun 2023–Jul 2025.</li>
            <li>Built a pipeline that translates Figma files into code using Salt design system components.</li>
          </ul>
        </div>
      </section>
      <section aria-labelledby="sap">
        <h2 id="sap">SAP Labs India</h2>
        <div className="cv-job">
          <h3>Senior UX Design Specialist <span>Lead design engineer · 2022–Jan 2023</span></h3>
          <h3>Solution Advisor Specialist <span>APJ Presales &amp; Innovation · 2018–2022</span></h3>
          <h3>Developer Associate <span>Software Engineering · 2014–2018</span></h3>
          <h3>Front-end Developer <span>Scholar @ SAP programme · Aug 2012–2014</span></h3>
          <p>Across these roles, I contributed to SAP’s living style guide, prototyped Business Objects interfaces and led design for a mobile workflow covering route planning, scheduling and reporting for field sales teams.</p>
        </div>
      </section>
      <section aria-labelledby="cv-skills">
        <h2 id="cv-skills">Selected engineering work</h2>
        <p><a href="/playground#method">Interface evaluation playground</a> · I wrote a test that removes required controls from sample interfaces. All 13 incomplete variants passed six system rules. Task-specific checks caught every omission in this set.</p>
        <p><strong>Tools</strong> · React, TypeScript, Next.js, Python, FastAPI, Figma plugins, design tokens, accessibility testing, MCP and LLM evaluation.</p>
      </section>
      <section aria-labelledby="cv-edu">
        <h2 id="cv-edu">Education</h2>
        <p>M.Tech, Software Engineering, BITS Pilani, 2016 (work-integrated) · BCA, BIT Mesra, 2012</p>
      </section>
    </div>
  );
}
