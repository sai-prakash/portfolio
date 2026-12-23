import type { ReactNode } from 'react';

/** The option I turned down is struck above the one I chose. What it cost sits in the margin. */
export default function Decision({ title, instead, cost, children }: { title: string; instead: string; cost: string; children: ReactNode }) {
  return (
    <section className="decision">
      <div className="decision-main">
        <p className="decision-instead"><span className="visually-hidden">Turned down: </span><del>{instead}</del></p>
        <h3>{title}</h3>
        {children}
      </div>
      <p className="margin-note"><strong>What it costs</strong> {cost}</p>
    </section>
  );
}
