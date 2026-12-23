import Link from 'next/link';
import { getWork, getPosts } from '@/lib/content';
import { PostList } from '@/components/Cards';
import WorkIndex from '@/components/WorkIndex';
import { TrailArt } from '@/components/case/Art';
import ApprovalProbe from '@/components/ApprovalProbe';
import { DocumentArt, RulesArt } from '@/components/StudyArt';

export default function Home() {
  const work = getWork();
  const posts = getPosts().slice(0, 3);
  return <>
    <section className="wrap opening">
      <div>
        <p className="eyeline">Sai Prakash · Bengaluru, India</p>
        <h1>Staff Design<br/><span>Engineer.</span></h1>
        <p className="lede">I build tools that help people check AI’s work. With PromptForge at JPMorgan Chase, reviewers can trace a value to the passage it came from and correct it on the spot.</p>
        <p className="location">Open to relocation to the UK or Germany.</p>
        <div className="row"><Link className="btn" href="/work/promptforge">Explore PromptForge</Link><Link className="btn ghost" href="/cv">One-page CV</Link></div>
      </div>
      <ApprovalProbe />
    </section>
    <section className="wrap" aria-labelledby="featured">
      <div className="section-line"><h2 id="featured">Selected work</h2><Link href="/work">All projects</Link></div>
      <div className="features">
        <Link className="feature" href="/work/promptforge">
          <DocumentArt />
          <span className="eyeline">01 / PromptForge · In production</span>
          <h3>Where did the AI get that number?</h3>
          <p>I built the extraction and review workflow and mentored two of the engineers who worked on it.</p>
          <span className="under">Explore the review workflow</span>
        </Link>
        <Link className="feature" href="/work/design-system-checks">
          <RulesArt />
          <span className="eyeline">02 / Design system checks · In development</span>
          <h3>Teaching a coding agent the design system</h3>
          <p>I turned component guidance into rules a coding agent could use, then built a way to check what it produced.</p>
          <span className="under">Explore the evaluation</span>
        </Link>
        <Link className="feature" href="/work/liquidity-co-pilot">
          <TrailArt />
          <span className="eyeline">03 / Liquidity Co-Pilot · Shipped</span>
          <h3>Which amendment changes the answer?</h3>
          <p>I designed a way for a specialist to check the source of a proposed answer before signing off.</p>
          <span className="under">Trace the evidence</span>
        </Link>
      </div>
    </section>
    <section className="wrap stories">
      <h2>Design systems and open source</h2>
      <WorkIndex work={work.filter(c => ['design-systems-for-agents', 'ds-bench-de'].includes(c.slug))}/>
      <p><Link href="/hire">Read the hiring summary</Link></p>
    </section>
    {posts.length > 0 && <section className="wrap stories"><h2>Writing</h2><PostList posts={posts}/><Link href="/writing">All writing</Link></section>}
  </>;
}
