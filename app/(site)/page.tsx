import Link from 'next/link';
import { getWork, getPosts } from '@/lib/content';
import { PostList } from '@/components/Cards';
import WorkIndex from '@/components/WorkIndex';
import HeadlineStrings from '@/components/HeadlineStrings';
import Kolam from '@/components/Kolam';
import PaymentLab from '@/components/demos/PaymentLab';
import { DocumentArt, RulesArt } from '@/components/StudyArt';

export default function Home() {
  const work = getWork();
  const posts = getPosts().slice(0, 3);
  return <>
    <section className="wrap opening">
      <div>
        <p className="eyeline">Sai Prakash · Bengaluru, India</p>
        <h1>Staff Design<br/><span>Engineer.</span></h1>
      </div>
      <div>
        <p className="intro">I build tools that help people check AI’s work.</p>
        <p className="lede">At JPMorgan Chase, I’ve built review tools for banking teams and design system checks for coding agents. I work across research, interaction design and production code.</p>
        <div className="row"><Link className="btn" href="/work/promptforge">Explore PromptForge</Link><Link className="btn ghost" href="/cv">One-page CV</Link></div>
      </div>
    </section>
    <section className="wrap" aria-labelledby="featured">
      <div className="section-line"><h2 id="featured">Selected work</h2><Link href="/work">All projects</Link></div>
      <div className="features">
        <Link className="feature" href="/work/promptforge">
          <DocumentArt />
          <span className="eyeline">01 / PromptForge · In production</span>
          <h3>From 90 to 20 minutes per document</h3>
          <p>I built a review workflow that lets a specialist check each extracted value against the original page.</p>
          <span className="under">Explore the review workflow</span>
        </Link>
        <Link className="feature" href="/work/design-system-checks">
          <RulesArt />
          <span className="eyeline">02 / Design system checks · In development</span>
          <h3>What a perfect score can miss</h3>
          <p>I built checks for generated interfaces. In my public experiment, a payment form passes all six rules even after its approval button disappears.</p>
          <span className="under">Explore the evaluation</span>
        </Link>
      </div>
    </section>
    <section className="lab-band" aria-labelledby="lab">
      <div className="wrap lab-grid">
        <div>
          <p className="eyeline">Interactive experiment</p>
          <h2 id="lab">Can you approve the payment?</h2>
          <p>Restore the missing controls. Watch which score changes, then try the form. This example runs locally on synthetic data.</p>
          <Link href="/playground">Open the full playground</Link>
        </div>
        <PaymentLab />
      </div>
    </section>
    <section className="wrap stories">
      <h2>How teams used the tools</h2>
      <WorkIndex work={work.filter(c => ['designer-model-access', 'liquidity-co-pilot'].includes(c.slug))}/>
      <p><Link href="/hire">Read the hiring summary</Link></p>
    </section>
    {posts.length > 0 && <section className="wrap stories"><h2>Writing</h2><PostList posts={posts}/><Link href="/writing">All writing</Link></section>}
    <section className="wrap khero khero-grid play-corner" aria-label="Kolam and sound experiment">
      <div><p className="eyeline">Personal experiment · Kolam</p>
      <HeadlineStrings />
      <p className="lede">A kolam is a drawing made by looping lines around dots. Here each dot changes a constraint. Try making one continuous loop, then listen to the pattern.</p>
      <Link href="/system">Explore this site’s design system</Link></div>
      <Kolam />
    </section>
  </>;
}
