import Link from 'next/link';
import { getWork, getPosts } from '@/lib/content';
import { PostList } from '@/components/Cards';
import CheckSummary from '@/components/marks/CheckSummary';
import ResultList from '@/components/marks/ResultList';

const shown = ['promptforge', 'design-system-checks', 'liquidity-co-pilot', 'design-systems-for-agents'];

export default function Home() {
  const work = getWork();
  const posts = getPosts().slice(0, 3);
  return <>
    <section className="wrap home-top">
      <div>
        <h1>I build tools to check AI’s work</h1>
        <p className="lede">I’m Sai Prakash, a Staff Design Engineer at JPMorgan Chase in Bengaluru. I’m open to relocating to the UK or Germany.</p>
        <div className="row"><Link className="btn" href="/work">See the work</Link><Link className="btn ghost" href="/cv">One-page CV</Link></div>
      </div>
      <CheckSummary />
    </section>
    <section className="wrap home-section" aria-labelledby="results">
      <h2 id="results">What changed</h2>
      <ResultList work={shown.flatMap((slug) => work.find((c) => c.slug === slug) ?? [])} />
    </section>
    {posts.length > 0 && <section className="wrap home-section" aria-labelledby="writing">
      <h2 id="writing">Writing</h2>
      <PostList posts={posts} showDates={false} />
    </section>}
  </>;
}
