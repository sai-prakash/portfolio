import Link from 'next/link';
import Catch from '@/components/home/Catch';
import { pageMetadata } from '@/lib/page-metadata';
import '../engineering.css';

export const metadata = pageMetadata('/catch', 'One of these AI answers is wrong', 'An AI read one page of a contract and gave three answers. Can you catch the wrong one?');

export default function CatchPage() {
  return (
    <div className="wrap page-head page-end engineer catch-alone">
      <div className="kinetic"><Catch as="h1" /></div>
      <section aria-labelledby="who">
        <h2 id="who">Who made this?</h2>
        <p>I’m Sai Prakash, a Staff Design Engineer. I design and build AI tools people can check.</p>
        <div className="row"><Link className="btn" href="/#work">See my work</Link><Link className="btn ghost" href="/hire#time">Suggest a call</Link></div>
      </section>
    </div>
  );
}
