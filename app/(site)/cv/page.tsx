import { pageMetadata } from '@/lib/page-metadata';
import Link from 'next/link';
import { site } from '@/lib/site';
import TrackLink from '@/components/TrackLink';
import PrintButton from '@/components/PrintButton';

export const metadata = pageMetadata(
  '/cv',
  'CV · Staff Design Engineer',
  'Sai Prakash’s CV. Design engineering, AI review tools and design systems at JPMorgan Chase and SAP Labs India.',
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
        <p className="cv-contact">{site.location} · Open to relocation to the EU, UK or MENA · <a href={`mailto:${site.email}`}>{site.email}</a></p>
        <p className="cv-contact">Needs visa sponsorship · 60-day notice period</p>
        <p className="cv-contact"><a href={site.url}>{host}</a> · <a href={site.linkedin}>linkedin.com/in/prakashsai</a> · <a href={site.github}>github.com/sai-prakash</a></p>
        <p className="cv-profile">I build tools for checking AI answers and catching design errors before release. At JPMorgan Chase, 15+ GenAI projects use my golden dataset tool, and over 1,000 designers have used my design system plugin for Figma since launch.</p>
      </header>

      <section aria-labelledby="bank">
        <h2 id="bank">JPMorgan Chase</h2>
        <div className="cv-job">
          <h3>Staff Design Engineer (Vice President) <span>Manhattan Design System · 2026–present</span></h3>
          <ul>
            <li>Built <a href="/work/design-system-checks">a design system compliance check</a> that gives designers and developers one score and one list of issues: in Figma, in code through an ESLint plugin, as a skill for AI coding agents, and as an overlay on live sites. The first version won an internal hackathon. Over 1,000 designers have used the Figma plugin since launch.</li>
            <li>Built an evaluator that scores AI-written interface code for web, iOS and Android against the design system, using fixed rules and a second model as judge. Design system errors fell from 137 to 39 on average across the apps checked.</li>
            <li>Set <a href="/work/design-systems-for-agents">the strategy for giving coding agents access to component guidance</a>. Wrote the MCP specifications and built a prototype server.</li>
            <li>Built an SDK, API and playground so designers could test prompts without engineering tickets. Retained responsibility for research and interaction design after handing the plugin code to engineering.</li>
          </ul>
        </div>
        <div className="cv-job">
          <h3>Software Engineer III <span>Design &amp; AI Engineering · Jan 2023–2026</span></h3>
          <ul>
            <li>Designed a <a href="/work/golden-datasets">golden dataset tool</a> and wrote most of its code, using AI coding tools. It extracts answers from loan documents, and reviewers verify each one. The checked answers are used to test GenAI projects. <span className="nowrap">Jul 2025–Jan 2026</span>.</li>
            <li>Observed five operations staff for a week, then built a PDF viewer linking answers to source paragraphs on scans. Average time from intake to verified data fell from about 90 to 20 minutes per document, with an estimated $1.2M in annual capacity value.</li>
            <li>After large scans stalled, split processing into one job per page, saved each page’s status in PostgreSQL and <a href="/work/golden-datasets#when-big-documents-stalled">retried only the pages that failed</a>.</li>
            <li>Sent the full text when it fit the model’s context window. Used vector search and a second model to challenge proposed answers before human review.</li>
            <li>Mentored two engineers on the five-person golden dataset team.</li>
            <li>Led research and interaction design for <a href="/work/liquidity-co-pilot">Liquidity Co-Pilot</a> on an 11-person team. Analysts can trace an answer through an agreement and its amendments. The team cut processing time per loan facility from about 218 to 37 minutes. <span className="nowrap">Jun 2023–Jul 2025</span>.</li>
            <li>Built a pipeline that converts Figma designs into code using Salt components.</li>
          </ul>
        </div>
      </section>
      <section aria-labelledby="sap">
        <h2 id="sap">SAP Labs India</h2>
        <div className="cv-job">
          <h3>Senior UX Design Specialist <span>Lead design engineer · 2022–Jan 2023</span></h3>
          <ul><li>Led design through beta for <a href="/work/sap-field-sales">a mobile app for field sales teams</a> that brought route planning, scheduling and visit reporting together. Reworked the daily schedule from a dashboard, then a map, into a single timeline.</li></ul>
        </div>
        <div className="cv-job">
          <h3>Solution Advisor Specialist <span>APJ Presales &amp; Innovation · Oct 2018–2022</span></h3>
          <ul>
            <li>Designed <a href="/work/fuel-delivery">five prototype apps for disputed fuel deliveries</a> as the only UX designer, with an industry architect: 101 screens on one shared timeline. Shown with the customer at an oil and gas session, Aug 2020. Then wrote the pilot scope.</li>
            <li>Redesigned <a href="/work/tyre-portal">the dealer portal</a> for a major tyre manufacturer after tracing slow pages to how they loaded data. At the start 2–3% of orders came through it. After the redesign, dealers placed 3–5% of orders by phone.</li>
            <li>Built a code-based living style guide and design system that automated design handoff across more than 50 mobile apps.</li>
            <li>Designed <a href="/work/story-library">a platform for sharing customer stories</a> and coded its front end. Live in four weeks with two other developers, then used by presales teams in Asia Pacific, EMEA and North America.</li>
            <li>Architected a COVID certificate validation system connected to SAP SuccessFactors and launched in India and Asia. Used micro-frontends to meet an urgent deadline.</li>
            <li>Ran workshops and built prototypes with customers across Asia Pacific and Japan.</li>
          </ul>
        </div>
        <div className="cv-job">
          <h3>Developer <span>Software Engineering · Aug 2014–Oct 2018</span></h3>
          <ul>
            <li>Built and ran the internal platform that hosted the design system. Worked as the link between visual design and more than 12 engineering teams.</li>
            <li>Designed and helped code <a href="/work/theme-manager">a theme manager</a> for SAP BusinessObjects, SAP’s analytics product. A theme change went from weeks to a few days.</li>
            <li>Built working AR and VR prototypes for banking customers.</li>
          </ul>
        </div>
        <div className="cv-job">
          <h3>Front-end Developer <span>Scholar @ SAP programme · Aug 2012–2014</span></h3>
          <ul><li>Built real-time dashboards for algorithmic trading in D3.js and YUI, and tuned them to handle more than 100,000 live data points.</li></ul>
        </div>
      </section>
      <section aria-labelledby="cv-skills">
        <h2 id="cv-skills">Engineering project and tools</h2>
        <p><a href="/playground#method">Interface evaluation playground</a> · Built a test that removes required controls from sample interfaces. All 13 prepared, incomplete versions passed six design system rules. Task checks caught every missing control.</p>
        <p><strong>Tools</strong> · React, TypeScript, Next.js, Python, FastAPI, PostgreSQL, vector search, Figma plugins, design tokens, accessibility testing, MCP and LLM evaluation.</p>
      </section>
      <section aria-labelledby="cv-edu">
        <h2 id="cv-edu">Education and awards</h2>
        <p>M.Tech, Software Engineering, BITS Pilani, 2016 (work-integrated) · BCA, BIT Mesra, 2012</p>
        <p>Asia Pacific CEO Award finalist, JPMorgan Chase, 2024 · SAP VP Award, 2016 · Won two hackathons at SAP and one at JPMorgan Chase</p>
      </section>
    </div>
  );
}
