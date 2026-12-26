import Link from 'next/link';
import ReviewSample from '../ReviewSample';

const projects = [
  ['Document review', '/work/golden-datasets', '90 to 20 minutes per document'],
  ['Design system checks', '/work/design-system-checks', 'Used by over 1,000 designers'],
  ['Loan review', '/work/liquidity-co-pilot', '218 to 37 minutes per loan facility'],
];

export default function Edition() {
  return <section className="edition" aria-label="Selected projects" id="work">
    <div className="identity">
      <p>Staff Design Engineer at JPMorgan Chase</p>
      <h1>I build AI tools<br/>people can check<i aria-hidden="true">.</i></h1>
    </div>
    <div className="kinetic" id="review"><ReviewSample /></div>
    <div className="chapters">
      {projects.map(([title,url,note],i)=><Link key={title} href={url}>
        <small>0{i+1}</small><strong>{title}<span>{note}</span></strong><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 17 17 3M4 3H17V16" fill="none" stroke="currentColor" strokeWidth="1.7"/></svg>
      </Link>)}
    </div>
    <p className="location">Bengaluru · Open to the EU, UK or Dubai</p>
  </section>;
}
