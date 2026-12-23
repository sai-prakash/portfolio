import type { CaseStudy } from '@/lib/content';

/** The number a project moved. The old value stays, struck through, so you can see what changed. */
export default function Result({ c }: { c: Pick<CaseStudy, 'before' | 'after' | 'unit' | 'metric' | 'metricLabel'> }) {
  if (c.before && c.after) {
    return (
      <span className="result">
        {/* The struck number is drawn by CSS. Copied text and screen readers get “From 90 to 20 min per document”. */}
        <span data-was={c.before}><span className="visually-hidden">From {c.before} to </span><b>{c.after}</b> {c.unit}</span>
        <small> {c.metricLabel}</small>
      </span>
    );
  }
  return <span className="result"><span><b>{c.metric || 'Still testing'}</b></span><small>{c.metricLabel || 'no result to claim yet'}</small></span>;
}
