import type { ReactNode } from 'react';

/** What was chosen and why, then what was turned down and what the choice costs. */
export default function Decision({ title, instead, cost, children }: { title: string; instead: string; cost: string; children: ReactNode }) {
  return (
    <section className="decision">
      <h3>{title}</h3>
      {children}
      <dl><dt>Turned down</dt><dd>{instead}</dd><dt>What it costs</dt><dd>{cost}</dd></dl>
    </section>
  );
}
