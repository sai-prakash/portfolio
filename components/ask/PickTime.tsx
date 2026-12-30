'use client';
import { useEffect, useState } from 'react';
import { track } from '@/lib/visits';
import { callMail, label, starts, zone as here } from '@/lib/call';
import { site } from '@/lib/site';
import './ask.css';

/** Three days of times that suit both people. Choosing one writes the email. */
export default function PickTime() {
  const [days, setDays] = useState<number[] | null>(null);
  const [zone, setZone] = useState('');
  useEffect(() => { setDays(starts()); setZone(here()); }, []);
  // The empty places have the same size as the times, so nothing moves when they arrive
  if (!days) return (
    <div className="pick-time">
      <p className="small muted">30 minutes · Your time zone</p>
      <p>You can also email me a time.</p>
      <ul aria-hidden="true" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 11rem), 1fr))' }}>{[0, 1, 2].map((n) => <li key={n} style={{ display: 'block' }}><a>&nbsp;</a></li>)}</ul>
    </div>
  );
  if (!days.length) return <p>I couldn’t find a shared time in our working days. <a href={`mailto:${site.email}?subject=${encodeURIComponent('A call with Sai')}`}>Email me a time</a>.</p>;
  return (
    <div className="pick-time">
      <p className="small muted">30 minutes · Your time zone ({zone.replace(/_/g, ' ')})</p>
      <p>Choose a time to draft an email. I’ll confirm by reply.</p>
      <ul style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 11rem), 1fr))' }}>
        {days.map((at) => {
          return (
            <li key={at} style={{ display: 'block' }}>
              <a href={callMail(at)} onClick={() => { try { track('cta_time'); } catch { /* optional */ } }}>
                {label(at)}<span className="visually-hidden">. Opens an email</span>
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
