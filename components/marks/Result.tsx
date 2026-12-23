import type { CaseStudy } from '@/lib/content';

/** The number a project moved. The old value stays, struck through, so you can see what changed. */
export default function Result({ c }: { c: Pick<CaseStudy, 'before' | 'after' | 'unit' | 'metric' | 'metricLabel'> }) {
  if (c.before && c.after) {
    return (
      <span className="result">
        <span className="visually-hidden">{`From ${c.before} to ${c.after} ${c.unit} ${c.metricLabel}`}</span>
        <span aria-hidden="true"><del>{c.before}</del> <b>{c.after}</b> {c.unit}</span>
        <small aria-hidden="true">{c.metricLabel}</small>
      </span>
    );
  }
  return <span className="result"><span><b>{c.metric || 'Still testing'}</b></span><small>{c.metricLabel || 'no result to claim yet'}</small></span>;
}
