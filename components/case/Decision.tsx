import type { ReactNode } from 'react';

export default function Decision({ area, title, instead, cost, children }: { area: string; title: string; instead: string; cost: string; children: ReactNode }) {
  return (
    <section className="decision">
      <p className="decision-area">{area}</p>
      <h3>{title}</h3>
      {children}
      <dl><div><dt>The simpler option</dt><dd>{instead}</dd></div><div><dt>What it costs</dt><dd>{cost}</dd></div></dl>
    </section>
  );
}
