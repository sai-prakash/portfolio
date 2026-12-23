import Link from 'next/link';
import { stateLabel, type CaseStudy } from '@/lib/content';
import Result from './Result';

export default function ResultList({ work }: { work: CaseStudy[] }) {
  return (
    <ul className="results">
      {work.map((c) => (
        <li key={c.slug}>
          <Link href={`/work/${c.slug}`}>
            <Result c={c} />
            <span className="results-name"><strong>{c.headline}</strong><span>{c.title} · {stateLabel[c.state]}</span></span>
            <svg className="results-go" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </Link>
        </li>
      ))}
    </ul>
  );
}
