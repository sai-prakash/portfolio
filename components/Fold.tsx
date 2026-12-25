'use client';
import { useEffect, useRef, type ReactNode } from 'react';
import './fold.css';

/** A section that starts closed. A link to it, or to something inside it, opens it. */
export default function Fold({ id, title, note, children }: { id: string; title: string; note?: string; children: ReactNode }) {
  const box = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const look = () => {
      const el = location.hash.length > 1 ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null, d = box.current;
      if (!d || !el || !d.contains(el)) return;
      d.open = true; el.scrollIntoView({ block: 'start' });
    };
    look(); addEventListener('hashchange', look); return () => removeEventListener('hashchange', look);
  }, []);
  return (
    <details className="fold" id={id} ref={box}>
      <summary><h2>{title}</h2>{note && <span>{note}</span>}</summary>
      <div className="fold-in">{children}</div>
    </details>
  );
}
