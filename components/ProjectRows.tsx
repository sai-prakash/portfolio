import Link from 'next/link';
import type { CaseStudy } from '@/lib/content';

/** Plain links: what it is, then what came of it. */
export default function ProjectRows({ work }: { work: CaseStudy[] }) {
  return (
    <ul className="rows">
      {work.map((c) => <li key={c.slug}><Link href={`/work/${c.slug}`}><span>{c.summary}</span><small>{c.result}</small></Link></li>)}
    </ul>
  );
}
