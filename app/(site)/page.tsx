import Link from 'next/link';
import { getWork, getPosts } from '@/lib/content';
import { PostList } from '@/components/Cards';
import WorkIndex from '@/components/WorkIndex';
import '@/components/case/case.css';
import BadgePreview from '@/components/BadgePreview';
import { DocumentArt, RulesArt, SystemArt } from '@/components/StudyArt';

export default function Home() {
  const work = getWork();
  const posts = getPosts().slice(0, 3);
  return <>
    <section className="wrap opening">
      <div>
        <p className="eyeline">Sai Prakash · Staff Design Engineer</p>
        <h1>I build tools to <span>check AI’s work.</span></h1>
        <p className="lede">At JPMorgan Chase, I built a way to trace AI answers to source documents. I also helped teams adopt design lint before publishing. More than 500 designers now use it.</p>
        <p className="location">Bengaluru · Open to relocating to the UK or Germany</p>
        <div className="row"><Link className="btn" href="/work/promptforge">Try PromptForge</Link><Link className="btn ghost" href="/cv">One-page CV</Link></div>
      </div>
      <BadgePreview />
    </section>
    <section className="wrap" aria-labelledby="featured">
      <div className="section-line"><h2 id="featured">Selected work</h2><Link href="/work">All projects</Link></div>
      <div className="features">
        <Link className="feature" href="/work/promptforge">
          <DocumentArt />
          <span className="eyeline">01 / PromptForge · In production</span>
          <h3>Where did the AI get that number?</h3>
          <p>I built a document review workflow and mentored two engineers. The bank uses reviewed answers to test other systems.</p>
          <span className="under">Explore the review workflow</span>
        </Link>
        <Link className="feature" href="/work/design-systems-for-agents">
          <SystemArt />
          <span className="eyeline">02 / Agent tooling · In development</span>
          <h3>One design system, two kinds of reader</h3>
          <p>I built tools for designers to try models directly and wrote component guidance for coding agents. See how the guidance changes when an API breaks.</p>
          <span className="under">Inspect the component and tests</span>
        </Link>
        <Link className="feature" href="/work/design-system-checks">
          <RulesArt />
          <span className="eyeline">03 / Interface evaluation</span>
          <h3>What a perfect score can miss</h3>
          <p>In my public test, all 13 incomplete examples passed six design system rules. Task checks caught every omission in that set.</p>
          <span className="under">Explore the evaluation</span>
        </Link>
      </div>
    </section>
    <section className="wrap stories">
      <h2>More work</h2>
      <WorkIndex work={work.filter(c => ['liquidity-co-pilot', 'ds-bench-de'].includes(c.slug))}/>
      <p><Link href="/hire">Read the hiring summary</Link></p>
    </section>
    {posts.length > 0 && <section className="wrap stories"><h2>Writing</h2><PostList posts={posts} showDates={false} /><Link href="/writing">All writing</Link></section>}
  </>;
}
