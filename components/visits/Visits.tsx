'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { choice, choose, measured, onChoice, placeOf, send, start } from '@/lib/visits';
import './visits.css';

/** Notices presses, and asks once whether this visit may be recorded. */
export default function Visits() {
  const path = usePathname(), pages = useRef(0);
  const [ask, setAsk] = useState(false);
  useEffect(() => {
    if (!measured) return;
    const go = () => { start().catch(() => {}); }, idle = () => { if ('requestIdleCallback' in window) requestIdleCallback(go, { timeout: 2500 }); else setTimeout(go, 1500); };
    if (document.readyState === 'complete') idle(); else addEventListener('load', idle, { once: true });
    const press = (e: MouseEvent) => {
      const el = (e.target as Element).closest?.('a[href], button, summary'); if (!el || el.closest('.ph-no-capture, .visit-ask')) return;
      const label = (el.getAttribute('aria-label') ?? el.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 60), where = el.closest('header, footer, dialog, .dot-panel, section[id], section[aria-label], main')?.id || el.closest('header') && 'header' || el.closest('footer') && 'footer' || 'page';
      if (el.tagName !== 'A') return send(el.tagName === 'SUMMARY' ? 'section_opened' : 'button_pressed', { label, where });
      const to = placeOf((el as HTMLAnchorElement).href, location.href);
      send(to === 'email' ? 'contact_started' : to === 'cv' ? 'cv_downloaded' : 'link_opened', { label, where, to });
    };
    document.addEventListener('click', press, true);
    return () => { removeEventListener('load', idle); document.removeEventListener('click', press, true); };
  }, []);
  /* Ask from the second page on, when someone has shown interest. Never on the first. */
  useEffect(() => {
    if (!measured) return; pages.current++;
    const look = () => setAsk(pages.current > 1 && path !== '/privacy' && choice() === 'pending');
    look(); return onChoice(look);
  }, [path]);
  if (!ask) return null;
  return (
    <section className="visit-ask" aria-labelledby="visit-ask">
      <h2 id="visit-ask">May I record this visit?</h2>
      <p>It shows me what confuses people. I can’t see who you are or what you type. <Link href="/privacy">What I collect</Link></p>
      <div className="row"><button type="button" className="btn small ghost" onClick={() => choose(true)}>Yes, that’s fine</button><button type="button" className="btn small ghost" onClick={() => choose(false)}>No, thanks</button></div>
    </section>
  );
}
