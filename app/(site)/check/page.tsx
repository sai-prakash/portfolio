import Link from 'next/link';
import CodeCheck from '@/components/check/CodeCheck';
import { RULES } from '@/lib/check';
import { pageMetadata } from '@/lib/page-metadata';
import { site } from '@/lib/site';
import '@/components/case/case.css';

export const metadata = pageMetadata('/check', 'A free design check for your code', 'Paste HTML, React or CSS. Get a score, the reasons and the fixes. Your code stays in your browser.');

export default function CheckPage() {
  return (
    <div className="wrap page-head page-end ck-page">
      <h1>Check your own code</h1>
      <p>Paste HTML, React or CSS. You get a score, the reasons and the fixes. It’s free, and your code stays in this browser.</p>
      <CodeCheck />
      <section className="ck-about" aria-labelledby="can">
        <div>
          <h2 id="can">What it checks</h2>
          <ul>{Object.entries(RULES).map(([id, r]) => <li key={id}>{r.looks}</li>)}</ul>
        </div>
        <div>
          <h2>What it can’t tell you</h2>
          <ul>
            <li>Whether you followed your own design system. It doesn’t know your components, and it only knows your tokens if you paste them.</li>
            <li>Anything set in another file, or worked out while the page runs.</li>
            <li>What’s missing. A form with no Send button can still get a perfect score.</li>
            <li>Whether your product is accessible, clear or pleasant to use. People have to try it.</li>
          </ul>
          <p>It reads code as text, with fixed rules and no AI. It can miss things, and it can be wrong. <a href={`${site.github}/portfolio/blob/${process.env.VERCEL_GIT_COMMIT_SHA || 'main'}/lib/check.ts`}>Read the rules</a>.</p>
        </div>
      </section>
      <section className="ck-who" aria-labelledby="made">
        <h2 id="made">Who made this?</h2>
        <p>I’m Sai Prakash, a Staff Design Engineer. I made this small version for my site. It isn’t the code I built at work.</p>
        <div className="row"><Link className="btn" href="/work/design-system-checks">See the one I built at work</Link><Link className="btn ghost" href="/hire#time">Suggest a call</Link></div>
      </section>
    </div>
  );
}
